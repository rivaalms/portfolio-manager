import config from '@payload-config'
import { REST_DELETE, REST_GET, REST_PATCH, REST_POST } from '@payloadcms/next/routes'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const handlers = {
  GET: REST_GET(config),
  POST: REST_POST(config),
  PATCH: REST_PATCH(config),
  DELETE: REST_DELETE(config),
}

/** Panggil REST API yang asli sebagai pengunjung tanpa login. */
async function api(path: string, method: keyof typeof handlers = 'GET', body?: unknown) {
  const url = new URL(`http://localhost:3000/api/${path}`)
  const request = new Request(url, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
  })
  const slug = url.pathname.split('/').slice(2).map(decodeURIComponent)
  return handlers[method](request, { params: Promise.resolve({ slug }) })
}
const json = async (path: string) => (await api(path)).json()

const published = { _status: 'published' } as const
const project = (title: string) => ({ title, summary: 'Ringkasan', year: 2024 }) as any
const job = (position: string, startDate: string, endDate?: string) =>
  ({ company: 'PT Contoh', position, startDate, endDate }) as any
const lexical = (text: string) =>
  ({
    root: {
      type: 'root', version: 1, direction: 'ltr', format: '', indent: 0,
      children: [{
        type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, textFormat: 0,
        children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }],
      }],
    },
  }) as any

let payload: Payload
beforeAll(async () => {
  payload = await getPayload({ config })
})
afterAll(async () => {
  await payload?.destroy()
})

describe('media', () => {
  it('masuk ke RustFS dan bisa dibuka lewat app tanpa login', async () => {
    const data = await sharp({ create: { width: 800, height: 400, channels: 3, background: 'teal' } }).png().toBuffer()
    const media = await payload.create({
      collection: 'media',
      data: { alt: 'Kotak' },
      file: { data, mimetype: 'image/png', name: 'kotak.png', size: data.length },
    })
    const response = await api(`media/file/${media.filename}`)
    expect(response.status).toBe(200)
    expect(Buffer.from(await response.arrayBuffer()).equals(data)).toBe(true)

    // Bucket privat: filenya ada (403), bukan nggak ada (404).
    const direct = await fetch(`${process.env.S3_ENDPOINT}/${process.env.S3_BUCKET}/${media.filename}`)
    expect(direct.status).toBe(403)
    expect((await json('media')).docs[0].url).toMatch(/^http:\/\/localhost:3000\/api\/media\/file\//)
  })

  const upload = (name: string, mimetype: string, data: Buffer) =>
    payload.create({ collection: 'media', data: { alt: name }, file: { data, mimetype, name, size: data.length } })

  it('nerima file selain gambar, tapi tetap nolak file berbahaya', async () => {
    const pdf = await upload('ijazah.pdf', 'application/pdf', Buffer.from('%PDF-1.4\n%%EOF'))
    const response = await api(`media/file/${pdf.filename}`)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/pdf')
    // Halaman HTML bakal jalan di alamat yang sama dengan admin.
    await expect(upload('jahat.html', 'text/html', Buffer.from('<script>alert(1)</script>'))).rejects.toThrow()
  })

  it('foto profile dan gambar project cuma nerima gambar, work history dan education nerima semua file', async () => {
    const pdf = await upload('cv.pdf', 'application/pdf', Buffer.from('%PDF-1.4\n%%EOF'))
    const png = await upload('foto.png', 'image/png', await sharp({ create: { width: 9, height: 9, channels: 3, background: 'teal' } }).png().toBuffer())

    const photo = (id: number) => payload.updateGlobal({ slug: 'profile', data: { name: 'Budi', headline: 'Developer', photo: id } })
    await expect(photo(pdf.id)).rejects.toThrow()
    await photo(png.id)
    const cv = (id: number) => payload.updateGlobal({ slug: 'profile', data: { name: 'Budi', headline: 'Developer', cvFile: id } as any })
    await expect(cv(png.id)).rejects.toThrow()
    await cv(pdf.id)
    expect((await json('globals/profile')).cvFile.url).toMatch(/^http:\/\/localhost:3000\/api\/media\/file\/cv.*\.pdf$/)
    const withImages = (images: number[]) => payload.create({ collection: 'projects', data: { ...project('Bergambar'), images, ...published } })
    await expect(withImages([png.id, pdf.id])).rejects.toThrow()
    await payload.delete({ collection: 'projects', id: (await withImages([png.id])).id })

    const fields = { ...job('Berlampiran', '2009-01-01'), institution: 'Kampus', degree: 'S1', media: [png.id, pdf.id], ...published }
    for (const collection of ['work-history', 'education'] as const) {
      const { id } = await payload.create({ collection, data: fields })
      expect((await json(`${collection}/${id}`)).media?.map((m: any) => m.alt), collection).toEqual(['foto.png', 'cv.pdf'])
      await payload.delete({ collection, id })
    }
  })
})

describe('draft', () => {
  it.each(['work-history', 'projects', 'education', 'skills'] as const)('%s: nggak kebaca publik', async (collection) => {
    const data = {
      title: 'Rahasia', summary: 'x', year: 2024, slug: 'rahasia', company: 'Rahasia', position: 'x',
      institution: 'Rahasia', degree: 'x', startDate: '2020-01-01', name: 'Rahasia',
    } as any
    const doc = await payload.create({ collection, data })
    for (const query of ['', '?draft=true', '?where[_status][equals]=draft']) {
      expect((await json(`${collection}${query}`)).docs, query).toEqual([])
    }
    expect((await api(`${collection}/${doc.id}`)).status).toBe(404)
    expect((await api(`${collection}/${doc.id}?draft=true`)).status).toBe(404)
    expect((await api(`${collection}/versions`)).status).toBe(403)
    await payload.delete({ collection, id: doc.id })
  })

  it('editan draft di item published nggak bocor', async () => {
    const { id } = await payload.create({ collection: 'projects', data: { ...project('Judul lama'), ...published } })
    await payload.update({ collection: 'projects', id, data: { title: 'Judul baru' }, draft: true })
    for (const query of ['', '?draft=true']) {
      const list = await json(`projects${query}`)
      expect(JSON.stringify(list), query).not.toContain('Judul baru')
      expect(JSON.stringify(await json(`projects/${id}${query}`)), query).not.toContain('Judul baru')
    }
    expect((await json(`projects/${id}`)).title).toBe('Judul lama')
    await payload.delete({ collection: 'projects', id })
  })

  it('item yang di-unpublish hilang dari API', async () => {
    const { id } = await payload.create({ collection: 'projects', data: { ...project('Sementara'), ...published } })
    expect((await api(`projects/${id}`)).status).toBe(200)
    await payload.update({ collection: 'projects', id, data: { _status: 'draft' } })
    expect((await api(`projects/${id}`)).status).toBe(404)
    await payload.delete({ collection: 'projects', id })
  })
})

describe('profile', () => {
  const save = (data: object) =>
    payload.updateGlobal({ slug: 'profile', data: { name: 'Budi', headline: 'Developer', ...data } as any })

  it('email dan telepon cuma muncul kalau opsinya masing-masing nyala', async () => {
    const contact = { email: 'budi@example.com', phone: '0800' }
    await save(contact)
    let profile = await json('globals/profile')
    expect(profile.name).toBe('Budi')
    expect(profile).not.toHaveProperty('email')
    expect(profile).not.toHaveProperty('phone')

    await save({ ...contact, showEmail: true, showPhone: false })
    profile = await json('globals/profile')
    expect(profile.email).toBe('budi@example.com')
    expect(profile).not.toHaveProperty('phone')

    await save({ ...contact, showEmail: false, showPhone: true })
    profile = await json('globals/profile')
    expect(profile).not.toHaveProperty('email')
    expect(profile.phone).toBe('0800')
  })

  it('nolak link selain http(s)', async () => {
    for (const url of ['javascript:alert(1)', 'github.com/budi']) {
      await expect(save({ socialLinks: [{ label: 'X', url }] }), url).rejects.toThrow()
    }
    await save({ socialLinks: [{ label: 'GitHub', url: 'https://github.com/budi' }] })
    expect((await json('globals/profile')).socialLinks[0].url).toBe('https://github.com/budi')
    await expect(save({ cvUrl: 'javascript:alert(1)' })).rejects.toThrow()
    const extra = { availability: 'Available for work', cvUrl: 'https://example.com/cv.pdf' }
    await save(extra)
    expect(await json('globals/profile')).toMatchObject(extra)
  })
})

describe('tulis tanpa login ditolak', () => {
  it.each(['work-history', 'projects', 'education', 'skills', 'media', 'users'])('%s', async (collection) => {
    expect((await api(collection, 'POST', { name: 'x' })).status).toBe(403)
    expect((await api(`${collection}/1`, 'PATCH', { name: 'x' })).status).toBe(403)
    expect((await api(`${collection}/1`, 'DELETE')).status).toBe(403)
  })

  it('profile, daftar user, dan pendaftaran kedua', async () => {
    expect((await api('globals/profile', 'POST', { name: 'x' })).status).toBe(403)
    expect((await api('users')).status).toBe(403)
    await payload.create({ collection: 'users', data: { email: 'admin@example.com', password: crypto.randomUUID() } })
    const second = { email: 'lain@example.com', password: crypto.randomUUID() }
    expect((await api('users/first-register', 'POST', second)).status).toBe(403)
    expect((await payload.count({ collection: 'users' })).totalDocs).toBe(1)
  })
})

describe('isi data', () => {
  it('work history: terbaru dulu, yang masih jalan boleh tanpa tanggal selesai', async () => {
    for (const data of [job('Tengah', '2020-01-01', '2021-01-01'), job('Sekarang', '2022-01-01'), job('Awal', '2018-01-01', '2018-01-01')]) {
      await payload.create({ collection: 'work-history', data: { ...data, ...published } })
    }
    const { docs } = await json('work-history')
    expect(docs.map((d: any) => d.position)).toEqual(['Sekarang', 'Tengah', 'Awal'])
    expect(docs[0].endDate ?? null).toBeNull()
  })

  it('nolak tanggal selesai sebelum tanggal mulai', async () => {
    const wrong = { ...job('Salah', '2022-01-01', '2021-12-31'), ...published }
    await expect(payload.create({ collection: 'work-history', data: wrong })).rejects.toThrow()
    const { id } = await payload.create({ collection: 'work-history', data: { ...job('Benar', '2015-01-01'), ...published } })
    await expect(
      payload.update({ collection: 'work-history', id, data: { endDate: '2014-01-01' } as any }),
    ).rejects.toThrow()
  })

  it('project: slug otomatis dan unik, link dicek, deskripsi tersedia sebagai HTML', async () => {
    const data = { ...project('Toko Online'), description: lexical('Halo <dunia>'), techStack: ['Vue', 'Go'], ...published }
    await payload.create({ collection: 'projects', data })
    const { docs } = await json('projects?where[slug][equals]=toko-online')
    expect(docs).toHaveLength(1)
    expect(docs[0].description_html).toContain('Halo &lt;dunia&gt;')
    expect(docs[0].techStack).toEqual(['Vue', 'Go'])
    await expect(payload.create({ collection: 'projects', data })).rejects.toThrow()
    for (const field of ['demoUrl', 'repoUrl']) {
      await expect(
        payload.create({ collection: 'projects', data: { ...project(`Link ${field}`), [field]: 'javascript:alert(1)', ...published } }),
      ).rejects.toThrow()
    }
  })

  it('project: tahun wajib waktu publish, info client ikut di API', async () => {
    const { year, ...noYear } = project('Info Client')
    const { id } = await payload.create({ collection: 'projects', data: noYear, draft: true })
    await expect(payload.update({ collection: 'projects', id, data: published })).rejects.toThrow()
    const info = { year, result: 'Penjualan naik', shortName: 'Info', client: 'PT Klien', role: 'Lead' }
    await payload.update({ collection: 'projects', id, data: { ...info, ...published } })
    expect(await json(`projects/${id}`)).toMatchObject(info)
    await payload.delete({ collection: 'projects', id })
  })

  it('relasi: data published ikut kebawa, isi draft nggak bocor', async () => {
    const skill = (name: string, status: object = {}) =>
      payload.create({ collection: 'skills', data: { name, ...status } as any })
    const vue = await skill('Vue', published)
    const hiddenSkill = await skill('SkillRahasia')
    const skills = [vue.id, hiddenSkill.id]
    const open = await payload.create({ collection: 'work-history', data: { ...job('Publik', '2010-01-01'), skills, ...published } })
    const hidden = await payload.create({ collection: 'work-history', data: job('KerjaRahasia', '2010-01-01') })
    const a = await payload.create({ collection: 'projects', data: { ...project('Relasi A'), workHistory: open.id, skills, ...published } })
    const b = await payload.create({ collection: 'projects', data: { ...project('Relasi B'), workHistory: hidden.id, ...published } })

    const publicA = await json(`projects/${a.id}`)
    expect(publicA.workHistory.position).toBe('Publik')
    expect(publicA.skills.map((s: any) => s.name ?? s)).toEqual(['Vue', hiddenSkill.id])
    expect((await json(`work-history/${open.id}`)).skills[0].name).toBe('Vue')
    const byJob = await json(`projects?where[workHistory][equals]=${open.id}`)
    expect(byJob.docs.map((d: any) => d.id)).toEqual([a.id])

    for (const path of [`projects/${a.id}`, `projects/${b.id}`, `work-history/${open.id}`]) {
      for (const query of ['?depth=3', '?depth=3&draft=true']) {
        expect(JSON.stringify(await json(path + query)), path + query).not.toContain('Rahasia')
      }
    }
    const byName = await json('projects?where[skills.name][equals]=Vue')
    expect(byName.docs.map((d: any) => d.id)).toEqual([a.id])
    // Isi draft juga nggak boleh bisa ditebak lewat filter.
    for (const query of ['projects?where[workHistory.position][equals]=KerjaRahasia', 'projects?where[skills.name][equals]=SkillRahasia']) {
      expect((await json(query)).docs ?? [], query).toEqual([])
    }

    for (const { id } of [a, b]) await payload.delete({ collection: 'projects', id })
    for (const { id } of [open, hidden]) await payload.delete({ collection: 'work-history', id })
    for (const id of skills) await payload.delete({ collection: 'skills', id })
  })

  it('limit=0 ngembaliin semua, urutan sesuai susunan manual', async () => {
    const names = Array.from({ length: 12 }, (_, i) => `Skill ${i}`)
    for (const name of names) await payload.create({ collection: 'skills', data: { name, ...published } as any })
    const { docs } = await json('skills?limit=0')
    expect(docs.map((d: any) => d.name)).toEqual(names)
  })
})

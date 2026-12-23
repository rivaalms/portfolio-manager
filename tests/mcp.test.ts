import config from '@payload-config'
import { REST_DELETE, REST_GET, REST_POST } from '@payloadcms/next/routes'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, expect, it } from 'vitest'

const handlers = { GET: REST_GET(config), POST: REST_POST(config), DELETE: REST_DELETE(config) }

async function api(path: string, method: keyof typeof handlers = 'GET', headers: Record<string, string> = {}, body?: unknown) {
  const url = new URL(`http://localhost:3000/api/${path}`)
  const request = new Request(url, {
    method,
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return handlers[method](request, { params: Promise.resolve({ slug: url.pathname.split('/').slice(2) }) })
}

/** Kirim satu pesan MCP. Jawabannya bisa JSON biasa atau event stream. */
async function rpc(key: string, method: string, params: object = {}) {
  const response = await api('mcp', 'POST', { authorization: `Bearer ${key}` }, { jsonrpc: '2.0', id: 1, method, params })
  expect(response.status).toBe(200)
  const text = await response.text()
  return JSON.parse(text.match(/^data: (.*)$/m)?.[1] ?? text).result
}
const call = async (key: string, name: string, args: object) => {
  const result = await rpc(key, 'tools/call', { name, arguments: args })
  return result.content.map((c: any) => c.text).join('\n') as string
}

const full = crypto.randomUUID()
const readOnly = crypto.randomUUID()
let payload: Payload

beforeAll(async () => {
  payload = await getPayload({ config })
  const user = await payload.create({ collection: 'users', data: { email: 'mcp@example.com', password: crypto.randomUUID() } })
  const write = { find: true, create: true, update: true }
  const key = (apiKey: string, permissions: object) =>
    payload.create({
      collection: 'payload-mcp-api-keys',
      data: { user: user.id, enableAPIKey: true, apiKey, 'payload-mcp-tool': { setText: true }, ...permissions } as any,
    })
  await key(full, {
    projects: write, workHistory: write, education: write, skills: write, media: { find: true }, profile: { find: true, update: true },
  })
  await key(readOnly, { projects: { find: true } })
})
afterAll(async () => {
  await payload?.destroy()
})

it('nolak tanpa kunci atau dengan kunci salah', async () => {
  const body = { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }
  expect((await api('mcp', 'POST', {}, body)).status).toBe(401)
  expect((await api('mcp', 'POST', { authorization: 'Bearer salah' }, body)).status).toBe(401)
})

it('cuma nyediain tool baca, tambah, dan ubah', async () => {
  const { tools } = await rpc(full, 'tools/list')
  expect(tools.map((t: any) => t.name).sort()).toEqual([
    'createEducation', 'createProjects', 'createSkills', 'createWorkHistory',
    'findEducation', 'findMedia', 'findProfile', 'findProjects', 'findSkills', 'findWorkHistory',
    'setText',
    'updateEducation', 'updateProfile', 'updateProjects', 'updateSkills', 'updateWorkHistory',
  ])
  // Skema field-nya kebaca, bukan objek kosong.
  expect(tools.find((t: any) => t.name === 'createProjects').inputSchema.properties).toHaveProperty('year')
  const limited = await rpc(readOnly, 'tools/list')
  expect(limited.tools.map((t: any) => t.name).sort()).toEqual(['findProjects', 'setText'])
})

it('kunci MCP nggak berlaku di REST API biasa', async () => {
  const { id } = await payload.create({ collection: 'skills', data: { name: 'Rahasia' } })
  for (const authorization of [`payload-mcp-api-keys API-Key ${full}`, `Bearer ${full}`]) {
    expect((await api('users', 'GET', { authorization })).status).toBe(403)
    expect((await api(`skills/${id}`, 'GET', { authorization })).status).toBe(404)
    expect((await api(`skills/${id}`, 'DELETE', { authorization })).status).toBe(403)
  }
  await payload.delete({ collection: 'skills', id })
})

it('project: dibuat sebagai draft, diisi Markdown, lalu di-publish', async () => {
  expect(await call(full, 'createProjects', { title: 'Lewat Agent', slug: 'lewat-agent', summary: 'Ringkasan', year: 2026, draft: true })).toContain('created successfully')
  const { docs: [{ id }] } = await payload.find({ collection: 'projects', where: { slug: { equals: 'lewat-agent' } }, draft: true })
  expect(await call(full, 'setText', { target: 'projects', id, markdown: '## Masalah\n\nTeks **tebal**.\n\n- satu\n- dua' })).toContain('draft')
  expect((await api(`projects/${id}`)).status).toBe(404)

  await call(full, 'updateProjects', { id, _status: 'published' })
  const html = async () => (await (await api(`projects/${id}`)).json()).description_html
  for (const part of ['<h2>Masalah</h2>', '<strong>tebal</strong>', '<li']) expect(await html()).toContain(part)

  // Editan draft di item published belum kelihatan publik.
  await call(full, 'setText', { target: 'projects', id, markdown: 'Versi baru' })
  expect(await html()).not.toContain('Versi baru')
  // Agent lupa ngisi draft dan _status: item-nya tetap published, isinya nggak berubah.
  await call(full, 'updateProjects', { id, title: 'Judul Draft' })
  expect((await (await api(`projects/${id}`)).json()).title).toBe('Lewat Agent')
  await call(full, 'setText', { target: 'projects', id, markdown: 'Versi baru', draft: false })
  expect(await html()).toContain('Versi baru')
})

it('setText: ngisi bio, dan nolak permintaan yang nggak lengkap atau nggak diizinin', async () => {
  await call(full, 'updateProfile', { name: 'Budi', headline: 'Developer' })
  await call(full, 'setText', { target: 'profile', markdown: 'Halo *dunia*' })
  const profile = await payload.findGlobal({ slug: 'profile' })
  expect(profile.bio_html).toContain('<em>dunia</em>')
  expect(profile.name).toBe('Budi')

  expect(await call(full, 'setText', { target: 'projects', markdown: 'x' })).toContain('Error')
  expect(await call(full, 'setText', { target: 'projects', id: 99999, markdown: 'x' })).toContain('Error')
  expect(await call(readOnly, 'setText', { target: 'profile', markdown: 'Bocor' })).toContain('Error')
  expect((await payload.findGlobal({ slug: 'profile' })).bio_html).not.toContain('Bocor')
})

it('teks situs di profile: bisa diisi lewat MCP dan kebaca publik', async () => {
  const site = {
    pitch: 'Kalimat pembuka.',
    statement: 'Kutipan.',
    photoCaption: 'Keterangan foto.',
    workIntro: 'Pengantar.',
    services: [{ name: 'Web', detail: 'Bikin web.' }],
    interview: [{ question: 'Apa?', answer: 'Itu.' }],
  }
  const read = async () => (await api('globals/profile')).json()
  await call(full, 'updateProfile', { name: 'Budi', headline: 'Developer', ...site })
  expect(await read()).toMatchObject(site)
  // Ngubah satu field nggak ngosongin yang lain.
  await call(full, 'updateProfile', { pitch: 'Baru.' })
  expect(await read()).toMatchObject({ ...site, pitch: 'Baru.' })
  // Item yang setengah kosong ditolak.
  await call(full, 'updateProfile', { services: [{ name: 'Tanpa detail' }] })
  expect((await read()).services).toMatchObject(site.services)
})

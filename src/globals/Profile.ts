import type { Field, FieldAccess, GlobalConfig } from 'payload'

import { imageOnly, richText, url } from '../fields'

/** Kontak cuma ikut di API publik kalau opsinya dinyalain. */
const visibleIf =
  (toggle: 'showEmail' | 'showPhone'): FieldAccess =>
  ({ req, doc }) =>
    Boolean(req.user || doc?.[toggle])

const toggle = (name: 'showEmail' | 'showPhone'): Field => ({
  name,
  type: 'checkbox',
  label: 'Tampilkan ke publik',
  defaultValue: false,
})

export const Profile: GlobalConfig = {
  slug: 'profile',
  access: { read: () => true },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'headline', type: 'text', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media', filterOptions: imageOnly },
    { name: 'location', type: 'text' },
    { name: 'availability', type: 'text', admin: { description: 'Contoh: Available for work.' } },
    {
      name: 'cvFile',
      type: 'upload',
      relationTo: 'media',
      label: 'CV dari Media',
      filterOptions: { mimeType: { equals: 'application/pdf' } },
      admin: { description: 'PDF. Kalau diisi, ini yang dipakai, bukan CV URL.' },
    },
    url('cvUrl'),
    ...richText('bio'),
    { name: 'email', type: 'email', access: { read: visibleIf('showEmail') } },
    toggle('showEmail'),
    { name: 'phone', type: 'text', access: { read: visibleIf('showPhone') } },
    toggle('showPhone'),
    {
      name: 'socialLinks',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }, url('url', true)],
    },
    {
      type: 'collapsible',
      label: 'Teks situs',
      fields: [
        { name: 'pitch', type: 'text', admin: { description: 'Kalimat pembuka di homepage, juga deskripsi di hasil pencarian.' } },
        { name: 'statement', type: 'text', admin: { description: 'Kutipan besar di bagian About.' } },
        { name: 'photoCaption', type: 'text', admin: { description: 'Keterangan di bawah foto.' } },
        { name: 'workIntro', type: 'textarea', admin: { description: 'Pengantar halaman All work.' } },
        {
          name: 'services',
          type: 'array',
          fields: [{ name: 'name', type: 'text', required: true }, { name: 'detail', type: 'text', required: true }],
        },
        {
          name: 'interview',
          type: 'array',
          fields: [{ name: 'question', type: 'text', required: true }, { name: 'answer', type: 'textarea', required: true }],
        },
      ],
    },
  ],
}

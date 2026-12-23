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
  ],
}

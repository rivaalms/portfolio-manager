import { slugField, type CollectionConfig } from 'payload'

import { mcpDraftByDefault, publishedOnly } from '../access'
import { imageOnly, richText, url } from '../fields'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'featured', '_status', 'updatedAt'] },
  orderable: true,
  defaultSort: '_order',
  access: { read: publishedOnly },
  hooks: { beforeOperation: [mcpDraftByDefault] },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'shortName', type: 'text', admin: { description: 'Nama pendek, 1-3 kata. Kalau kosong, web portfolio pakai title.' } },
    { name: 'year', type: 'number', required: true },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'result', type: 'text', admin: { description: 'Satu kalimat hasil atau dampaknya.' } },
    ...richText('description'),
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, filterOptions: imageOnly },
    {
      name: 'workHistory',
      type: 'relationship',
      relationTo: 'work-history',
      admin: { description: 'Kosongin kalau ini project pribadi.' },
    },
    { name: 'client', type: 'text', admin: { description: 'Tampil publik. Jangan diisi kalau nama client-nya rahasia.' } },
    { name: 'role', type: 'text', admin: { description: 'Kalau kosong, web portfolio pakai posisi di work history.' } },
    { name: 'skills', type: 'relationship', relationTo: 'skills', hasMany: true },
    { name: 'techStack', type: 'text', hasMany: true },
    url('demoUrl'),
    url('repoUrl'),
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}

import { slugField, type CollectionConfig } from 'payload'

import { publishedOnly } from '../access'
import { richText, url } from '../fields'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'featured', '_status', 'updatedAt'] },
  orderable: true,
  defaultSort: '_order',
  access: { read: publishedOnly },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'summary', type: 'textarea', required: true },
    ...richText('description'),
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'techStack', type: 'text', hasMany: true },
    url('demoUrl'),
    url('repoUrl'),
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}

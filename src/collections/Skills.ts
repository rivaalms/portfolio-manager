import type { CollectionConfig } from 'payload'

import { publishedOnly } from '../access'

export const Skills: CollectionConfig = {
  slug: 'skills',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'group', '_status'] },
  orderable: true,
  defaultSort: '_order',
  access: { read: publishedOnly },
  versions: { drafts: true },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'group', type: 'text', admin: { description: 'Contoh: Frontend, Backend, Tools.' } },
  ],
}

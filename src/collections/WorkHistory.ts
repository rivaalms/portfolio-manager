import type { CollectionConfig } from 'payload'

import { mcpDraftByDefault, publishedOnly } from '../access'
import { dateRange, richText } from '../fields'

export const WorkHistory: CollectionConfig = {
  slug: 'work-history',
  labels: { singular: 'Work History', plural: 'Work History' },
  admin: { useAsTitle: 'position', defaultColumns: ['position', 'company', 'startDate', 'endDate', '_status'] },
  defaultSort: '-startDate',
  access: { read: publishedOnly },
  hooks: { beforeOperation: [mcpDraftByDefault] },
  versions: { drafts: true },
  fields: [
    { name: 'company', type: 'text', required: true },
    { name: 'position', type: 'text', required: true },
    { name: 'location', type: 'text' },
    ...dateRange,
    ...richText('description'),
    { name: 'media', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'skills', type: 'relationship', relationTo: 'skills', hasMany: true },
  ],
}

import type { CollectionConfig } from 'payload'

import { mcpDraftByDefault, publishedOnly } from '../access'
import { dateRange, richText } from '../fields'

export const Education: CollectionConfig = {
  slug: 'education',
  labels: { singular: 'Education', plural: 'Education' },
  admin: { useAsTitle: 'institution', defaultColumns: ['institution', 'degree', 'startDate', 'endDate', '_status'] },
  defaultSort: '-startDate',
  access: { read: publishedOnly },
  hooks: { beforeOperation: [mcpDraftByDefault] },
  versions: { drafts: true },
  fields: [
    { name: 'institution', type: 'text', required: true },
    { name: 'degree', type: 'text', required: true },
    ...dateRange,
    ...richText('description'),
    { name: 'media', type: 'upload', relationTo: 'media', hasMany: true },
  ],
}

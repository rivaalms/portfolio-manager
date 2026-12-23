import { lexicalHTMLField } from '@payloadcms/richtext-lexical'
import type { Field, Where } from 'payload'

/** `filterOptions` buat field upload yang cuma boleh gambar. Dicek juga di server waktu nyimpen. */
export const imageOnly: Where = { mimeType: { contains: 'image/' } }

/** Editor teks, plus versi HTML-nya di API sebagai `<name>_html`. */
export const richText = (name: string): Field[] => [
  { name, type: 'richText' },
  lexicalHTMLField({ lexicalFieldName: name, htmlFieldName: `${name}_html` }),
]

export const url = (name: string, required = false): Field => ({
  name,
  type: 'text',
  label: name === 'url' ? 'URL' : undefined,
  required,
  validate: (value: unknown) => {
    if (!value) return !required || 'URL wajib diisi.'
    return (
      (typeof value === 'string' && /^https?:\/\//i.test(value) && URL.canParse(value)) ||
      'URL harus diawali http:// atau https://'
    )
  },
})

export const dateRange: Field[] = [
  {
    type: 'row',
    fields: [
      { name: 'startDate', type: 'date', required: true },
      {
        name: 'endDate',
        type: 'date',
        admin: { description: 'Kosongin kalau masih berjalan.' },
        validate: (value, { siblingData }) => {
          const { startDate } = siblingData as { startDate?: string }
          return (
            !value || !startDate || new Date(value) >= new Date(startDate) ||
            'Tanggal selesai nggak boleh sebelum tanggal mulai.'
          )
        },
      },
    ],
  },
]

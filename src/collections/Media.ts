import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { description: 'Semua file di sini bisa dibuka publik begitu di-upload.' },
  access: { read: () => true },
  upload: {
    // Tanpa mimeTypes, Payload tetap nolak file yang bisa dijalanin (HTML, JS, EXE, dan sejenisnya).
    imageSizes: [{ name: 'thumbnail', width: 640 }],
    adminThumbnail: 'thumbnail',
  },
  fields: [{ name: 'alt', type: 'text', required: true }],
}

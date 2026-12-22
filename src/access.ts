import type { Access } from 'payload'

// Payload nggak nyembunyiin draft secara default, jadi harus disaring di sini.
export const publishedOnly: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

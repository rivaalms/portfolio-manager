import type { Access, CollectionBeforeOperationHook } from 'payload'

// Payload nggak nyembunyiin draft secara default, jadi harus disaring di sini.
export const publishedOnly: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

/**
 * Update dari MCP tanpa `_status` selalu jadi draft. Tanpa ini, item published langsung berubah,
 * atau malah ke-unpublish kalau punya draft yang belum dirilis.
 */
export const mcpDraftByDefault: CollectionBeforeOperationHook = ({ args, operation, req }) =>
  req.payloadAPI === 'MCP' && (operation === 'update' || operation === 'updateByID') &&
  'data' in args && !(args.data as { _status?: string })._status
    ? { ...args, draft: true }
    : args

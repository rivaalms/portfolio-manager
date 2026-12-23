import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import type { PayloadRequest } from 'payload'
import { z } from 'zod'

const write = { find: true, create: true, update: true }
const text = (message: string) => ({ content: [{ type: 'text' as const, text: message }] })

/** Nama grup izin di kunci API, per target. */
const permission = { projects: 'projects', 'work-history': 'workHistory', education: 'education', profile: 'profile' } as const
const parameters = {
  target: z.enum(['projects', 'work-history', 'education', 'profile']),
  id: z.number().int().optional().describe('Document id. Required for everything except profile.'),
  markdown: z.string().describe('The complete new text in Markdown. It replaces the old text.'),
  draft: z.boolean().default(true).describe('false publishes the item, with its other pending changes. Profile has no drafts and always changes right away.'),
}

async function setText(args: Record<string, unknown>, req: PayloadRequest) {
  const { target, id, markdown, draft } = z.object(parameters).parse(args)
  const settings = req.context.mcpSettings as Record<string, { update?: boolean } | undefined>
  if (!settings[permission[target]]?.update) return text(`Error: this API key may not update ${target}.`)

  const { payload, user } = req
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  const value = convertMarkdownToLexical({ editorConfig, markdown })
  const access = { overrideAccess: false, req, user }
  try {
    if (target === 'profile') {
      await payload.updateGlobal({ slug: target, data: { bio: value }, ...access })
      return text('Profile bio updated. It is public now.')
    }
    if (id === undefined) return text('Error: id is required.')
    await payload.update({ collection: target, id, data: { description: value, ...(!draft && { _status: 'published' }) }, draft, ...access })
    return text(`Description of ${target} ${id} ${draft ? 'saved as a draft' : 'published'}.`)
  } catch (error) {
    return text(`Error: ${error instanceof Error ? error.message : 'unknown'}`)
  }
}

export const mcp = mcpPlugin({
  collections: {
    projects: { enabled: write, description: 'Portfolio projects.' },
    'work-history': { enabled: write, description: 'Jobs, newest first.' },
    education: { enabled: write, description: 'Education, newest first.' },
    skills: { enabled: write, description: 'Skills. Projects and jobs link to them by id.' },
    media: { enabled: { find: true }, description: 'Uploaded files of any type, see mimeType. Upload happens in the admin panel.' },
  },
  globals: { profile: { enabled: { find: true, update: true }, description: 'The portfolio owner. Changes are public right away.' } },
  // Izin kuncinya disimpan supaya setText bisa ngecek izin update juga.
  overrideAuth: async (req, getSettings) => {
    const settings = await getSettings()
    req.context.mcpSettings = settings
    return settings
  },
  mcp: {
    serverOptions: {
      serverInfo: { name: 'Portfolio Manager', version: '1.0.0' },
      instructions: [
        'Content of a public portfolio site. Never invent facts about the owner: ask when something is unknown.',
        'Changes are saved as drafts. Publish only when the user asks: update with _status "published".',
        'Set description and bio with setText (Markdown), never through the create and update tools.',
        'Relations and files take ids: find skills, work history and media first. Project images and the profile photo must be pictures.',
        'Read drafts with draft: true. Dates look like 2024-01-31T12:00:00.000Z.',
      ].join('\n'),
    },
    tools: [{
      name: 'setText',
      description: 'Replace the long text of a project, job or education entry (description) or of the profile (bio), written in Markdown.',
      parameters,
      handler: setText,
    }],
  },
})

import path from 'path'
import type { CollectionConfig } from 'payload'
import { afterChangeRefresh, afterDeleteRefresh } from '../hooks/revalidate'
import { isStaff, publicRead } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { useAsTitle: 'alt', group: 'Content' },
  access: { read: publicRead, create: isStaff, update: isStaff, delete: isStaff },
  hooks: { afterChange: [afterChangeRefresh], afterDelete: [afterDeleteRefresh] },
  upload: {
    staticDir: path.resolve(process.cwd(), process.env.MEDIA_DIR || 'media'),
    mimeTypes: ['image/*', 'video/mp4', 'video/webm'],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: { description: 'Short description of the picture, for visitors who cannot see it.' },
    },
  ],
}

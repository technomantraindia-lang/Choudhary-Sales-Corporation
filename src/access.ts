import type { Access } from 'payload'

export const isStaff: Access = ({ req }) => Boolean(req.user)
export const nobody: Access = () => false
export const publicRead: Access = () => true
/** Visitors see published items only. Signed-in staff see everything. */
export const publishedOrStaff: Access = ({ req }) => {
  if (req.user) return true
  return { published: { equals: true } }
}
export const blogPublishedOrStaff: Access = ({ req }) => {
  if (req.user) return true
  return { status: { equals: 'published' } }
}

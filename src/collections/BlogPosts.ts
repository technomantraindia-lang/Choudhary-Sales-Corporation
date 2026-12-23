import type { CollectionConfig } from 'payload'
import { afterChangeRefresh, afterDeleteRefresh } from '../hooks/revalidate'
import { blogPublishedOrStaff, isStaff } from '../access'
import { slugify } from '../lib/slug'

export const BlogPosts: CollectionConfig = {
  slug: 'blog-posts',
  labels: { singular: 'Blog post', plural: 'Blog posts' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'status', 'publishedAt'], group: 'Content' },
  access: { read: blogPublishedOrStaff, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: '-publishedAt',
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data?.status === 'published' && !data.publishedAt) data.publishedAt = new Date().toISOString()
        return data
      },
    ],
    afterChange: [afterChangeRefresh],
    afterDelete: [afterDeleteRefresh],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      hooks: {
        beforeValidate: [({ value, data }) => (value ? slugify(String(value)) : data?.title ? slugify(String(data.title)) : value)],
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft (not on the site)', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } } },
    { name: 'category', type: 'text', required: true, admin: { description: 'For example Basics, Aluminium, Stainless Steel. Visitors can filter by it.' } },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'content', type: 'richText' },
  ],
}

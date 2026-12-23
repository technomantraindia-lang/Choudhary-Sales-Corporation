import type { CollectionConfig } from 'payload'
import { afterChangeRefresh, afterDeleteRefresh } from '../hooks/revalidate'
import { isStaff, publicRead } from '../access'
import { slugify } from '../lib/slug'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug', 'order'], group: 'Catalogue' },
  access: { read: publicRead, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: 'order',
  hooks: { afterChange: [afterChangeRefresh], afterDelete: [afterDeleteRefresh] },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Used in the web address, e.g. aluminium. Do not change it once the site is live.' },
      hooks: {
        beforeValidate: [({ value, data }) => (value ? slugify(String(value)) : data?.name ? slugify(String(data.name)) : value)],
      },
    },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}

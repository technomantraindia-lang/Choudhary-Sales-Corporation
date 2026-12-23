import type { CollectionConfig } from 'payload'
import { afterChangeRefresh, afterDeleteRefresh } from '../hooks/revalidate'
import { isStaff, publicRead } from '../access'
import { slugify } from '../lib/slug'

export const Grades: CollectionConfig = {
  slug: 'grades',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'series', 'equivalent', 'density'], group: 'Catalogue' },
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
      hooks: {
        beforeValidate: [({ value, data }) => (value ? slugify(String(value)) : data?.name ? slugify(String(data.name)) : value)],
      },
    },
    { name: 'order', type: 'number', defaultValue: 0 },
    { name: 'series', type: 'text' },
    { name: 'equivalent', type: 'text' },
    { name: 'description', type: 'textarea' },
    { name: 'uses', type: 'text', admin: { description: 'Typical uses, shown in the grades table.' } },
    { name: 'density', type: 'number', required: true, admin: { description: 'g/cm³, used by the weight calculator.', step: 0.01 } },
    {
      name: 'composition',
      type: 'array',
      label: 'Composition (%)',
      admin: { description: 'Leave empty if values are not confirmed. The site then asks visitors to request the mill test certificate.' },
      fields: [
        { name: 'element', type: 'text', required: true },
        { name: 'value', type: 'text', required: true, admin: { description: 'For example 0.80 - 1.20, max 0.70 or balance' } },
      ],
    },
    {
      name: 'typicalProperties',
      type: 'group',
      admin: { description: 'Typical values for guidance only.' },
      fields: [
        { name: 'temper', type: 'text', admin: { description: 'For example T6' } },
        { name: 'tensileStrength', type: 'text' },
        { name: 'yieldStrength', type: 'text' },
        { name: 'elongation', type: 'text' },
        { name: 'brinellHardness', type: 'text' },
        { name: 'note', type: 'textarea' },
      ],
    },
  ],
}

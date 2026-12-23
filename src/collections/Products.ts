import type { CollectionConfig } from 'payload'
import { afterChangeRefresh, afterDeleteRefresh } from '../hooks/revalidate'
import { isStaff, publishedOrStaff } from '../access'
import { slugify } from '../lib/slug'

const rangeField = (name: string, label: string) => ({
  name,
  type: 'group' as const,
  label,
  fields: [
    { name: 'min', type: 'number' as const },
    { name: 'max', type: 'number' as const },
    { name: 'default', type: 'number' as const, admin: { description: 'Starting value in the calculator (optional).' } },
  ],
})

export const Products: CollectionConfig = {
  slug: 'products',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'category', 'order', 'published'], group: 'Catalogue' },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: 'order',
  hooks: { afterChange: [afterChangeRefresh], afterDelete: [afterDeleteRefresh] },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'Used in the web address. Must be different from other products in the same category.' },
      hooks: {
        beforeValidate: [({ value, data }) => (value ? slugify(String(value)) : data?.name ? slugify(String(data.name)) : value)],
      },
    },
    { name: 'category', type: 'relationship', relationTo: 'categories', required: true, index: true },
    { name: 'order', type: 'number', defaultValue: 0, admin: { description: 'Lower numbers show first.' } },
    { name: 'published', type: 'checkbox', defaultValue: true, index: true, admin: { position: 'sidebar' } },
    { name: 'description', type: 'textarea', required: true },
    {
      name: 'images',
      type: 'array',
      admin: { description: 'The first picture is the main one. Several pictures turn on the gallery arrows and thumbnails.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'alt', type: 'text', admin: { description: 'Overrides the picture description for this product.' } },
      ],
    },
    {
      name: 'specs',
      type: 'array',
      label: 'Spec rows',
      admin: { description: 'Short rows shown on cards, e.g. Thickness: 8 – 350 mm.' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
      ],
    },
    {
      name: 'sizeRanges',
      type: 'array',
      label: 'Size ranges (bars on the product page)',
      admin: { description: 'Use min and max for numbers, or only the text for things like “On request”.' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'min', type: 'number' },
        { name: 'max', type: 'number' },
        { name: 'unit', type: 'text', defaultValue: 'mm' },
        { name: 'text', type: 'text', admin: { description: 'Shown instead of numbers, e.g. On request.' } },
      ],
    },
    {
      name: 'calculator',
      type: 'group',
      label: 'Weight calculator',
      admin: { description: 'Pick a shape to show the calculator on the product page. Choose “None” to hide it.' },
      fields: [
        {
          name: 'shape',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'None (no calculator)', value: 'none' },
            { label: 'Plate / sheet / flat bar', value: 'plate' },
            { label: 'Round bar', value: 'round' },
            { label: 'Square bar', value: 'square' },
            { label: 'Hex bar', value: 'hex' },
            { label: 'Pipe / tube', value: 'tube' },
          ],
        },
        rangeField('thickness', 'Thickness (mm)'),
        rangeField('width', 'Width (mm)'),
        rangeField('length', 'Length (mm)'),
        rangeField('diameter', 'Diameter (mm), round bar'),
        rangeField('side', 'Side (mm), square bar'),
        rangeField('acrossFlats', 'Across flats (mm), hex bar'),
        rangeField('outerDiameter', 'Outer diameter (mm), tube'),
      ],
    },
    {
      name: 'grades',
      type: 'relationship',
      relationTo: 'grades',
      hasMany: true,
      admin: { description: 'The order here is the order of the buttons. The first one is selected by default.' },
    },
    {
      name: 'tempers',
      type: 'array',
      fields: [{ name: 'temper', type: 'text', required: true }],
    },
    {
      name: 'applications',
      type: 'array',
      admin: { description: 'Where it is used. Four cards look best. Leave empty to hide the section.' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea', required: true },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
}

import type { CollectionConfig } from 'payload'
import { isStaff, nobody } from '../access'

function csvCell(value: unknown): string {
  let s = value == null ? '' : String(value)
  // Stop spreadsheet programs from running text that starts like a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'mobile', 'product', 'status', 'emailStatus', 'createdAt'],
    group: 'Enquiries',
    components: { beforeListTable: ['/components/admin/ExportCsvLink#ExportCsvLink'] },
  },
  // Visitors cannot create, read or change enquiries through the API. The website form saves them on the server.
  access: { create: nobody, read: isStaff, update: isStaff, delete: isStaff },
  defaultSort: '-createdAt',
  endpoints: [
    {
      path: '/export',
      method: 'get',
      handler: async (req) => {
        if (!req.user) return new Response('Sign in to download enquiries.', { status: 401 })
        const result = await req.payload.find({
          collection: 'enquiries',
          limit: 0,
          pagination: false,
          sort: '-createdAt',
          overrideAccess: false,
          user: req.user,
        })
        const header = ['Date', 'Name', 'Company', 'Mobile', 'Email', 'Product', 'Grade', 'Size and quantity', 'Message', 'Status', 'Email status', 'Notes']
        const rows = result.docs.map((d: any) =>
          [d.createdAt, d.name, d.company, d.mobile, d.email, d.product, d.grade, d.sizeQuantity, d.message, d.status, d.emailStatus, d.notes].map(csvCell).join(','),
        )
        const csv = '\ufeff' + [header.map(csvCell).join(','), ...rows].join('\r\n')
        return new Response(csv, {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="csc-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
          },
        })
      },
    },
  ],
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'company', type: 'text', maxLength: 160 },
    { name: 'mobile', type: 'text', required: true, maxLength: 30 },
    { name: 'email', type: 'text', maxLength: 160 },
    { name: 'product', type: 'text', maxLength: 200 },
    { name: 'productSlug', type: 'text', maxLength: 200, admin: { description: 'Product page the visitor came from, if any.' } },
    { name: 'grade', type: 'text', maxLength: 60 },
    { name: 'sizeQuantity', type: 'text', label: 'Size and quantity', maxLength: 300 },
    { name: 'message', type: 'textarea', maxLength: 3000 },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Quoted', value: 'quoted' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'emailStatus',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Sent', value: 'sent' },
        { label: 'Failed (check the error)', value: 'failed' },
        { label: 'Not configured', value: 'skipped' },
      ],
      admin: { position: 'sidebar', description: 'Whether the notification email reached the mail server.' },
    },
    { name: 'emailError', type: 'textarea', admin: { position: 'sidebar', readOnly: true } },
    { name: 'notes', type: 'textarea', admin: { description: 'Private notes for staff.' } },
  ],
}

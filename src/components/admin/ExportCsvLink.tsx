import React from 'react'

export const ExportCsvLink: React.FC = () => (
  <div style={{ marginBottom: 16 }}>
    <a href="/api/enquiries/export" download style={{ fontWeight: 600 }}>
      Download all enquiries as CSV (opens in Excel)
    </a>
  </div>
)

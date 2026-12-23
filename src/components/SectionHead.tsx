import React from 'react'

export function SectionHead({ eyebrow, title, as: Tag = 'h2', dark }: { eyebrow?: string; title: React.ReactNode; as?: 'h1' | 'h2'; dark?: boolean }) {
  return (
    <div className="head-group">
      {eyebrow ? <p className={`eyebrow${dark ? ' light' : ''}`}>{eyebrow}</p> : null}
      <Tag className="h2" data-split="">{title}</Tag>
    </div>
  )
}

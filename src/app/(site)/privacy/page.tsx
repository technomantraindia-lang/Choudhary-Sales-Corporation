import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getSettings } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Privacy notice',
  description: 'How Choudhary Sales Corporation uses the details you send through the enquiry form.',
  alternates: { canonical: '/privacy' },
}

export default async function PrivacyPage() {
  const s = await getSettings()
  return (
    <>
      <section className="bg-navy dark page-hero">
        <div className="wrap inner">
          <div className="in"><p className="eyebrow light">Privacy</p></div>
          <h1 className="in" style={{ animationDelay: '0.12s' }}>Privacy notice</h1>
        </div>
      </section>
      <section>
        <div className="wrap sec">
          <div className="rich" style={{ maxWidth: 760 }}>
            {s.privacyText ? <RichText data={s.privacyText as any} /> : <p>Details sent through the enquiry form are used only to reply to your enquiry.</p>}
          </div>
        </div>
      </section>
    </>
  )
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getBlogPost, getBlogPosts, getSettings } from '@/lib/data'
import { absUrl } from '@/lib/site'
import { fmtDate } from '@/lib/format'
import { breadcrumbLd } from '@/lib/schema'
import { JsonLd } from '@/components/JsonLd'
import { Pic } from '@/components/Pic'
import { Icon } from '@/components/Icon'
import { Btn } from '@/components/Btn'
import { SectionHead } from '@/components/SectionHead'
import { EnquiryBand } from '@/components/EnquiryBand'
import styles from '@/components/blogs.module.css'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPost(slug)
  if (!post) return { title: 'Article not found' }
  const v = post.view
  return {
    title: v.title,
    description: v.summary,
    alternates: { canonical: `/blogs/${v.slug}` },
    robots: v.status === 'published' ? undefined : { index: false, follow: false },
    openGraph: { title: v.title, description: v.summary, type: 'article', publishedTime: v.publishedAt || undefined, images: v.image ? [{ url: v.image.src }] : undefined },
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const [post, all, s] = await Promise.all([getBlogPost(slug), getBlogPosts(), getSettings()])
  if (!post) notFound()
  const v = post.view
  const related = [...all.filter((p) => p.slug !== v.slug && p.category === v.category), ...all.filter((p) => p.slug !== v.slug && p.category !== v.category)].slice(0, 3)
  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: v.title,
            description: v.summary,
            datePublished: v.publishedAt || undefined,
            image: v.image ? absUrl(v.image.src) : undefined,
            author: { '@type': 'Organization', name: s.company.name },
            publisher: { '@type': 'Organization', name: s.company.name, logo: { '@type': 'ImageObject', url: absUrl('/brand/logo-mark.jpg') } },
            mainEntityOfPage: absUrl(`/blogs/${v.slug}`),
          },
          breadcrumbLd([{ name: 'Home', href: '/' }, { name: 'Blogs', href: '/blogs' }, { name: v.title, href: `/blogs/${v.slug}` }]),
        ]}
      />
      <article>
        <div className="wrap">
          <header className={styles.articleHead}>
            <Link href="/blogs" className="go" style={{ alignSelf: 'flex-start' }}><Icon name="back" /> All articles</Link>
            <div className={styles.meta}>
              <span className="eyebrow" style={{ fontSize: 12 }}>{v.category}</span>
              {v.publishedAt ? <time dateTime={v.publishedAt}>{fmtDate(v.publishedAt)}</time> : null}
              {v.status !== 'published' ? <span className={styles.draft}>Draft preview</span> : null}
            </div>
            <h1 className={styles.articleTitle}>{v.title}</h1>
            <p style={{ color: 'var(--muted)', fontSize: 18 }}>{v.summary}</p>
          </header>
          {v.image ? <div className={styles.articlePic}><div data-parallax="12" style={{ position: 'absolute', inset: 0 }}><Pic pic={v.image} alt={v.title} sizes="(max-width: 1100px) 100vw, 1040px" priority /></div></div> : null}
          <div className={`rich ${styles.articleBody}`}>
            {post.content ? <RichText data={post.content as any} /> : <p>This article is being written.</p>}
            <div style={{ marginTop: 32 }}><Btn href="/contact" variant="red">Ask our team about your requirement</Btn></div>
          </div>
        </div>
      </article>
      {related.length ? (
        <section className="bg-silver">
          <div className="wrap sec stack" style={{ gap: 32 }}>
            <SectionHead eyebrow="Keep reading" title="Related articles" />
            <div className={styles.related} data-cards="">
              {related.map((b) => (
                <div key={b.slug} style={{ display: 'flex' }}>
                  <Link href={`/blogs/${b.slug}`} className={`card ${styles.bcard}`}>
                    <span className={`zoom ${styles.bpic}`}><Pic pic={b.image} alt="" sizes="(max-width: 640px) 100vw, 380px" /></span>
                    <span className={styles.bbody}><span className={styles.bcat}>{b.category}</span><h3>{b.title}</h3><span className="go">Read article <Icon name="arrow" /></span></span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <EnquiryBand />
    </>
  )
}

import type { Metadata } from 'next'
import { getBlogPosts, showDrafts } from '@/lib/data'
import { BlogBrowser } from '@/components/BlogBrowser'
import { Btn } from '@/components/Btn'
import { Pic } from '@/components/Pic'
import { SectionHead } from '@/components/SectionHead'
import { EnquiryBand } from '@/components/EnquiryBand'
import styles from '@/components/blogs.module.css'

export const metadata: Metadata = {
  title: 'Blogs: metal knowledge for buyers',
  description: 'Short guides on aluminium grades, tempers, sizes, stainless steel, fittings and how to buy metal, from Choudhary Sales Corporation.',
  alternates: { canonical: '/blogs' },
}

export default async function BlogsPage() {
  const posts = await getBlogPosts()
  const featured = posts[0]
  return (
    <>
      <section className="bg-navy dark page-hero">
        <div className="glow" aria-hidden="true" style={{ right: -120, top: -200, width: 560, height: 560, background: 'radial-gradient(circle, rgba(168,32,24,0.55), transparent 66%)' }} />
        <div className="wrap inner">
          <div className="in"><p className="eyebrow light">Blogs</p></div>
          <h1 className="in" style={{ animationDelay: '0.12s' }}>Metal knowledge for buyers</h1>
          <p className="lead in" style={{ animationDelay: '0.24s' }}>Short guides on grades, tempers, sizes and buying.</p>
        </div>
      </section>

      <section>
        <div className="wrap sec stack" style={{ gap: 56 }}>
          {featured ? (
            <>
              <div className={styles.featured}>
                <div className={`rvl ${styles.featPic}`}>
                  <div data-parallax="12" style={{ position: 'absolute', inset: 0 }}><Pic pic={featured.image} alt={featured.title} sizes="(max-width: 900px) 100vw, 560px" priority /></div>
                </div>
                <div className={`rvr ${styles.featCopy}`}>
                  <SectionHead eyebrow="Featured guide" title={featured.title} />
                  <p>{featured.summary}</p>
                  <div><Btn href={`/blogs/${featured.slug}`} variant="navy">Read the guide</Btn></div>
                </div>
              </div>
              {posts.length > 1 ? <BlogBrowser posts={posts.slice(1)} draftsShown={showDrafts()} /> : null}
            </>
          ) : (
            <div className={styles.empty}>
              <h2>Articles are on their way</h2>
              <p>We are preparing short guides on grades, tempers and buying metal. Meanwhile, our team can answer any question about your requirement.</p>
              <div className={styles.btns}>
                <Btn href="/products" variant="navy">View products</Btn>
                <Btn href="/contact" variant="red">Ask our team</Btn>
              </div>
            </div>
          )}
        </div>
      </section>
      <EnquiryBand />
    </>
  )
}

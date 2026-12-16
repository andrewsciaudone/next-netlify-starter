import Head from 'next/head'
import Link from 'next/link'
import { Footer, Masthead } from '@components/Chrome'
import { Monogram } from '@components/Logos'
import { POSTS, SITE_URL } from '@components/posts'

const TITLE = 'Journal | Finest Form'
const DESCRIPTION = 'Notes on custom and casual suits from Finest Form, a made-to-measure clothier in Boston.'

export default function Journal() {
  return (
    <div className="site">
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#faf7f0" />
        <link rel="canonical" href={`${SITE_URL}/blog`} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Finest Form" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={`${SITE_URL}/blog`} />
        <meta property="og:image" content={`${SITE_URL}/og.png`} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <Masthead />

      <main>
        <section className="journal wrap">
          <Monogram className="ornament" />
          <h1 className="section-title">Journal</h1>
          <ul>
            {POSTS.map((post) => (
              <li key={post.path}>
                <h2>
                  <Link href={post.path}>
                    <a>{post.heading}</a>
                  </Link>
                </h2>
                <p>{post.description}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <Footer />
    </div>
  )
}

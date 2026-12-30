// Everything a Journal post shares: search and social tags, structured data,
// header, byline, booking button and footer. A post page supplies the words.
import Head from 'next/head'
import { Footer, Masthead } from '@components/Chrome'
import { Monogram } from '@components/Logos'
import { SITE_URL } from '@components/posts'

const IMAGE = `${SITE_URL}/og.png`

export default function PostShell({ post, children }) {
  const url = `${SITE_URL}${post.path}`
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      datePublished: post.published,
      dateModified: post.modified || post.published,
      headline: post.heading,
      description: post.description,
      image: IMAGE,
      mainEntityOfPage: url,
      author: { '@type': 'Person', name: 'Andrew' },
      publisher: {
        '@type': 'Organization',
        name: 'Finest Form',
        url: SITE_URL,
        address: { '@type': 'PostalAddress', addressLocality: 'Boston', addressRegion: 'MA', addressCountry: 'US' },
        areaServed: 'Greater Boston',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/ff-icon-512.png` },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Journal', item: `${SITE_URL}/blog` },
        { '@type': 'ListItem', position: 2, name: post.heading, item: url },
      ],
    },
  ]

  return (
    <div className="site">
      <Head>
        <title>{post.title}</title>
        <meta name="description" content={post.description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#faf7f0" />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Finest Form" />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={IMAGE} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.description} />
        <meta name="twitter:image" content={IMAGE} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </Head>

      <Masthead />

      <main>
        <article className="post wrap">
          <Monogram className="ornament" />
          <p className="crumb"><a href="/blog">Journal</a></p>
          <h1>{post.heading}</h1>
          <p className="byline">By Andrew · Finest Form, Boston</p>

          {children}

          <p className="post-cta">
            <a href="/book" className="button-link">Book a private appointment</a>
          </p>
        </article>
      </main>

      <Footer />
    </div>
  )
}

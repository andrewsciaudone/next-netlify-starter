import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Lockup, Monogram, Wordmark } from '@components/Logos'
import { Footer } from '@components/Chrome'
import { PRICING } from '@components/pricing'
import { track } from '@components/analytics'

const INCLUDED = [
  {
    title: 'Cloth',
    items: [
      ['American Woolen', 'Worsteds and flannels woven in Connecticut'],
      ['Fox Brothers', 'English flannel from Somerset, since 1772'],
      ['Holland & Sherry', 'Savile Row cloth merchant, since 1836'],
      ['Select Italian mills', 'An intentional selection of Italian milled cloth'],
    ],
  },
  {
    title: 'Construction',
    items: [
      ['Made in New York', 'Cut and sewn by hand in a New York workroom'],
      ['Soft horsehair canvassing', 'Natural structure that shapes to you with wear'],
      ['Your own pattern', 'Kept on file, so every order starts from your fit'],
    ],
  },
  {
    title: 'Fitting',
    items: [
      ['Private appointment', 'At your office, home or club, at a time that suits you'],
      ['Measurements & consultation', 'Cloth, cut and details chosen together'],
      ['Fittings until it’s right', 'Adjustments included, with a final fitting before delivery'],
    ],
  },
]

const TITLE = 'Finest Form | Made-to-Measure Suits in Boston'
const DESCRIPTION =
  'Custom suits and casual tailoring in Boston, made to measure in New York. Private appointments at your office, home or club. Suits from $3,000.'
const SITE = 'https://www.finest-form.com'

const STRUCTURED_DATA = [
  {
    "@context": "https://schema.org",
    "@type": ["Organization", "ClothingStore"],
    "@id": `${SITE}/#business`,
    "name": "Finest Form",
    "legalName": "Finest Form LLC",
    "description": DESCRIPTION,
    "url": SITE,
    "logo": `${SITE}/ff-icon-512.png`,
    "image": `${SITE}/og.png`,
    "email": "andrew@finest-form.com",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Boston",
      "addressRegion": "MA",
      "addressCountry": "US"
    },
    "areaServed": ["Boston", "Cambridge", "Greater Boston"],
    "priceRange": "$885 - $3,000+",
    "sameAs": ["https://www.instagram.com/finest_form/"],
    "makesOffer": PRICING.map((p) => ({
      "@type": "Offer",
      "itemOffered": { "@type": "Product", "name": `Made-to-measure ${p.item.toLowerCase()}` },
      "priceSpecification": {
        "@type": "PriceSpecification",
        "minPrice": Number(p.price.replace(/[$,]/g, '')),
        "priceCurrency": "USD"
      }
    }))
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Finest Form",
    "url": SITE
  },
]

export default function Home() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [company, setCompany] = useState('') // spam trap: hidden from people
  const loadedAt = useRef(0)
  useEffect(() => { loadedAt.current = Date.now() }, [])

  // The header wordmark appears only once the big lockup has scrolled away,
  // so the name never shows twice on the same screen.
  // "Stay informed" scrolls the signup card to the middle of the
  // space below the sticky header, rather than tucking it under the header.
  const cardRef = useRef(null)
  function goToWaitlist(e) {
    const card = cardRef.current
    if (!card) return
    e.preventDefault()
    const header = document.querySelector('.masthead')
    const headerH = header ? header.getBoundingClientRect().height : 0
    const room = window.innerHeight - headerH
    const rect = card.getBoundingClientRect()
    const offset = headerH + Math.max(16, (room - rect.height) / 2)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: rect.top + window.scrollY - offset, behavior: reduce ? 'auto' : 'smooth' })
    history.replaceState(null, '', '#waitlist')
  }

  const lockupRef = useRef(null)
  const [lockupGone, setLockupGone] = useState(false)
  useEffect(() => {
    const el = lockupRef.current
    if (!el || !('IntersectionObserver' in window)) return setLockupGone(true)
    const io = new IntersectionObserver(([entry]) => setLockupGone(!entry.isIntersecting), {
      rootMargin: '-80px 0px 0px 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Count each of these once per visit.
  const startedRef = useRef(false)
  function formStarted() {
    if (startedRef.current) return
    startedRef.current = true
    track('contact_form_started', { form: 'waitlist' })
  }

  useEffect(() => {
    const el = document.getElementById('pricing')
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      track('pricing_viewed')
      io.disconnect()
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  async function submit(e) {
    e.preventDefault()
    setStatus('sending')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company, elapsed: Date.now() - loadedAt.current }),
      })
      if (res.ok) track('contact_form_submitted', { form: 'waitlist' })
      setStatus(res.ok ? 'done' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="site">
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#faf7f0" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE}/`} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:site_name" content="Finest Form" />
        <meta property="og:image" content={`${SITE}/og.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={`${SITE}/og.png`} />
        <link rel="canonical" href="https://www.finest-form.com/" />
        {/* Tells Google the site's name and logo for search results */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </Head>

      <header className="masthead">
        <div className="wrap masthead-inner">
          <a href="#top" className="mark-link" aria-label="Finest Form, home">
            <Monogram />
          </a>
          <Wordmark aria-hidden="true" className={`masthead-word${lockupGone ? ' shown' : ''}`} />
          <a href="/book" className="masthead-join primary">Book</a>
        </div>
      </header>

      <main id="top">
        <section className="spread wrap" aria-label="Finest Form, Boston">
          <div className="opening">
            <h1>
              <Lockup ref={lockupRef} className="lockup" />
            </h1>
            <p className="made">Made to Measure</p>
            <p className="tagline">
              Relaxed tailoring.<br />
              Thoughtful proportions.<br />
              A wardrobe built around the way you live.
            </p>
            <div className="actions">
              <a href="/book" className="button-link">Book an appointment</a>
              <a href="#waitlist" className="place" onClick={goToWaitlist}>Stay informed</a>
            </div>
          </div>
        </section>

        <section className="pricing wrap" id="pricing" aria-labelledby="pricing-title">
          <Monogram className="ornament" />
          <h2 className="section-title" id="pricing-title">Made in New York</h2>
          <p className="small-caps">Starting at</p>
          <dl>
            {PRICING.map((p) => (
              <div key={p.item} className="row">
                <dt>{p.item}</dt>
                <dd>{p.price}</dd>
              </div>
            ))}
            <div className="row inquire">
              <dt>Private Wardrobe</dt>
              <dd>
                <a href="mailto:andrew@finest-form.com?subject=Private%20Wardrobe%20inquiry">Inquire for pricing</a>
              </dd>
            </div>
          </dl>
        </section>

        <section className="included wrap" id="included" aria-labelledby="included-title">
          <h2 className="section-title" id="included-title">Included in Every Garment</h2>
          <p className="body intro">
            Custom suits and relaxed, casual tailoring for Boston, Cambridge and Greater Boston, fitted by private appointment.
          </p>
          <div className="columns">
            {INCLUDED.map((group, i) => (
              <div key={group.title} className="column">
                <span className="numeral">{['I', 'II', 'III'][i]}</span>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map(([name, detail]) => (
                    <li key={name}>
                      <span className="name">{name}</span>
                      {detail && <span className="detail">{detail}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="included-more">
            <Link href="/custom-suits-boston">
              <a className="place">How a custom suit in Boston is made, and what it costs</a>
            </Link>
          </p>
          <p className="included-book">
            <a href="/book" className="button-link">Book an appointment</a>
          </p>
        </section>

        <section className="waitlist wrap" id="waitlist" aria-labelledby="waitlist-title">
          <div className="card" ref={cardRef}>
            <Monogram className="seal" />
            <h2 className="section-title" id="waitlist-title">The First Look</h2>
            <p className="body">
              We keep a small client list and can’t accept every appointment request. Leave your email for the first look at new cloth and seasonal availability.
            </p>

            {status === 'done' ? (
              <p className="confirm" role="status">Thank you for signing up — Andrew will reach out to you personally.</p>
            ) : (
              <form onSubmit={submit}>
                <div className="trap" aria-hidden="true">
                  <label htmlFor="company">Company</label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>
                <label htmlFor="email" className="sr-only">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Email address"
                  onFocus={formStarted}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending…' : 'Stay informed'}
                </button>
                {status === 'error' && (
                  <p className="error" role="alert">Something went wrong. Please try again.</p>
                )}
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

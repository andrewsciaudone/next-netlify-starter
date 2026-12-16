import Head from 'next/head'
import { Footer, Masthead } from '@components/Chrome'
import { Monogram } from '@components/Logos'
import { CASUAL_SUIT as POST, SITE_URL } from '@components/posts'

const URL = `${SITE_URL}${POST.path}`
const IMAGE = `${SITE_URL}/og.png`

const BREADCRUMBS = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Journal', item: `${SITE_URL}/blog` },
    { '@type': 'ListItem', position: 2, name: POST.heading, item: URL },
  ],
}

const ARTICLE = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  datePublished: POST.published,
  dateModified: POST.published,
  headline: POST.heading,
  description: POST.description,
  image: IMAGE,
  mainEntityOfPage: URL,
  author: { '@type': 'Person', name: 'Andrew' },
  publisher: {
    '@type': 'Organization',
    name: 'Finest Form',
    url: SITE_URL,
    address: { '@type': 'PostalAddress', addressLocality: 'Boston', addressRegion: 'MA', addressCountry: 'US' },
    areaServed: 'Greater Boston',
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/ff-icon-512.png` },
  },
}

export default function CanYouWearASuitCasually() {
  return (
    <div className="site">
      <Head>
        <title>{POST.title}</title>
        <meta name="description" content={POST.description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#faf7f0" />
        <link rel="canonical" href={URL} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Finest Form" />
        <meta property="og:title" content={POST.title} />
        <meta property="og:description" content={POST.description} />
        <meta property="og:url" content={URL} />
        <meta property="og:image" content={IMAGE} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={POST.title} />
        <meta name="twitter:description" content={POST.description} />
        <meta name="twitter:image" content={IMAGE} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([ARTICLE, BREADCRUMBS]) }} />
      </Head>

      <Masthead />

      <main>
        <article className="post wrap">
          <Monogram className="ornament" />
          <p className="crumb"><a href="/blog">Journal</a></p>
          <h1>{POST.heading}</h1>
          <p className="byline">By Andrew · Finest Form, Boston</p>

          <p>Yes, you can. A suit doesn't have to mean a boardroom, a wedding or a funeral. Some of the best-dressed men I know wear a suit on a Saturday with a knit polo and loafers, and they look more at ease than anyone in the room.</p>
          <p>The difference is that a casual suit is chosen, built and worn differently from the one you'd wear to a job interview. Here's how I think about it as a clothier in Boston.</p>

          <h2>Start with the cloth</h2>
          <p>Cloth does most of the work. A smooth, dark worsted reads as business no matter what you put with it. Pick a cloth with some texture and a softer color, and the same cut suddenly feels easy.</p>
          <ul>
            <li><strong>Linen:</strong> the classic summer choice. It wrinkles, and that's part of the charm. A linen suit in sand, olive or a pale blue is about as relaxed as tailoring gets, and it earns its keep in a humid Boston July.</li>
            <li><strong>Cotton:</strong> a little sturdier and more polished than linen. A cotton twill suit in khaki or stone works from spring through early fall.</li>
            <li><strong>Fresco and high-twist wool:</strong> an open weave that breathes and shrugs off creases. It's a good pick if you want something lighter than worsted but tidier than linen, and it travels well.</li>
            <li><strong>Flannel:</strong> the cold-weather answer. Soft, brushed flannel in mid grey or brown looks as good with a rollneck as it does with a tie.</li>
          </ul>
          <p>As for color, think earth tones, mid blues and textured greys. Save the navy pinstripe for the office.</p>

          <h2>Soften the construction</h2>
          <p>A formal suit is built to look sharp: padded shoulders, a firm chest, crisp lines. A casual suit should feel lighter. Look for a natural shoulder with little or no padding, a softer chest, a jacket that's half lined or unlined, and patch pockets.</p>
          <p>This is what I mean by relaxed tailoring. The suit still keeps its shape, but it moves with you and doesn't announce itself. If you're having a custom suit made, these are the details to ask about.</p>

          <h2>Wear the pieces apart</h2>
          <p>One of the best things about a casual suit is that it's really three outfits. Wear the jacket with jeans or chinos. Wear the trousers with a knit and no jacket at all. Then put them back together when you want the full look.</p>
          <p>This only works if the cloth was made to be worn that way. Linen, cotton and flannel separate well. A shiny business worsted jacket over jeans tends to look like you lost your trousers.</p>

          <h2>What to wear with it</h2>
          <ul>
            <li><strong>Shirts:</strong> an oxford button-down or a linen or flannel shirt open. No tie needed.</li>
            <li><strong>Knitwear:</strong> a cashmere knit polo, a fine merino crewneck, or a rollneck in winter. A plain T-shirt works with linen if it's clean and fits well.</li>
            <li><strong>Shoes:</strong> loafers, Paraboot's or any leather boot.</li>
          </ul>
          <p>Keep accessories simple. A good watch and a leather belt do more than a pocket square here.</p>

          <h2>Fit matters most</h2>
          <p>Casual doesn't mean sloppy. A casual suit that fits looks deliberate. One that's too big looks like you gave up halfway.</p>
          <p>The shoulders should end where yours do. The sleeves should show a little shirt cuff. The trousers should fall cleanly with little or no break. Relaxed tailoring should mean comfortable, not oversized.</p>
          <p>That's the real case for <a href="/#included">made-to-measure</a>. You get the softer cloth and lighter build of a casual suit, and it still fits you properly from the first day.</p>

          <h2>Custom and casual suits in Boston</h2>
          <p>Finest Form is a made-to-measure clothier serving Greater Boston, whether that's Back Bay, the Financial District, the Seaport or across the river in Cambridge. We choose the cloth, cut and details together, from mills including Fox Brothers, American Woolen and Holland &amp; Sherry.</p>
          <p>Each suit is cut and sewn by hand in a New York workroom with soft horsehair canvassing. Adjustments are included, with a final fitting before delivery, and your pattern is kept on file for the next one.</p>

          <h2>The short version</h2>
          <ul>
            <li>Choose cloth with texture: linen, cotton, fresco or flannel.</li>
            <li>Go for a soft, natural shoulder and a lighter build.</li>
            <li>Wear the jacket and trousers apart as often as together.</li>
            <li>Swap the tie and oxfords for knitwear and loafers.</li>
            <li>Get the fit right, because it's what makes casual look intentional.</li>
          </ul>
          <p>If you're in Boston and thinking about a casual suit or a linen suit made to your measurements for the warmer months, I'd be glad to help. Finest Form works by private appointment, and you're welcome to book a fitting whenever you're ready.</p>

          <h2>Common questions</h2>
          <h3>How much does a custom suit cost in Boston?</h3>
          <p>At Finest Form, a made-to-measure two-piece suit <a href="/#pricing">starts at $3,000</a>, and a jacket starts at $2,295.</p>
          <h3>Can I get a custom linen suit in Boston?</h3>
          <p>Yes. Finest Form makes suits to your measurements, and linen is the classic choice for a Boston summer.</p>
          <h3>Where do fittings take place?</h3>
          <p>Private appointments are at your office, home or club, at a time that suits you.</p>

          <p className="post-cta">
            {/* Goes to the email signup on the homepage; there is no booking page yet.
                A plain <a> so the browser itself jumps to the card on load. */}
            <a href="/#waitlist" className="button-link">Book a private appointment</a>
          </p>
        </article>
      </main>

      <Footer />
    </div>
  )
}

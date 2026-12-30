// The site before November 2026 had many pages. Their addresses still turn up
// in search results and shared links, so send each one to a page that exists.

const home = (source) => ({ source, destination: '/', permanent: true })
const signup = (source) => ({ source, destination: '/#waitlist', permanent: true })

module.exports = {
  async redirects() {
    return [
      { source: '/contact', destination: '/book', permanent: true },
      { source: '/tailor-who-comes-to-you-boston', destination: '/custom-suits-that-come-to-you-boston', permanent: true },
      signup('/waitlist'),

      home('/portfolio'),
      home('/faq'),
      home('/fit'),
      home('/fit-assessment'),
      home('/boston'),
      home('/made-to-measure-boston'),
      home('/wedding-suits-boston'),
      home('/custom-tuxedos-boston'),
      home('/private-tailor-boston'),

      // Old Journal posts, listed one by one so new posts under /blog are
      // never caught.
      { source: '/blog/custom-suits-boston', destination: '/custom-suits-boston', permanent: true },
      ...[
        'made-to-measure-cut-for-how-you-live',
        'tailoring-built-around-your-day',
        'how-to-measure-yourself',
      ].map((slug) => ({ source: `/blog/${slug}`, destination: '/blog', permanent: true })),
    ]
  },
}

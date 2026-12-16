import { useEffect } from 'react'
import '@styles/globals.css'
import { track } from '@components/analytics'

function Application({ Component, pageProps }) {
  // One listener covers link clicks on every page.
  useEffect(() => {
    function onClick(e) {
      const a = e.target.closest && e.target.closest('a')
      if (!a) return
      const href = a.getAttribute('href') || ''
      if (href.startsWith('mailto:')) {
        track('email_click', { link_location: a.closest('footer') ? 'footer' : 'page' })
      } else if (href === '/book') {
        track('book_fitting_click', { cta_location: window.location.pathname, cta_text: a.textContent })
      } else if (href === '#waitlist' || href === '/#waitlist') {
        track('join_click', { cta_text: a.textContent })
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return <Component {...pageProps} />
}

export default Application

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
      } else if (a.classList.contains('button-link')) {
        track('book_fitting_click', { cta_location: 'journal_post' })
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

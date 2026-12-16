// Header and footer for pages other than the homepage, plus the footer the
// homepage shares. The homepage keeps its own header (its wordmark appears
// on scroll).
import Link from 'next/link'
import { Monogram, Wordmark } from '@components/Logos'

export function Masthead() {
  return (
    <header className="masthead">
      <div className="wrap masthead-inner">
        <Link href="/">
          <a className="mark-link" aria-label="Finest Form, home">
            <Monogram />
          </a>
        </Link>
        <Wordmark aria-hidden="true" className="masthead-word shown" />
        <a href="/book" className="masthead-join primary">Book</a>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <Wordmark className="footer-word" />
        <p className="small-caps">
          <Link href="/blog">
            <a>Journal</a>
          </Link>
          {' · '}
          <Link href="/book">
            <a>Book an appointment</a>
          </Link>
        </p>
        <p className="small-caps">Boston · <a href="mailto:andrew@finest-form.com">andrew@finest-form.com</a></p>
        <p className="small-caps legal">© {new Date().getFullYear()} Finest Form LLC</p>
      </div>
    </footer>
  )
}

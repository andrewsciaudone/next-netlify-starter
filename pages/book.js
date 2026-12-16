// Simple appointment request. The client says what they'd like and roughly
// when suits them; /api/book emails it to Andrew, who replies to set a time.
// (The full scheduler with a calendar is saved in git history, commit 3356b32.)
import Head from 'next/head'
import { useEffect, useRef, useState } from 'react'
import { Footer } from '@components/Chrome'
import { Monogram, Wordmark } from '@components/Logos'
import { track } from '@components/analytics'

const URL = 'https://www.finest-form.com/book'
const TITLE = 'Book a Private Appointment in Boston | Finest Form'
const DESCRIPTION =
  'Request a private made-to-measure appointment in Boston, at your office, home or club. Andrew replies personally to set a time.'

const KINDS = ['First appointment', 'Fitting', 'Not sure yet']
const PLACES = ['Office', 'Home', 'Club', 'Neutral space in your area']
const TIMES = ['Weekday mornings', 'Weekday afternoons', 'Weekday evenings', 'Weekends']

function Chips({ options, value, onChange, multiple, label }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => {
        const on = multiple ? value.includes(o) : value === o
        return (
          <button
            type="button"
            key={o}
            className={`chip${on ? ' on' : ''}`}
            aria-pressed={on}
            onClick={() =>
              onChange(multiple ? (on ? value.filter((x) => x !== o) : [...value, o]) : o)
            }
          >
            {o}
          </button>
        )
      })}
    </div>
  )
}

export default function Book() {
  const [kind, setKind] = useState('First appointment')
  const [place, setPlace] = useState('')
  const [times, setTimes] = useState([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [company, setCompany] = useState('') // spam trap: hidden from people
  const [status, setStatus] = useState('idle')
  const loadedAt = useRef(0)
  useEffect(() => { loadedAt.current = Date.now() }, [])

  const startedRef = useRef(false)
  function formStarted() {
    if (startedRef.current) return
    startedRef.current = true
    track('contact_form_started', { form: 'booking' })
  }

  const ready = name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  const sent = status === 'done'

  async function submit(e) {
    e.preventDefault()
    if (!ready || status === 'sending') return
    setStatus('sending')
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, place, times, name, email, phone, notes, company, elapsed: Date.now() - loadedAt.current }),
      })
      if (res.ok) track('contact_form_submitted', { form: 'booking' })
      setStatus(res.ok ? 'done' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="site book">
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#faf7f0" />
        <link rel="canonical" href={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Finest Form" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={URL} />
        <meta property="og:image" content="https://www.finest-form.com/og.png" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <header className="masthead">
        <div className="wrap masthead-inner">
          <a href="/" className="mark-link" aria-label="Finest Form, home">
            <Monogram />
          </a>
          <Wordmark className="masthead-word shown" />
          <a href="/" className="masthead-back">Return</a>
        </div>
      </header>

      <main className="book-main wrap">
        <div className="card">
          <Monogram className="seal" />
          {sent ? (
            <div role="status">
              <h1 className="book-title">Thank you, {name.trim().split(/\s+/)[0]}.</h1>
              <p className="body">
                Andrew will be in touch at <em>{email.trim()}</em> to find a time that suits you.
              </p>
              <a href="/" className="place">Return to Finest Form</a>
            </div>
          ) : (
            <>
              <h1 className="book-title">Book an Appointment</h1>
              <p className="body">
                Andrew comes to you, and takes on a limited number of clients. Tell us a little about what you’d like, and he’ll be in touch.
              </p>

              <form className="book-form" onSubmit={submit} onFocus={formStarted} onClick={formStarted} noValidate>
                <div className="trap" aria-hidden="true">
                  <label htmlFor="company">Company</label>
                  <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
                </div>
                <div className="question">
                  <p className="small-caps q">What would you like?</p>
                  <Chips label="What would you like?" options={KINDS} value={kind} onChange={setKind} />
                </div>
                <div className="question">
                  <p className="small-caps q">Where shall we meet?</p>
                  <Chips label="Where shall we meet?" options={PLACES} value={place} onChange={setPlace} />
                </div>
                <div className="question">
                  <p className="small-caps q">When suits you? <span className="optional">choose any</span></p>
                  <Chips label="When suits you?" options={TIMES} value={times} onChange={setTimes} multiple />
                </div>

                <div className="fields">
                  <div className="field">
                    <label htmlFor="name">Name</label>
                    <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="bemail">Email</label>
                    <input id="bemail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="phone">Phone <span className="optional">optional</span></label>
                    <input id="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="notes">Anything else? <span className="optional">optional</span></label>
                    <input
                      id="notes"
                      placeholder="An occasion, a garment in mind…"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" disabled={!ready || status === 'sending'}>
                  {status === 'sending' ? 'Sending…' : 'Request an appointment'}
                </button>
                {status === 'error' && (
                  <p className="error book-error" role="alert">
                    Something went wrong. Please try again, or email <a href="mailto:andrew@finest-form.com">andrew@finest-form.com</a>.
                  </p>
                )}
              </form>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

// Google Analytics 4. The tag itself is in pages/_document.js.
//
// Events sent:
//   contact_form_started    first focus of the homepage email box
//   contact_form_submitted  signup accepted: the one to mark as a key event
//   pricing_viewed          pricing scrolled into view
//   join_click              "Join" / "Stay informed"
//   book_fitting_click      "Book a private appointment" on a Journal post
//   email_click             any mailto: link
// Never pass an email address or other personal detail as a parameter.
export const GA_ID = 'G-W27ELQ80YY'

export function track(name, params) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', name, { page_path: window.location.pathname, ...params })
}

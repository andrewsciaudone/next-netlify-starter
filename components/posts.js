// One entry per Journal post, newest first. The /blog index reads this list,
// and each post page reads its own title and description from it.
export const SITE_URL = 'https://www.finest-form.com'

export const CASUAL_SUIT = {
  path: '/can-you-wear-a-suit-casually',
  heading: 'Can you wear a suit casually?',
  title: 'Casual Suits in Boston: Can You Wear a Suit Casually?',
  description:
    'Yes, you can wear a suit casually. A Boston clothier on casual custom suits: linen, cotton and flannel, softer shoulders, what to wear and what it costs.',
  published: '2026-12-15',
}

export const CUSTOM_SUITS = {
  path: '/custom-suits-boston',
  heading: 'Custom Suits in Boston',
  title: 'Custom Suits in Boston: Made to Measure, by Appointment',
  description:
    'Custom suits in Boston, made to measure and fitted by private appointment. Cloth, construction, what to expect and prices, with suits from $3,000.',
  published: '2026-12-15',
}

// Newest first.
export const POSTS = [CUSTOM_SUITS, CASUAL_SUIT]

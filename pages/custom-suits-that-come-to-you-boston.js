import PostShell from '@components/PostShell'
import { SUITS_COME_TO_YOU as POST } from '@components/posts'
import { PRICING } from '@components/pricing'

const price = Object.fromEntries(PRICING.map((p) => [p.item, p.price]))
// One string, so the sentence reaches the HTML whole.
const COST = `A two-piece suit starts at ${price['Two-Piece Suit']}, a jacket at ${price.Jacket}, pants at ${price.Pants} and an overcoat at ${price.Overcoat}.`

export default function CustomSuitsComeToYouBoston() {
  return (
    <PostShell post={POST}>
      <p>I don't have a shop. I come to your office, your home or your club, and we do everything there: cloth, measurements, details and fittings. If none of those suit, we can meet in a neutral space near you.</p>

      <h2>What happens at the first appointment</h2>
      <p>We talk about what you wear now and what's missing. You choose the cloth, we settle the cut and the details, and I take your measurements.</p>

      <h2>What to have ready</h2>
      <p>The shoes you expect to wear with the suit, and a jacket you like or dislike. Either one tells me a lot.</p>

      <h2>What happens next</h2>
      <p>Your suit is cut and sewn in a New York workroom. I come back for the fitting, and adjustments are included.</p>

      <h2>What it costs</h2>
      <p>{COST}</p>

      <h2>Where I go</h2>
      <p>Across Greater Boston, including Back Bay, the Financial District, the Seaport and Cambridge. Weekdays, evenings and weekends.</p>
      <p>For cloth, construction and more on cost, see <a href="/custom-suits-boston">Custom Suits in Boston</a>.</p>
    </PostShell>
  )
}

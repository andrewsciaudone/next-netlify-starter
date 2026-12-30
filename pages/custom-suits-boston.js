import PostShell from '@components/PostShell'
import { CUSTOM_SUITS as POST } from '@components/posts'
import { PRICING } from '@components/pricing'
import PostPhoto, { PostPhotoPair } from '@components/PostPhoto'

export default function CustomSuitsBoston() {
  return (
    <PostShell post={POST}>
      <p>If you're looking for a custom suit in Boston, here is how I make one: what we decide together, where it's made, what it costs and what to expect. Finest Form is a made-to-measure clothier, and I work by private appointment.</p>

      <h2>What custom means here</h2>
      <p>Custom gets used for a lot of things. Here it means made to measure. We choose the cloth, the cut and the details together, and your suit is made for you. Your pattern is kept on file, so your next order starts from your fit rather than from zero.</p>
      <p>It isn't the same as full bespoke, which drafts a pattern from nothing and takes more fittings. I'd rather say that plainly.</p>

      <h2>Where we meet</h2>
      <p>There's no shop to visit. I come to your office, your home or your club, or we meet in a neutral space in your area. Weekdays and weekends both work. I see clients across Greater Boston, including Back Bay, the Financial District, the Seaport and Cambridge. More on <a href="/custom-suits-that-come-to-you-boston">how an appointment at your home or office works</a>.</p>

      <h2>Choosing the cloth</h2>
      <p>Cloth decides how a suit looks, how it wears and when you'll reach for it. I work from a short list of mills:</p>
      <ul>
        <li><strong>Fox Brothers:</strong> English flannel from Somerset, since 1772. A natural choice for a Boston autumn and winter.</li>
        <li><strong>American Woolen:</strong> worsteds and flannels woven in Connecticut.</li>
        <li><strong>Holland &amp; Sherry:</strong> a Savile Row cloth merchant since 1836.</li>
        <li><strong>Select Italian mills:</strong> an intentional selection of Italian milled cloth.</li>
      </ul>
      <PostPhoto
        name="flannel"
        width={960}
        height={1280}
        alt="Close-up of a dark brown wool flannel jacket with notch lapels, patch pockets and a 'Handmade in the USA' label."
      />
      <p>For a first custom suit, navy or mid grey is the safest choice. Either one goes to work, to a wedding and out to dinner.</p>

      <h2>Dressing for a Boston year</h2>
      <p>Boston asks a lot of a wardrobe, so it helps to decide when you'll wear a suit before choosing what it's made of. Flannel is warm and soft for the cold months. A mid-weight worsted carries you through spring and fall, and most of the office year. For a humid July, linen or an open-weave wool breathes far better than anything heavy.</p>
      <p>If this is your first custom suit and you want one to do the most work, start with the mid-weight worsted and add a flannel or a linen next.</p>

      <h2>How it's made</h2>
      <p>Your suit is cut and sewn by hand in a New York workroom, with soft horsehair canvassing. The canvas is the layer inside the jacket that gives it shape. A soft one gives the jacket a natural structure that shapes to you with wear.</p>
      <PostPhoto
        name="dressform"
        width={960}
        height={1383}
        alt="A navy single-breasted jacket on a dress form, with finished jackets on a rail behind it."
      />

      <h2>What to expect</h2>
      <ul>
        <li><strong>Request an appointment:</strong> tell me what you'd like, where to meet and when suits you.</li>
        <li><strong>Measurements and consultation:</strong> we choose cloth, cut and details together.</li>
        <li><strong>Making:</strong> your suit is cut and sewn in New York.</li>
        <li><strong>Fittings:</strong> adjustments are included, with a final fitting before delivery.</li>
      </ul>

      <h2>What a custom suit costs</h2>
      <p>Prices for custom suits in Boston vary widely, mostly with the cloth and how the suit is built. Mine start at:</p>
      <ul>
        {PRICING.map((p) => (
          <li key={p.item}><strong>{p.item}:</strong> {p.price}</li>
        ))}
      </ul>
      <p>If you want to build out more than one piece at a time, ask me about a Private Wardrobe.</p>

      <h2>For work and for weekends</h2>
      <p>For the office, we keep it clean and quiet. For a suit you can wear casually, we soften the shoulder, choose a cloth with some texture and make it to be worn apart. I wrote more about that in <a href="/can-you-wear-a-suit-casually">Can you wear a suit casually?</a></p>
      <PostPhotoPair
        photos={[
          {
            name: 'chalkstripe-suit',
            width: 560,
            height: 1400,
            alt: 'A navy chalk-stripe double-breasted suit worn as a suit, with a white shirt and dark boots.',
          },
          {
            name: 'chalkstripe-jeans',
            width: 560,
            height: 1400,
            alt: 'The same chalk-stripe jacket worn open over light-wash jeans, with tassel loafers and a cap.',
          },
        ]}
      />

      <h2>Common questions</h2>
      <h3>Is there a Finest Form store in Boston?</h3>
      <p>No. Every appointment is private, wherever suits you best.</p>
      <h3>Do you take every client?</h3>
      <p>I keep a small client list and can't accept every appointment request. If you're thinking about a custom suit for a particular date, tell me the date when you write.</p>
      <h3>What should I bring to the first appointment?</h3>
      <p>Bring the shoes you expect to wear with the suit, and a jacket you like or dislike if you have one. Either tells me a lot.</p>
    </PostShell>
  )
}

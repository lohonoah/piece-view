import './HairGuide.css'

const hairTextures = [
  {
    name: 'Bone straight',
    image: '/hair/straight.jpg',
    alt: 'Long, smooth brown wig shown on a mannequin.',
    description: 'A sleek finish from root to tip, ideal for a polished look or a sharp cut.',
  },
  {
    name: 'Loose wave',
    image: '/hair/body-wave.jpg',
    alt: 'Long, loose brown waves framing a model’s face.',
    description: 'Soft, flowing movement with a relaxed wave pattern and natural-looking fullness.',
  },
  {
    name: 'Defined curls',
    image: '/hair/curly.jpg',
    alt: 'Full, springy brown curls with visible definition.',
    description: 'A bouncy curl pattern that brings texture and volume; handle gently to preserve definition.',
  },
  {
    name: 'Coily and afro',
    image: '/hair/coily.jpg',
    alt: 'A natural afro hairstyle with a full, rounded silhouette.',
    description: 'Tightly coiled texture with a soft, statement-making shape and plenty of volume.',
  },
]

const careEssentials = [
  {
    label: 'CORE CARE',
    title: 'Gentle shampoo',
    description: 'Cleans away oil and styling buildup. Focus on the scalp and follow the wash instructions for your hair or wig.',
  },
  {
    label: 'CORE CARE',
    title: 'Rinse-out conditioner',
    description: 'Use after washing to soften and detangle. Give the ends extra attention and rinse as directed.',
  },
  {
    label: 'DETANGLING TOOL',
    title: 'Wide-tooth comb',
    description: 'Work in small sections from the ends upward, easing through knots instead of pulling.',
  },
  {
    label: 'OPTIONAL',
    title: 'Leave-in conditioner',
    description: 'Can help with dry, curly, or longer hair. Choose a formula for your texture and apply sparingly through the lengths.',
  },
  {
    label: 'WHEN HEAT-STYLING',
    title: 'Heat protectant',
    description: 'Use before hot tools on heat-safe human hair. Only apply heat to synthetic wigs if the care label allows it.',
  },
]

export function HairGuide() {
  return (
    <>
      <section className="hair-guide" id="hair-guide" aria-labelledby="hair-guide-title" data-reveal>
        <div className="hair-guide-inner">
          <div className="hair-guide-heading">
            <div>
              <p className="landing-eyebrow">FIND YOUR FINISH</p>
              <h2 id="hair-guide-title">A texture for every mood</h2>
            </div>
            <p>From sleek and smooth to full and coily, explore the textures and choose the look that feels like you.</p>
          </div>
          <div className="hair-texture-grid">
            {hairTextures.map(texture => (
              <article className="hair-texture-card" key={texture.name}>
                <div className="hair-texture-image">
                  <img src={texture.image} alt={texture.alt} loading="lazy" decoding="async" />
                  <span>{texture.name}</span>
                </div>
                <div className="hair-texture-copy">
                  <h3>{texture.name}</h3>
                  <p>{texture.description}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="hair-guide-note">Preferred shades: natural black (1B), dark brown (2), and brown (4). Check each listing for confirmed stock and exact shade details.</p>
        </div>
      </section>

      <section className="hair-care" id="care-essentials" aria-labelledby="hair-care-title" data-reveal>
        <div className="hair-care-inner">
          <div className="hair-care-heading">
            <p className="landing-eyebrow">THE CARE EDIT</p>
            <h2 id="hair-care-title">The essentials, kept simple.</h2>
            <p>Start with gentle cleansing, conditioning, and careful detangling. Choose products made for your hair type and follow your wig’s care label.</p>
          </div>
          <div className="hair-care-layout">
            <figure className="hair-care-photo">
              <img src="/hair/care-flatlay.jpg" alt="Neutral-toned conditioner, hair mask, and wide-tooth comb arranged together." loading="lazy" decoding="async" />
              <figcaption>
                <span>CARE THAT FEELS GOOD</span>
              </figcaption>
            </figure>
            <div className="hair-care-list">
              {careEssentials.map((item, index) => (
                <article className="hair-care-item" key={item.title}>
                  <span className="hair-care-number">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <span className="hair-care-label">{item.label}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <p className="hair-care-source">
            Care notes adapted from the <a href="https://www.aad.org/public/everyday-care/hair-scalp-care/hair/healthy-hair-tips" target="_blank" rel="noreferrer">American Academy of Dermatology</a>. Always check your product and wig instructions.
          </p>
        </div>
      </section>
    </>
  )
}

const textures = [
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
    description: 'A bouncy curl pattern that brings texture and volume; handle gently to keep definition.',
  },
  {
    name: 'Coily and afro',
    image: '/hair/coily.jpg',
    alt: 'A natural afro hairstyle with a full, rounded silhouette.',
    description: 'Tightly coiled texture with a soft, statement-making shape and plenty of volume.',
  },
]

const care = [
  {
    title: 'Gentle shampoo',
    description:
      'Cleans away oil and styling buildup. Focus on the scalp and follow the wash instructions for your hair or wig.',
  },
  {
    title: 'Rinse-out conditioner',
    description:
      'Use after washing to soften and detangle. Give the ends extra attention and rinse as directed.',
  },
  {
    title: 'Leave-in or hair mask',
    description:
      'Adds slip and moisture between wash days. Apply sparingly through the mid-lengths and ends.',
  },
  {
    title: 'Wide-tooth comb',
    description:
      'Detangle from the ends upward while damp. Never pull through knots with a fine brush.',
  },
  {
    title: 'Heat protection',
    description:
      'Always use a heat protectant before styling. Keep styling tools within the temperature range on your care label.',
  },
]

export function HairGuideSection() {
  return (
    <>
      <section className="sf-section" id="hair-guide" aria-labelledby="hair-guide-title" data-reveal>
        <div className="sf-section__head">
          <div>
            <p className="sf-kicker">
              <span>03</span> Find your finish
            </p>
            <h2 id="hair-guide-title">A texture for every mood</h2>
            <p>From sleek and smooth to full and coily — choose the look that feels like you.</p>
          </div>
        </div>

        <div className="sf-textures">
          {textures.map(texture => (
            <article className="sf-texture" key={texture.name}>
              <div className="sf-texture__media">
                <img src={texture.image} alt={texture.alt} loading="lazy" decoding="async" />
                <span>{texture.name}</span>
              </div>
              <h3>{texture.name}</h3>
              <p>{texture.description}</p>
            </article>
          ))}
        </div>

        <p className="sf-note">
          Preferred shades: natural black (1B), dark brown (2) and brown (4). Each listing confirms
          the shade and stock available.
        </p>
      </section>

      <section className="sf-section sf-section--paper2" id="care-essentials" aria-labelledby="care-title">
        <div className="sf-care">
          <figure className="sf-care__figure">
            <img
              src="/hair/care-flatlay.jpg"
              alt="Neutral-toned conditioner, hair mask and wide-tooth comb arranged together."
              loading="lazy"
              decoding="async"
            />
            <figcaption>Care that feels good</figcaption>
          </figure>

          <div>
            <div className="sf-section__head" style={{ marginBottom: 'var(--sp-4)' }}>
              <div>
                <p className="sf-kicker">
                  <span>04</span> The care edit
                </p>
                <h2 id="care-title">The essentials, kept simple</h2>
              </div>
            </div>
            <div className="sf-care__list">
              {care.map((item, index) => (
                <article className="sf-care__item" key={item.title}>
                  <span className="sf-care__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <span className="sf-care__label">Core care</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
            <p className="sf-note">
              Care notes adapted from the{' '}
              <a
                href="https://www.aad.org/public/everyday-care/hair-scalp-care/hair/healthy-hair-tips"
                target="_blank"
                rel="noreferrer"
                style={{ borderBottom: '1px solid var(--line-strong)' }}
              >
                American Academy of Dermatology
              </a>
              . Always check your product and wig instructions.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}

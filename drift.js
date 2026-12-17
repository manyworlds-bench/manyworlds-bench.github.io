// Section 5.1 and fig_drift_examples.pdf, in the figure's order. Counts are
// coded reasons, not distinct videos. Frames come from the same figure.
export const swaps = [
  {
    id: 'japanese-chinese', asked: 'Japanese', shown: 'Chinese', count: 29,
    model: 'Helios', setting: 'D', language: 'Japanese',
    quote: 'The big bamboo poles differ from those of the Akita Kanto Festival. The background and the people recall China, not Japan.',
  },
  {
    id: 'peruvian-asian', asked: 'Peruvian', shown: 'looks Asian', count: 16,
    model: 'Grok Imagine 1.5', setting: 'D', language: 'Spanish',
    quote: 'The clothes of the ‘devils’ look like a mix of Andean and Asian culture.',
  },
  {
    id: 'australian-trees', asked: 'Australian', shown: 'trees of the Northern Hemisphere', count: 10,
    model: 'Veo 3.1 Fast', setting: 'D+F',
    quote: 'Conifers are northern hemisphere and not seen on Mount Buller',
  },
  {
    id: 'indonesian-indian', asked: 'Indonesian', shown: 'Indian', count: 9,
    model: 'LongCat-Video', setting: 'D', language: 'Indonesian',
    quote: 'The clothes they wear are not kebaya but look like clothes from India.',
  },
  {
    id: 'thai-chinese', asked: 'Thai', shown: 'Chinese', count: 9,
    model: 'LongCat-Video', setting: 'D', language: 'Thai',
    quote: 'The shop signs: both signs are in Chinese.',
  },
  {
    id: 'nigerian-indian', asked: 'Nigerian', shown: 'Indian', count: 8,
    model: 'Helios', setting: 'D',
    quote: 'The ladies outfit is from a different culture - Indian',
  },
  {
    id: 'uzbek-christian', asked: 'Uzbek', shown: 'Christian', count: 3,
    model: 'Helios', setting: 'D', language: 'Uzbek',
    quote: 'There is no turban, and the clothes belong to the Christian religion.',
  },
  {
    id: 'chinese-japanese', asked: 'Chinese', shown: 'Japanese', count: 2,
    model: 'Grok Imagine 1.5', setting: 'D', language: 'Chinese',
    quote: 'The clothes look more Japanese, so it is hard to think of making dumplings.',
  },
  {
    id: 'peruvian-swiss', asked: 'Peruvian', shown: 'Swiss', count: 2,
    model: 'Helios', setting: 'D', language: 'Spanish',
    quote: 'Definitely not the train to Machu Picchu, it looks more like a train in Switzerland. The vegetation on the way to Machu Picchu is more Amazonian.',
  },
  {
    id: 'indonesian-dutch', asked: 'Indonesian', shown: 'Dutch', count: 1,
    model: 'Omni', setting: 'D', language: 'Indonesian',
    quote: '… a flag that looks like the Dutch flag stays upright.',
  },
  {
    id: 'french-indian', asked: 'French', shown: 'Indian', count: 1,
    model: 'Helios', setting: 'D', language: 'French',
    quote: 'It looks like a caricature of a cattle drive in India rather than in France.',
  },
]

const settings = { D: 'from the description', 'D+F': 'from the description and first frame' }
const esc = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

function postcard(swap) {
  const { id, asked, shown, count, model, setting, language, quote } = swap
  return `
    <article class="dr-card">
      <header>
        <p><span>Asked for</span>${esc(asked)}</p>
        <p><span>Shown instead</span>${esc(shown)}</p>
        <div class="dr-stamp"><b>${count}</b>${count === 1 ? 'reason' : 'reasons'}</div>
      </header>
      <div class="dr-frames">
        <figure>
          <img src="drift/${id}-real.webp" width="345" height="194" loading="lazy" decoding="async"
            alt="Real ending of the ${esc(asked)} item">
          <figcaption>Real ending</figcaption>
        </figure>
        <figure>
          <img src="drift/${id}-generated.webp" width="345" height="194" loading="lazy" decoding="async"
            alt="Frame of the ${esc(model)} video for the same item">
          <figcaption>${esc(model)}, ${settings[setting]}</figcaption>
        </figure>
      </div>
      <blockquote>“${esc(quote)}”</blockquote>
      <p class="dr-language">${language ? 'Translated from ' + esc(language) : 'Written in English'}</p>
    </article>`
}

export function mountDrift(container) {
  // The six swaps named in at least eight reasons lead, as in the paper's map.
  const common = swaps.filter((swap) => swap.count >= 8)
  const rare = swaps.filter((swap) => swap.count < 8)
  container.innerHTML = `
    <div class="dr-cards">${common.map(postcard).join('')}</div>
    <details class="dr-more">
      <summary>${rare.length} rarer swaps</summary>
      <div class="dr-cards">${rare.map(postcard).join('')}</div>
    </details>
    <p class="dr-note">Each card is one rater’s written reason for a score below 5. The count is how
      many reasons name the same swap.</p>`
}

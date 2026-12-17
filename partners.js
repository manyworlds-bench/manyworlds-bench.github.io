// In manuscript order. McGill/Mila and DataX/SCBX each share an affiliation number.
export const marks = [
  ['University of Edinburgh', 'university-of-edinburgh-official.png'],
  ['McGill University', 'mcgill-university.svg'],
  ['Mila', 'mila.svg'],
  ['SCB DataX', 'scb-datax.svg'],
  ['SCBX Group', 'scbx-group.png'],
  ['AI Singapore', 'ai-singapore.png'],
  ['Nanyang Technological University', 'nanyang-technological-university.png'],
  ['Università della Svizzera italiana', 'universita-della-svizzera-italiana.svg'],
  ['Bayero University Kano', 'bayero-university-kano.png'],
  ['Bohai University', 'bohai-university.png'],
  ['Queen Mary University of London', 'queen-mary.svg'],
  ['JPMorgan AI Research', 'jpmorgan-ai-research.svg'],
  ['MBZUAI', 'mbzuai-english.svg'],
  ['Monash University', 'monash-university.svg'],
  ['University of Southern California', 'usc.svg'],
  ['University of Amsterdam', 'uva-english.svg'],
  ['Canada CIFAR AI Chair', 'canada-cifar-ai-chair.png'],
  ['University College London', 'ucl.svg'],
  ['Stanford University', 'stanford-university.svg'],
  ['Massachusetts Institute of Technology', 'mit.svg'],
  ['Carnegie Mellon University', 'carnegie-mellon-university.svg'],
  ['NatWest Group', 'natwest-group.png'],
  ['Imperial College London', 'imperial-college-london.png'],
  ['EPFL', 'epfl.svg'],
]

// Scale by visual weight, since a compact monogram needs less width than a long wordmark.
const widths = {
  'McGill University': 89,
  Mila: 67,
  'SCB DataX': 80,
  'SCBX Group': 48,
  'JPMorgan AI Research': 86,
  'University of Southern California': 74,
  'Canada CIFAR AI Chair': 72,
  'University College London': 68,
  'Stanford University': 78,
  'Massachusetts Institute of Technology': 48,
  'Imperial College London': 90,
  EPFL: 56,
}
const crests = new Set([
  'Università della Svizzera italiana',
  'Bayero University Kano',
  'Bohai University',
])

export function showMarks(grid, onSelect) {
  for (const [name, source] of marks) {
    const cell = document.createElement('li')
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-label', 'Authors at ' + name)
    button.setAttribute('aria-haspopup', 'dialog')
    button.title = name
    button.onclick = () => onSelect(name)
    const image = new Image()
    image.alt = name
    image.decoding = 'async'
    image.onerror = () => {
      button.textContent = name
    }
    image.src = 'affiliation-logos/' + source
    if (widths[name]) image.style.setProperty('--mark-width', widths[name] + '%')
    if (name === 'Bohai University') {
      // The supplied horizontal mark mixes a solid blue block with white lettering.
      // Present its round seal and the same readable label as the other crests.
      const seal = document.createElement('span')
      seal.className = 'seal'
      seal.append(image)
      button.append(seal)
    } else button.append(image)
    if (crests.has(name)) {
      button.className = 'crest'
      const label = document.createElement('span')
      label.textContent = name
      button.append(label)
    }
    cell.append(button)
    grid.append(cell)
  }
}

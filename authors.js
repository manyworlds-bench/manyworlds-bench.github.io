// Author-supplied destinations, keyed by the names in the manuscript.
// The label describes the destination when it is a shared page or profile.
export const destinations = {
  'Farid Adilazuarda': ['https://faridlazuarda.github.io/'],
  'Nina Gregorio': ['https://naiina.github.io/'],
  'Gilleasbuig Peterson': ['https://uk.linkedin.com/in/gilleasbuig', 'LinkedIn profile'],
  'Alexandra Birch': ['http://homepages.inf.ed.ac.uk/abmayne/'],
  'Damaris Stephanie Ndjebayi': [
    'https://mila.quebec/fr/annuaire/damaris-stephanie-ndjebayi',
    'Mila profile',
  ],
  'David Ifeoluwa Adelani': ['https://dadelani.github.io/'],
  'Saksorn Ruangtanusak': ['https://www.saksorn.com/'],
  'Aulia Adila': ['https://sg.linkedin.com/in/aulia-adila', 'LinkedIn profile'],
  'Peerat Limkonchotiwat': ['https://mrpeerat.github.io/'],
  'Abdelrahman Sadallah': ['https://bodasadallah.github.io/'],
  'Lonneke van der Plas': ['https://sites.google.com/site/lonnekenlp/'],
  'Saminu Mohammad Aliyu': [
    'https://www.fci.buk.edu.ng/Saminu%20Mohammad%20Aliyu',
    'University profile',
  ],
  'Oscar Moreno Veliz': ['https://www.oscarmorenoveliz.com/'],
  'Arturo Oncevay': ['https://aoncevay.github.io/'],
  'Jan Christian Blaise Cruz': ['https://blaisecruz.com'],
  'Junior Cedric Tonga': ['https://juniortonga.github.io/'],
  'Jonibek Mansurov': ['https://github.com/MJonibek', 'GitHub profile'],
  'Diana Turmakhan': ['https://ritual-mbzuai.github.io/web/team/', 'MBZUAI team'],
  'Alham Fikri Aji': ['https://afaji.github.io/'],
  'Intan Maharani': ['https://www.monash.edu/it/hcc/action-lab/people', 'Monash Action Lab team'],
  'Sherrie Shen': ['https://robinjia.github.io/', 'USC lab roster'],
  'Rochelle Choenni': ['https://rochellechoenni.github.io/'],
  'Atnafu Lambebo Tonja': ['https://atnafuatx.github.io/'],
  'David Anugraha': ['https://davidanugraha.github.io/'],
  'Anku Rani': ['https://www.ankurani.com/'],
  'Simran Khanuja': ['https://simran-khanuja.github.io/'],
  'Jivitesh Jain': ['https://www.jivitesh.dev/'],
  'Euan Wielewski': ['https://euanwielewski.com/'],
  'Shamsuddeen Hassan Muhammad': ['https://shmuhammadd.github.io/'],
  'Edoardo M. Ponti': ['https://ducdauge.github.io/'],
  'Antoine Bosselut': ['https://atcbosselut.github.io/'],
  'Gayuh Tri Rahutami': [
    'https://jp.linkedin.com/in/gayuh-tri-rahutami-345458199',
    'LinkedIn profile',
  ],
}

function linkedName(name) {
  const destination = destinations[name]
  if (!destination) return name
  const [url, label = 'Homepage'] = destination
  return `<a href="${url}" title="${label}" aria-label="${name} · ${label}" target="_blank" rel="noopener noreferrer">${name}</a>`
}

// Shared by the static Pages build and the standalone preview.
export function authorList(authors) {
  const spans = authors.map(
    (a) =>
      `<span class="${a.core ? 'core' : ''}">${linkedName(a.name)}<sup>${a.affiliations.join(',')}${a.core ? '<img class="coreMark" src="manyworlds.svg" alt="Core author">' : ''}</sup></span>`,
  )
  const names = spans.join(' ')
  // Phones list only the core authors until the reader asks for the rest. The button sits where the rest begin.
  const firstOther = authors.findIndex((a) => !a.core)
  spans.splice(
    firstOther,
    0,
    `<span class="more"><button class="under">+${authors.filter((a) => !a.core).length} other authors</button></span>`,
  )
  return { names, inline: spans.join(' ') }
}

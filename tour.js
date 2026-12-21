// Follow a geographic route rather than alphabetic order. Keep some of the
// surrounding hemisphere visible, especially at the ends of the Pacific.
const itinerary = [
  'Japanese',
  'Filipino',
  'Thai',
  'Indonesian',
  'Australian',
  'Chinese',
  'Indian',
  'Uzbek',
  'Kazakh',
  'Turkish',
  'Gulf',
  'Egyptian',
  'Ethiopian',
  'Rwandan',
  'Cameroonian',
  'Nigerian',
  'French',
  'British',
  'American',
  'Surinamese',
  'Peruvian',
]
export const stops = (films) => itinerary.map((name) => films.find((f) => f.culture === name))
export const home = { lat: 19, lon: 83, zoom: 1 }

export function destination(film) {
  return {
    lat: 0.74 * film.a + 5,
    lon: 0.78 * film.b + 13,
    zoom: 1.035,
  }
}

export function transition(start, end, t) {
  const eased = t * t * (3 - 2 * t)
  const angle = ((((end.lon - start.lon) % 360) + 540) % 360) - 180
  return {
    lat: start.lat + (end.lat - start.lat) * eased,
    lon: start.lon + angle * eased,
    zoom: start.zoom + (end.zoom - start.zoom) * eased,
  }
}

export function globeClips(culture, clips, previews) {
  return clips.filter(clip => clip.culture === culture && previews.some(preview =>
    preview.id === clip.id && preview.culture === culture &&
    preview.duration === 3 && preview.setting === 'D+F',
  ))
}

// Pick a culture before picking a clip so large collections get equal airtime.
export function* previewTour(films, clips, previews, random = Math.random) {
  const groups = films
    .map((film) => ({
      film,
      clips: globeClips(film.culture, clips, previews),
    }))
    .filter((g) => g.clips.length)
  let previous
  while (groups.length) {
    const bag = groups.slice()
    while (bag.length) {
      const choices = bag.length > 1 ? bag.filter((g) => g !== previous) : bag
      const group = choices[Math.floor(random() * choices.length)]
      bag.splice(bag.indexOf(group), 1)
      previous = group
      const pool =
        group.clips.length > 1 ? group.clips.filter((c) => c !== group.last) : group.clips
      group.last = pool[Math.floor(random() * pool.length)]
      yield { film: group.film, clip: group.last }
    }
  }
}

// Move the selected landmark slightly off center to leave room for its video.
export function previewDestination(film) {
  const side = film.b < home.lon ? -1 : 1
  const angle = Math.asin(Math.min(0.73, 0.37 / Math.cos((film.a * Math.PI) / 180)))
  return { lat: film.a, lon: film.b - (side * angle * 180) / Math.PI, zoom: 1.035, side }
}

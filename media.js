import { $ } from './ui.js'

export const root = $('meta[name="local-examples"]')?.content
const url = (clip, ext) => root + encodeURIComponent(clip.id) + '.' + ext
export async function localData(file, fallback) {
  if (!root) return fallback
  try {
    const response = await fetch(root + file)
    if (response.ok) return await response.json()
  } catch {
    /* The globe can still tour all cultures without clips. */
  }
  return fallback
}

// Media that is not needed for the first screen waits until the globe shows, so it does not compete
// with the globe's own downloads. If the globe has not shown after 3 seconds, the media loads anyway.
export const globeReady = new Promise((resolve) => {
  addEventListener('globeready', resolve, { once: true })
  setTimeout(resolve, 3000)
})

export const previewURL = (clip) => root + encodeURIComponent(clip.id) + '-preview.mp4'
export const globeURL = (clip) => root + encodeURIComponent(clip.id) + '-globe.mp4'
export const posterURL = (clip) => url(clip, 'webp')
export const previewsReady = localData('previews.json', [])
export let clips = []
export const mediaReady = localData('index.json', []).then((index) => {
  clips = index.filter((c) => !c.omitReason)
})

// Serve private recordings only on the preview server and only at its own origin.
export const reviewStories = root === '/examples/' ? localData('stories.json', []) : null

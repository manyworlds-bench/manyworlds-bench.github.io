export const $ = (selector) => document.querySelector(selector)
export const dialog = $('#dialog')
export const detail = $('#detail')
export const science = fetch('science.json').then((res) => res.json())
export const escapeText = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  )
// One formatter for every number, because toLocaleString builds a new one on each call.
const numbers = new Intl.NumberFormat('en-US')
export const fmt = (n) => numbers.format(n)

export function modal(html, type = '') {
  document.querySelectorAll('video').forEach((v) => v.pause())
  dialog.className = type
  detail.innerHTML = html
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  $('#close').focus({ preventScroll: true })
}
$('#close').onclick = () => dialog.close()
dialog.addEventListener('close', () => detail.replaceChildren())
dialog.addEventListener('click', (e) => {
  const box = dialog.getBoundingClientRect()
  if (
    e.target === dialog &&
    (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
  )
    dialog.close()
})

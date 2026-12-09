import './style.css'

const parcel = document.querySelector<HTMLButtonElement>('#parcel')!
const card = document.querySelector<HTMLElement>('#card')!
const guide = document.querySelector<HTMLElement>('#guide')!
const notice = document.querySelector<HTMLElement>('#notice')!
const reset = document.querySelector<HTMLButtonElement>('#reset')!
let highlight: (() => void) | undefined

function selectPrecentral() {
  card.hidden = false
  parcel.setAttribute('aria-expanded', 'true')
  highlight?.()
}
parcel.addEventListener('click', selectPrecentral)

function showFallback() {
  highlight = undefined
  reset.hidden = true
  notice.hidden = false
  notice.textContent = '3D surface unavailable'
  guide.textContent = 'Use the region index to explore the anatomy.'
}

async function start() {
  const { openSurface } = await import('./surface')
  const viewer = await openSurface(document.querySelector('#stage')!, selectPrecentral, showFallback)
  highlight = viewer.highlight
  if (!card.hidden) highlight()
  notice.hidden = true
  reset.hidden = false
  reset.addEventListener('click', viewer.reset)
  guide.textContent = 'Drag to rotate · Scroll or pinch to zoom · Click the precentral gyrus to select'
}
start().catch(showFallback)

import './style.css'

const regions = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-parcel]'), button => ({
  file: button.dataset.parcel!,
  color: getComputedStyle(button).getPropertyValue('--region-color').trim(),
  button,
  card: document.getElementById(button.getAttribute('aria-controls')!)!,
}))
const guide = document.querySelector<HTMLElement>('#guide')!
const notice = document.querySelector<HTMLElement>('#notice')!
const reset = document.querySelector<HTMLButtonElement>('#reset')!
const all = document.querySelector<HTMLButtonElement>('#all-regions')!
const allFiles = regions.map(region => region.file)
let selectedFiles: readonly string[] = []
let highlight: ((files: readonly string[]) => void) | undefined

function selectRegions(files: readonly string[]) {
  selectedFiles = files
  const showingAll = files === allFiles
  all.setAttribute('aria-current', String(showingAll))
  for (const region of regions) {
    const active = files.includes(region.file)
    region.button.setAttribute('aria-current', String(active && !showingAll))
    region.button.setAttribute('aria-expanded', String(active))
    region.card.hidden = !active
  }
  highlight?.(files)
}

function selectRegion(file: string) {
  selectRegions([file])
}
all.addEventListener('click', () => selectRegions(allFiles))
for (const region of regions) {
  region.button.addEventListener('click', () => selectRegion(region.file))
}

function setAvailable(ready: boolean) {
  reset.hidden = !ready
  notice.hidden = ready
  notice.textContent = '3D surface unavailable'
  guide.textContent = ready
    ? 'Drag to rotate · Scroll or pinch to zoom · Click the precentral gyrus, postcentral gyrus, or lateral occipital cortex'
    : 'Use the region index to explore the anatomy.'
}

async function start() {
  const { openSurface } = await import('./surface')
  const viewer = await openSurface(
    document.querySelector('#stage')!, regions, selectRegion, setAvailable,
  )
  highlight = viewer.highlight
  if (selectedFiles.length) highlight(selectedFiles)
  reset.addEventListener('click', viewer.reset)
  setAvailable(true)
}
start().catch(() => setAvailable(false))

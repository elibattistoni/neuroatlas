import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

type Parcel = { file: string; offset: number; vertices: number; triangles: number }

export async function openSurface(
  stage: HTMLElement,
  regions: readonly { file: string; color: string }[],
  select: (file: string) => void,
  setAvailable: (ready: boolean) => void,
) {
  const base = import.meta.env.BASE_URL + 'anatomy/'
  const [manifest, data] = await Promise.all(['parcels.json', 'left.bin'].map(path => fetch(base + path)))
  if (!manifest.ok || !data.ok) throw new Error('Surface download failed')
  const parcels: Parcel[] = await manifest.json()
  const buffer = await data.arrayBuffer()
  const cortex = new THREE.Group()
  const neutral = new THREE.MeshStandardMaterial({ color: 0xbfbab0, roughness: 0.91 })
  for (const parcel of parcels) {
    const geometry = new THREE.BufferGeometry()
    const vertices = new Float32Array(buffer, parcel.offset, parcel.vertices * 3)
    const faces = new Uint32Array(buffer, parcel.offset + vertices.byteLength, parcel.triangles * 3)
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
    geometry.setIndex(new THREE.BufferAttribute(faces, 1))
    geometry.computeVertexNormals()
    const mesh = new THREE.Mesh(geometry, neutral)
    mesh.name = parcel.file
    cortex.add(mesh)
  }
  const selectable = new Map<string, { mesh: THREE.Mesh; material: THREE.MeshStandardMaterial }>()
  for (const { file, color } of regions) {
    const mesh = cortex.getObjectByName(file)
    if (!(mesh instanceof THREE.Mesh)) throw new Error(`Missing selectable parcel: ${file}`)
    const material = neutral.clone()
    material.color.setStyle(color)
    selectable.set(file, { mesh, material })
  }

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  const canvas = renderer.domElement
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', 'Rotatable left cerebral hemisphere')
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  stage.append(canvas)
  const scene = new THREE.Scene()
  scene.add(cortex, new THREE.HemisphereLight(0xfffaf0, 0x858b85, 1.45))
  const key = new THREE.DirectionalLight(0xfff6e8, 2.45)
  key.position.set(-1, 0.65, 1.3)
  scene.add(key)

  const bounds = new THREE.Box3().setFromObject(cortex)
  const sphere = bounds.getBoundingSphere(new THREE.Sphere())
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10 * sphere.radius)
  camera.up.set(0, 0, 1)
  camera.position.copy(sphere.center)
  camera.position.x -= sphere.radius * 3
  const orbit = new OrbitControls(camera, canvas)
  orbit.target.copy(sphere.center)
  orbit.enablePan = false
  orbit.minZoom = 0.6
  orbit.maxZoom = 5
  orbit.update()
  orbit.saveState()
  const viewBounds = new THREE.Box3()
  let aspect = 1
  function render() {
    if (canvas.hidden) return
    camera.updateMatrixWorld()
    viewBounds.copy(bounds).applyMatrix4(camera.matrixWorldInverse)
    // Keep the lateral framing and allow extra room when the long axis turns upright.
    const halfHeight = Math.max(sphere.radius * 0.64, sphere.radius * 0.89 / aspect,
      viewBounds.max.y * 1.04, viewBounds.max.x * 1.04 / aspect)
    camera.left = -halfHeight * aspect
    camera.right = -camera.left
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  orbit.addEventListener('change', render)
  function resize() {
    const { width, height } = stage.getBoundingClientRect()
    aspect = width / height
    renderer.setSize(width, height, false)
    render()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  resize()

  // Test all surfaces so nearer neutral cortex occludes selectable parcels.
  const ray = new THREE.Raycaster()
  let tap: { id: number; x: number; y: number } | undefined
  canvas.addEventListener('pointerdown', event => {
    tap = event.isPrimary && event.button === 0
      ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined
  })
  canvas.addEventListener('pointermove', event => {
    if (tap && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 4) tap = undefined
  })
  canvas.addEventListener('pointercancel', () => { tap = undefined })
  canvas.addEventListener('pointerup', event => {
    if (tap?.id !== event.pointerId) return
    tap = undefined
    const rect = canvas.getBoundingClientRect()
    const point = new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1,
      1 - (event.clientY - rect.top) / rect.height * 2)
    ray.setFromCamera(point, camera)
    const hit = ray.intersectObjects(cortex.children, false)[0]?.object
    if (hit && selectable.has(hit.name)) select(hit.name)
  })
  canvas.addEventListener('webglcontextlost', () => {
    tap = undefined
    orbit.enabled = false
    canvas.hidden = true
    setAvailable(false)
  })
  canvas.addEventListener('webglcontextrestored', () => {
    canvas.hidden = false
    orbit.enabled = true
    resize()
    setAvailable(true)
  })
  return {
    highlight(files: readonly string[]) {
      for (const [file, { mesh, material }] of selectable) {
        mesh.material = files.includes(file) ? material : neutral
      }
      render()
    },
    reset() { orbit.reset(); render() },
  }
}

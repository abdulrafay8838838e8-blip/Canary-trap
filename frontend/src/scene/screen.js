import * as THREE from 'three'

// The computer's screen, drawn on a canvas.
export class Screen {
  constructor(station) {
    this.station = station
    this.canvas = document.createElement('canvas')
    this.canvas.width = 640
    this.canvas.height = 380
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.anisotropy = 8
    this.material = new THREE.MeshBasicMaterial({ map: this.texture, toneMapped: false })
    this.show('normal')
  }

  show(state) {
    if (this.state === state) return
    this.state = state
    const c = this.canvas.getContext('2d')
    const { name, ip, isCanary } = this.station
    const text = (value, x, y, size, color, weight = 700) => {
      c.fillStyle = color
      c.font = `${weight} ${size}px Overpass, sans-serif`
      c.fillText(value, x, y, 600 - x + 20)
    }
    c.clearRect(0, 0, 640, 380)
    if (state === 'caught') {
      c.fillStyle = '#C62828'
      c.fillRect(0, 0, 640, 380)
      text('Intruder caught', 40, 178, 72, '#FFFFFF', 800)
      text('The decoy was opened. Alert sent.', 42, 236, 30, '#FFE3DF', 600)
    } else if (state === 'lost') {
      c.fillStyle = '#16191A'
      c.fillRect(0, 0, 640, 380)
      text('No signal', 230, 200, 40, '#4E5757', 600)
    } else {
      c.fillStyle = '#DCE6E3'
      c.fillRect(0, 0, 640, 380)
      c.fillStyle = isCanary ? '#00663F' : '#3D5359'
      c.fillRect(0, 0, 640, 74)
      text(name, 30, 50, 34, '#FFFFFF', 750)
      text(isCanary ? 'Canary listening' : 'Files', 30, 124, 28, '#2A3A3E', 700)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = '#FFFFFF'
        c.fillRect(30 + i * 148, 148, 128, 120)
        c.fillStyle = isCanary && i === 3 ? '#F8C81C' : '#8FA8AC'
        c.fillRect(52 + i * 148, 180, 84, 58)
        c.fillRect(52 + i * 148, 170, 38, 12)
      }
      text(ip, 30, 330, 28, '#4A5C60', 600)
    }
    this.texture.needsUpdate = true
  }
}

export function labelTexture(text, { bg = '#F7F3E6', color = '#2A3236', width = 256, height = 128, size = 38 } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  c.fillStyle = bg
  c.fillRect(0, 0, width, height)
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `750 ${size}px Overpass, sans-serif`
  const lines = text.split('\n')
  lines.forEach((l, i) => c.fillText(l, width / 2, height / 2 + 4 + (i - (lines.length - 1) / 2) * size * 1.08, width - 16))
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

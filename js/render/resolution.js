// Cada janela corresponde a 1,5 s de jogo ativo.
export class Resolution {
  streak = 0
  sample(scale, fps, software, slow, capped=false) {
    const floor = software ? 0.65 : 0.71
    if (fps < (software ? 19 : capped ? 27 : 35) && (!software || slow)) {
      this.streak = Math.min(0, this.streak) - 1
      if (this.streak <= -2) {
        this.streak = 0
        return Math.max(floor, scale - 0.11)
      }
    } else if (fps > (capped ? 29 : software ? 35 : 55)) {
      this.streak = Math.max(0, this.streak) + 1
      if (this.streak >= 3) {
        this.streak = 0
        return Math.min(1, scale + 0.05)
      }
    } else {
      this.streak = 0
    }
    return scale
  }
}

export function resizeSurface(renderer, w, h, ratio, low, scale, medium=false) {
  renderer.shadowMap.enabled = !low && !medium
  const d = Math.min(ratio, Math.sqrt((low ? 650000 : medium ? 921600 : 1720000) / (w*h))) * scale
  if (renderer.software) {
    renderer.auto = scale
    renderer.setPixelRatio(d)
    renderer.setSize(w,h)
  } else {
    const canvas = renderer.domElement
    if (canvas.width !== Math.floor(w*d) || canvas.height !== Math.floor(h*d) ||
        renderer.getPixelRatio() !== d) {
      renderer.setDrawingBufferSize(w,h,d)
    }
  }
}

export class FramePacer {
  next = 0
  ready(now, capped) {
    if (!capped) { this.next = 0; return true }
    if (now + 1 < this.next) return false
    const period = 1000 / 30
    this.next = (this.next && now - this.next < period ? this.next : now) + period
    return true
  }
}

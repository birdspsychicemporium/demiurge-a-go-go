/* Low-resolution canvas + restrained 8-bit palette quantization. */
const PALETTE = [
  [13, 12, 28], [28, 25, 48], [55, 43, 67], [91, 57, 74],
  [139, 73, 83], [190, 102, 91], [225, 145, 112], [244, 190, 139],
  [250, 224, 177], [247, 240, 210], [105, 130, 116], [64, 91, 98],
  [90, 113, 151], [130, 119, 171], [189, 158, 184], [235, 190, 190],
]

export class Pixelator {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  scale = 4
  private width = 1
  private height = 1

  constructor() {
    this.canvas = document.createElement('canvas')
    const ctx = this.canvas.getContext('2d', { alpha: false })
    if (!ctx) throw new Error('Canvas 2D is unavailable')
    this.ctx = ctx
    this.ctx.imageSmoothingEnabled = false
  }

  resize(width: number, height: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.scale = 4 * dpr
    this.width = Math.max(1, Math.ceil(width / this.scale))
    this.height = Math.max(1, Math.ceil(height / this.scale))
    this.canvas.width = this.width
    this.canvas.height = this.height
    this.ctx.imageSmoothingEnabled = false
  }

  present(target: CanvasRenderingContext2D) {
    const image = this.ctx.getImageData(0, 0, this.width, this.height)
    const data = image.data
    // Nearest palette color, with a subtle ordered threshold to retain texture.
    for (let i = 0; i < data.length; i += 4) {
      const threshold = ((i / 4) % 4) * .7 - 1
      const r = data[i] + threshold, g = data[i + 1] + threshold, b = data[i + 2] + threshold
      let best = PALETTE[0], score = Infinity
      for (const c of PALETTE) {
        const dr = r - c[0], dg = g - c[1], db = b - c[2]
        const dist = dr * dr * .3 + dg * dg * .59 + db * db * .11
        if (dist < score) { score = dist; best = c }
      }
      data[i] = best[0]; data[i + 1] = best[1]; data[i + 2] = best[2]
    }
    this.ctx.putImageData(image, 0, 0)
    target.save()
    target.imageSmoothingEnabled = false
    target.clearRect(0, 0, target.canvas.width, target.canvas.height)
    target.drawImage(this.canvas, 0, 0, target.canvas.width, target.canvas.height)
    target.restore()
  }
}

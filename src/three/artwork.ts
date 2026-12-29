/**
 * Draws sublimation artwork onto the jersey's flat pattern.
 * Units are metres on the pattern: x right, y DOWN from the pattern centre.
 * Left half of the texture = front panel, right half = back panel.
 */
export type Pattern = 'plain' | 'shards' | 'hoops' | 'sash' | 'pinstripe' | 'halftone' | 'chevron' | 'waves'

export interface Design {
  base: string
  accent: string
  dark: string
  text: string
  collar: string
  pattern: Pattern
  name?: string
  number?: string
  sponsor?: string
}

export const HERO_DESIGN: Design = {
  base: '#ff5a00', accent: '#ff8a3d', dark: '#0d0d0d', text: '#ffffff', collar: '#0d0d0d',
  pattern: 'shards', name: 'YOUR NAME', number: '26', sponsor: 'YOUR SPONSOR',
}

type Ctx = CanvasRenderingContext2D
type Side = 'front' | 'back'

/** Decal boxes in pattern metres [x, y, w, h], revealed one by one by the shader. */
export const DECALS = {
  logo: ['front', 0.055, -0.225, 0.08, 0.09],
  sponsor: ['front', -0.17, -0.1, 0.34, 0.075],
  frontNumber: ['front', -0.135, -0.225, 0.08, 0.09],
  badgeRight: ['front', 0.275, -0.235, 0.1, 0.1],
  badgeLeft: ['front', -0.375, -0.235, 0.1, 0.1],
  name: ['back', -0.19, -0.265, 0.38, 0.075],
  number: ['back', -0.19, -0.18, 0.38, 0.31],
} as const satisfies Record<string, readonly [Side, number, number, number, number]>

/** Decal boxes as UV rectangles: u0, v0, u1, v1. */
export const decalRects = () =>
  Object.values(DECALS).map(([side, x, y, w, h]) => {
    const u = (side === 'front' ? 0.25 : 0.75) + x / 1.8
    const v = 0.5 + y / 0.9
    return [u, v, u + w / 1.8, v + h / 0.9] as const
  })

function canvas(width: number) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = width / 2
  return [el, el.getContext('2d')!] as const
}

/** Runs `draw` in pattern space for one panel, clipped to that half of the texture. */
function panel(ctx: Ctx, side: Side, draw: (c: Ctx, side: Side) => void) {
  const { width: w, height: h } = ctx.canvas
  ctx.save()
  ctx.beginPath()
  ctx.rect(side === 'front' ? 0 : w / 2, 0, w / 2, h)
  ctx.clip()
  ctx.translate(side === 'front' ? w * 0.25 : w * 0.75, h / 2)
  ctx.scale(h / 0.9, h / 0.9)
  draw(ctx, side)
  ctx.restore()
}
const both = (ctx: Ctx, draw: (c: Ctx, side: Side) => void) => {
  panel(ctx, 'front', draw)
  panel(ctx, 'back', draw)
}
const random = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const poly = (c: Ctx, pts: number[][], fill: string, alpha = 1) => {
  c.globalAlpha = alpha
  c.fillStyle = fill
  c.beginPath()
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.fill()
  c.globalAlpha = 1
}

const patterns: Record<Pattern, (c: Ctx, d: Design, side: Side) => void> = {
  plain: () => {},
  shards(c, d, side) {
    const r = random(side === 'front' ? 11 : 23)
    for (let i = 0; i < 16; i++) {
      const x = -0.5 + r() * 1, y = -0.32 + r() * 0.5, w = 0.02 + r() * 0.05, l = 0.12 + r() * 0.25
      poly(c, [[x, y], [x + w, y], [x + w - l * 0.5, y + l], [x - l * 0.5, y + l]], d.accent, 0.25 + r() * 0.35)
    }
    // dark blades rising from the hem and along the flanks
    for (let i = 0; i < 26; i++) {
      const x = -0.32 + (i / 25) * 0.64
      const edge = Math.abs(x) / 0.3
      const top = 0.3 - edge ** 2 * 0.34 - r() * 0.13
      const w = 0.026 + r() * 0.03
      poly(c, [[x + (0.4 - top) * 0.3, top], [x + w, 0.42], [x - w, 0.42]], d.dark)
    }
    for (const s of [-1, 1]) {
      poly(c, [[s * 0.23, -0.31], [s * 0.46, -0.17], [s * 0.46, -0.11], [s * 0.255, -0.2]], d.dark)
      poly(c, [[s * 0.255, -0.185], [s * 0.46, -0.095], [s * 0.46, -0.083], [s * 0.258, -0.17]], d.text)
    }
    c.fillStyle = d.dark
    for (let i = 0; i < 9; i++) for (let j = 0; j < 60; j++) {
      const x = -0.3 + j * 0.0102 + (i % 2) * 0.0051, y = 0.02 + i * 0.0115 + (1 - (x / 0.3) ** 2) * 0.17
      c.beginPath(); c.arc(x, y, 0.0009 + i * 0.0004, 0, 7); c.fill()
    }
  },
  hoops(c, d) {
    for (let y = -0.4; y < 0.42; y += 0.13) {
      c.fillStyle = d.accent; c.fillRect(-0.5, y, 1, 0.065)
      c.fillStyle = d.dark; c.fillRect(-0.5, y + 0.065, 1, 0.006)
    }
  },
  sash(c, d, side) {
    const s = side === 'front' ? 1 : -1
    poly(c, [[-0.34 * s, -0.42], [-0.16 * s, -0.42], [0.34 * s, 0.3], [0.34 * s, 0.5], [0.24 * s, 0.42]], d.accent)
    poly(c, [[-0.14 * s, -0.42], [-0.12 * s, -0.42], [0.34 * s, 0.24], [0.34 * s, 0.27]], d.dark)
    for (const k of [-1, 1]) poly(c, [[k * 0.36, -0.2], [k * 0.46, -0.2], [k * 0.46, 0], [k * 0.3, 0]], d.dark)
  },
  pinstripe(c, d) {
    c.fillStyle = d.accent
    for (let x = -0.48; x < 0.5; x += 0.032) c.fillRect(x, -0.45, 0.0035, 0.9)
    for (const k of [-1, 1]) poly(c, [[k * 0.236, -0.4], [k * 0.5, -0.4], [k * 0.5, 0.1], [k * 0.262, -0.08]], d.dark)
  },
  halftone(c, d) {
    const g = c.createLinearGradient(0, -0.35, 0, 0.4)
    g.addColorStop(0, d.base); g.addColorStop(1, d.accent)
    c.fillStyle = g; c.fillRect(-0.5, -0.45, 1, 0.9)
    c.fillStyle = d.dark
    for (let i = 0; i < 58; i++) for (let j = 0; j < 70; j++) {
      const t = i / 58
      c.beginPath(); c.arc(-0.49 + j * 0.0142 + (i % 2) * 0.0071, 0.4 - i * 0.0123, 0.0088 * (1 - t) ** 1.2, 0, 7); c.fill()
    }
  },
  chevron(c, d) {
    ;[[0, d.dark, 0.1], [0.12, d.accent, 0.05], [0.19, d.dark, 0.02]].forEach(([o, col, h]) => {
      const y = -0.17 + (o as number), t = h as number
      poly(c, [[-0.5, y - 0.2], [0, y + 0.1], [0.5, y - 0.2], [0.5, y - 0.2 + t], [0, y + 0.1 + t], [-0.5, y - 0.2 + t]], col as string)
    })
  },
  waves(c, d, side) {
    const o = side === 'front' ? 0 : 2
    for (let i = 0; i < 26; i++) {
      c.strokeStyle = i % 3 ? d.accent : d.dark
      c.lineWidth = 0.004 + (i / 26) * 0.012
      c.beginPath()
      for (let x = -0.5; x <= 0.5; x += 0.01) {
        const y = -0.3 + i * 0.029 + Math.sin(x * 9 + i * 0.22 + o) * 0.035 + Math.sin(x * 21 + i * 0.4) * 0.008
        if (x === -0.5) c.moveTo(x, y); else c.lineTo(x, y)
      }
      c.stroke()
    }
  },
}

/** Colour + graphics layer. */
export function drawArtwork(d: Design, width: number) {
  const [el, ctx] = canvas(width)
  ctx.fillStyle = d.base
  ctx.fillRect(0, 0, width, width / 2)
  both(ctx, (c, side) => patterns[d.pattern](c, d, side))
  return el
}

function fitText(c: Ctx, text: string, x: number, y: number, w: number, h: number, fill: string, outline?: string) {
  // draw at 1000x so the browser uses a sane font size
  c.save()
  c.translate(x + w / 2, y + h / 2)
  c.scale(0.001, 0.001)
  c.font = `${h * 1000 * 1.12}px Anton, Impact, sans-serif`
  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  const m = c.measureText(text)
  const k = Math.min(1, (w * 1000 * 0.94) / m.width)
  c.scale(k, k)
  const base = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
  if (outline) {
    c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = outline; c.strokeText(text, 0, base)
  }
  c.fillStyle = fill
  c.fillText(text, 0, base)
  c.restore()
}

/** Brand mark used as the sample crest. */
function crest(c: Ctx, x: number, y: number, w: number, h: number, d: Design) {
  c.save()
  c.translate(x + w / 2, y + h / 2)
  c.scale(w / 2.3, h / 2.3)
  const shield = (s: number, fill: string) => {
    c.fillStyle = fill; c.beginPath(); c.moveTo(-0.85 * s, -s); c.lineTo(0.85 * s, -s)
    c.lineTo(0.85 * s, 0.25 * s); c.quadraticCurveTo(0.75 * s, 0.8 * s, 0, 1.08 * s)
    c.quadraticCurveTo(-0.75 * s, 0.8 * s, -0.85 * s, 0.25 * s); c.fill()
  }
  shield(1, d.text); shield(0.9, d.dark)
  c.restore()
  fitText(c, 'LP', x + w * 0.24, y + h * 0.24, w * 0.52, h * 0.42, d.text)
}
function badge(c: Ctx, x: number, y: number, w: number, d: Design, tilt: number) {
  c.save()
  c.translate(x + w / 2, y + w / 2)
  c.rotate(tilt)
  const r = w * 0.4
  c.fillStyle = d.text; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill()
  c.fillStyle = d.base; c.beginPath(); c.arc(0, 0, r * 0.88, 0, 7); c.fill()
  c.fillStyle = d.text
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2, q = r * (i % 2 ? 0.26 : 0.62)
    c.lineTo(Math.cos(a) * q, Math.sin(a) * q)
  }
  c.fill()
  c.restore()
}

/** Transparent layer with logos, names, numbers and badges. */
export function drawDecals(d: Design, width: number) {
  const [el, ctx] = canvas(width)
  panel(ctx, 'front', (c) => {
    const box = (k: keyof typeof DECALS) => DECALS[k].slice(1) as unknown as [number, number, number, number]
    crest(c, ...box('logo'), d)
    if (d.sponsor) fitText(c, d.sponsor, ...box('sponsor'), d.text)
    if (d.number) {
      const [x, y, w, h] = box('frontNumber')
      fitText(c, d.number, x, y + h * 0.1, w, h * 0.8, d.text)
    }
    badge(c, ...(box('badgeRight').slice(0, 3) as [number, number, number]), d, 0.6)
    badge(c, ...(box('badgeLeft').slice(0, 3) as [number, number, number]), d, -0.6)
  })
  panel(ctx, 'back', (c) => {
    const box = (k: keyof typeof DECALS) => DECALS[k].slice(1) as unknown as [number, number, number, number]
    if (d.name) fitText(c, d.name, ...box('name'), d.text)
    if (d.number) fitText(c, d.number, ...box('number'), d.text, d.dark)
  })
  return el
}

/** Stitching, hems and sleeve seams, multiplied over everything. */
export function drawSeams(width: number) {
  const [el, ctx] = canvas(width)
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, width, width / 2)
  both(ctx, (c) => {
    const line = (pts: number[][], w: number, alpha: number, dash: number[] = []) => {
      c.strokeStyle = `rgba(0,0,0,${alpha})`; c.lineWidth = w; c.setLineDash(dash)
      c.beginPath()
      pts.forEach((p, i) => (i === 0 ? c.moveTo(p[0], p[1]) : p.length === 4 ? c.quadraticCurveTo(p[0], p[1], p[2], p[3]) : c.lineTo(p[0], p[1])))
      c.stroke()
    }
    for (const s of [-1, 1]) {
      line([[s * 0.226, -0.33], [s * 0.216, -0.18, s * 0.266, -0.088]], 0.0022, 0.5)
      line([[s * 0.221, -0.33], [s * 0.211, -0.18, s * 0.262, -0.082]], 0.0009, 0.3, [0.003, 0.0016])
      for (const o of [0.018, 0.0215]) line([[s * (0.43 - o * 0.82), -0.181 + o * 0.57 - 0.02], [s * (0.33 - o * 0.82), -0.039 + o * 0.57 + 0.02]], 0.0009, 0.38, [0.003, 0.0016])
    }
    for (const o of [0.02, 0.0235]) line([[-0.3, 0.367 - o], [0, 0.391 - o, 0.3, 0.367 - o]], 0.0009, 0.38, [0.003, 0.0016])
  })
  return el
}

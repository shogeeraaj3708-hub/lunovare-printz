/**
 * TEMPORARY PLACEHOLDER GARMENT GENERATOR  ->  public/models/jersey.glb
 *
 * Cuts a flat front + back jersey pattern, sews the seams, then runs a cloth
 * simulation that drapes it over an invisible mannequin. The flat pattern is
 * also the UV layout, so artwork is placed exactly like a real sublimation print.
 *
 * Run with: npm run model
 * To use a professional garment instead, see README.md ("Replacing the jersey").
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Delaunator from 'delaunator'

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/models/jersey.glb')
const H = 0.0088 // mesh spacing, metres
const YC = -0.005 // pattern centre used by the UV layout
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

/* ---------- 1. flat pattern ---------- */
const N = [0.088, 0.365], S = [0.226, 0.318], C1 = [0.43, 0.176], C2 = [0.33, 0.034]
const A = [0.264, 0.085], HEM = [0.268, -0.372]
const bez = (a, c, b) => (t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k])
const sample = (fn, len) => {
  const n = Math.max(2, Math.round(len / H))
  return Array.from({ length: n + 1 }, (_, i) => fn(i / n))
}
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const curve = (a, c, b) => sample(bez(a, c, b), d2(a, c) * 0.5 + d2(c, b) * 0.5 + d2(a, b) * 0.0 + 0.0001)
const mid = (a, b, ox = 0, oy = 0) => [(a[0] + b[0]) / 2 + ox, (a[1] + b[1]) / 2 + oy]

function outline(drop) {
  // clockwise from right neck point, right half then mirrored left half
  const top = curve(N, mid(N, S, 0, 0.004), S).concat(curve(S, [0.262, 0.302], C1).slice(1))
  const cuff = curve(C1, mid(C1, C2), C2)
  const under = curve(C2, [0.272, 0.066], A).concat(curve(A, [0.262, -0.14], HEM).slice(1))
  const hem = sample((t) => [HEM[0] * (1 - 2 * t), HEM[1] - 0.012 * Math.sin(Math.PI * t)], HEM[0] * 2)
  const neck = sample((t) => [-N[0] * Math.cos(Math.PI * t), N[1] - drop * Math.sin(Math.PI * t) ** 0.85], Math.PI * (N[0] + drop) / 2)
  const pts = []
  const add = (list, tag, flip) => {
    const l = flip ? [...list].reverse().map(([x, y]) => [-x, y]) : list
    l.slice(0, -1).forEach((p, i) => pts.push({ p, tag, key: `${tag}${flip ? 'L' : 'R'}${flip ? list.length - 1 - i : i}` }))
  }
  add(top, 'top'); add(cuff, 'cuff'); add(under, 'under'); add(hem, 'hem')
  add(under, 'under', true); add(cuff, 'cuff', true); add(top, 'top', true); add(neck, 'neck')
  // corner points begin a free edge but still belong to a seam
  const seamCorner = (p) => [N, C1, C2, HEM].findIndex((q) => Math.abs(Math.abs(p[0]) - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9)
  for (const o of pts) {
    const c = seamCorner(o.p)
    o.weld = c >= 0 ? `corner${c}${o.p[0] > 0 ? 'R' : 'L'}` : o.tag === 'top' || o.tag === 'under' ? o.key : null
  }
  return pts
}
const inside = (x, y, poly) => {
  let r = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[i].p, [bx, by] = poly[j].p
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) r = !r
  }
  return r
}
const edgeDist = (x, y, poly) => {
  let m = 9
  for (const o of poly) m = Math.min(m, Math.hypot(o.p[0] - x, o.p[1] - y))
  return m
}

/* ---------- 2. panels -> particles + render vertices ---------- */
const P = [] // particles {x,y,z}
const V = [] // render vertices {i: particle, u, v}
const tris = []
const welds = new Map()
const loops = { neck: [], cuffR: [], cuffL: [], hem: [] }

for (const side of [1, -1]) {
  const o = outline(side === 1 ? 0.092 : 0.022)
  const pts = o.map((q) => ({ ...q, d: 0 }))
  for (let r = 0, y = -0.4; y < 0.38; r++, y += H * 0.866)
    for (let x = -0.45 + (r % 2) * H * 0.5; x < 0.45; x += H) {
      if (!inside(x, y, o)) continue
      const d = edgeDist(x, y, o)
      if (d > H * 0.62) pts.push({ p: [x, y], d })
    }
  const base = V.length
  for (const q of pts) {
    let i = q.weld ? welds.get(q.weld) : undefined
    if (i === undefined) {
      i = P.length
      P.push([q.p[0], q.p[1], side * (q.weld ? 0 : 0.004 + 0.012 * Math.min(1, q.d / 0.03) + rnd() * 0.002)])
      if (q.weld) welds.set(q.weld, i)
    }
    q.v = V.length
    V.push({ i, u: side === 1 ? 0.25 + q.p[0] / 1.8 : 0.75 - q.p[0] / 1.8, v: 0.5 - (q.p[1] - YC) / 0.9 })
  }
  const t = Delaunator.from(pts.map((q) => q.p)).triangles
  for (let k = 0; k < t.length; k += 3) {
    const [a, b, c] = [pts[t[k]].p, pts[t[k + 1]].p, pts[t[k + 2]].p]
    if (!inside((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, o)) continue
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(area) < 1e-8) continue
    const f = [base + t[k], base + t[k + 1], base + t[k + 2]]
    tris.push(area * side > 0 ? f : [f[0], f[2], f[1]])
  }
  // ordered free edges
  const n = o.length
  const run = (tag, sgn) => {
    const idx = pts.slice(0, n).map((q, i) => i).filter((i) => o[i].tag === tag && (!sgn || Math.sign(o[i].p[0]) === sgn || o[i].weld))
    const start = idx.find((i) => o[(i - 1 + n) % n].tag !== tag && (!sgn || Math.sign(o[i].p[0]) === sgn))
    const out = []
    for (let i = start; ; i = (i + 1) % n) { out.push(pts[i].v); if (o[i].tag !== tag) break }
    return out
  }
  for (const [name, tag, sgn] of [['neck', 'neck', 0], ['cuffR', 'cuff', 1], ['cuffL', 'cuff', -1], ['hem', 'hem', 0]]) loops[name].push(run(tag, sgn))
}
console.log(`particles ${P.length}, vertices ${V.length}, triangles ${tris.length}`)

/* ---------- 3. constraints ---------- */
const np = P.length
const X = new Float64Array(np * 3), Q = new Float64Array(np * 3)
P.forEach((p, i) => X.set(p, i * 3))
const flat = V.map((v) => [v.u < 0.5 ? (v.u - 0.25) * 1.8 : (0.75 - v.u) * 1.8, (0.5 - v.v) * 0.9 + YC])
const edges = new Map()
for (const t of tris)
  for (let k = 0; k < 3; k++) {
    const a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3]
    const ia = V[a].i, ib = V[b].i
    const key = ia < ib ? ia * np + ib : ib * np + ia
    const e = edges.get(key)
    if (e) e.opp.push(c)
    else edges.set(key, { ia, ib, a, b, l: d2(flat[a], flat[b]), opp: [c] })
  }
const con = []
for (const e of edges.values()) {
  con.push([e.ia, e.ib, e.l, 0])
  if (e.opp.length === 2) {
    const [c, d] = e.opp
    // unfold across the shared edge to get the rest length of the bend spring
    const len = (q) => {
      const A2 = flat[e.a], B2 = flat[e.b], ux = (B2[0] - A2[0]) / e.l, uy = (B2[1] - A2[1]) / e.l
      const wx = flat[q][0] - A2[0], wy = flat[q][1] - A2[1]
      return [wx * ux + wy * uy, Math.abs(wx * uy - wy * ux)]
    }
    const [s1, h1] = len(c), [s2, h2] = len(d)
    if (V[c].i !== V[d].i) con.push([V[c].i, V[d].i, Math.hypot(s1 - s2, h1 + h2), 1])
  }
}
for (let i = con.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [con[i], con[j]] = [con[j], con[i]] }
const nc = con.length
const cA = new Int32Array(nc), cB = new Int32Array(nc), cL = new Float64Array(nc), cK = new Float64Array(nc)
con.forEach(([a, b, l, bend], i) => { cA[i] = a; cB[i] = b; cL[i] = l; cK[i] = bend ? 0.05 : 0.5 })

/* ---------- 4. mannequin ---------- */
const SL = [[-0.5, 0.17, 0.112], [-0.3, 0.165, 0.11], [-0.12, 0.162, 0.108], [0.05, 0.182, 0.124], [0.17, 0.184, 0.12], [0.26, 0.158, 0.092], [0.32, 0.108, 0.07], [0.37, 0.062, 0.06], [0.6, 0.056, 0.056]]
const smooth = (t) => t * t * (3 - 2 * t)
let armX = 0.79, armY = 0.613 // arm direction, lowered during the drape so folds form
function body(x, y, z, g) {
  z /= g
  let k = 0
  while (k < SL.length - 2 && y > SL[k + 1][0]) k++
  const t = smooth(Math.min(1, Math.max(0, (y - SL[k][0]) / (SL[k + 1][0] - SL[k][0]))))
  const a = SL[k][1] + (SL[k + 1][1] - SL[k][1]) * t, b = SL[k][2] + (SL[k + 1][2] - SL[k][2]) * t
  const torso = (Math.sqrt((x * x) / (a * a) + (z * z) / (b * b)) - 1) * Math.min(a, b)
  const ax = Math.abs(x) - 0.16, ay = y - 0.268
  const s = Math.min(0.36, Math.max(0, ax * armX - ay * armY))
  const arm = Math.sqrt((ax - s * armX) ** 2 + (ay + s * armY) ** 2 + z * z) - (0.056 - s * 0.03)
  const h = Math.max(0, 0.05 - Math.abs(torso - arm)) / 0.05
  return Math.min(torso, arm) - h * h * 0.0125
}

/* ---------- 5. simulate ---------- */
const SUB = 8, GROW = 70, FRAMES = 250, dt = 1 / 60 / SUB
const prev = new Float64Array(X), home = new Float64Array(X)
// shoulder seams are held on the mannequin until its body has filled the garment
const held = [...welds].filter(([k]) => /^top|^corner[01]/.test(k)).map(([, i]) => i)
console.time('drape')
for (let f = 0; f < FRAMES; f++) {
  const g = 0.08 + 0.92 * smooth(Math.min(1, f / GROW))
  const angle = 0.66 + 0.3 * smooth(Math.min(1, Math.max(0, (f - GROW - 10) / 70)))
  armX = Math.cos(angle); armY = Math.sin(angle)
  const damp = f > FRAMES - 60 ? 0.985 : 0.996
  for (let s = 0; s < SUB; s++) {
    for (let i = 0; i < np * 3; i++) {
      const v = Math.max(-0.004, Math.min(0.004, (X[i] - prev[i]) * damp))
      prev[i] = X[i]
      X[i] += v + (i % 3 === 1 ? -5 * dt * dt * Math.min(1, f / GROW) : 0)
    }
    for (let c = 0; c < nc; c++) {
      const a = cA[c] * 3, b = cB[c] * 3
      const dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2]
      const l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12
      const w = ((l - cL[c]) / l) * cK[c]
      X[a] += dx * w; X[a + 1] += dy * w; X[a + 2] += dz * w
      X[b] -= dx * w; X[b + 1] -= dy * w; X[b + 2] -= dz * w
    }
    for (const i of held) if (f < GROW + 10 || Math.abs(home[i * 3]) < 0.16) for (let k = 0; k < 3; k++) X[i * 3 + k] = prev[i * 3 + k] = home[i * 3 + k]
    for (let i = 0; i < np; i++) {
      const j = i * 3, x = X[j], y = X[j + 1], z = X[j + 2]
      const d = body(x, y, z, g)
      if (d > 0.02) continue
      const e = 1e-4
      let gx = body(x + e, y, z, g) - d, gy = body(x, y + e, z, g) - d, gz = body(x, y, z + e, g) - d
      const m = Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-12
      const pen = 0.004 - (d * e) / m
      if (pen <= 0) continue
      gx /= m; gy /= m; gz /= m
      const push = Math.min(pen, 0.006)
      X[j] += gx * push; X[j + 1] += gy * push; X[j + 2] += gz * push
      for (let k = 0; k < 3; k++) prev[j + k] += (X[j + k] - prev[j + k]) * 0.35 // friction
    }
  }
}
console.timeEnd('drape')
let top = -9
for (let i = 0; i < np; i++) top = Math.max(top, X[i * 3 + 1])
if (top < 0.3) throw new Error(`garment fell off the mannequin (top y = ${top.toFixed(2)})`)
let stretch = 0
for (let c = 0; c < nc; c++) if (cK[c] > 0.1) stretch = Math.max(stretch, Math.hypot(...[0, 1, 2].map((k) => X[cA[c] * 3 + k] - X[cB[c] * 3 + k])) / cL[c])
console.log('max edge strain', stretch.toFixed(2), 'finite', X.every(Number.isFinite))

/* ---------- 6. finishing: smoothing, normals, occlusion ---------- */
const nb = Array.from({ length: np }, () => [])
for (const e of edges.values()) { nb[e.ia].push(e.ib); nb[e.ib].push(e.ia) }
const relax = (src, w) => {
  const o = new Float64Array(src)
  for (let i = 0; i < np; i++) for (let k = 0; k < 3; k++) {
    let m = 0
    for (const j of nb[i]) m += src[j * 3 + k]
    o[i * 3 + k] += w * (m / nb[i].length - src[i * 3 + k])
  }
  return o
}
let pos = new Float64Array(X)
{ // centre the garment vertically on the origin
  let lo = 9, hi = -9
  for (let i = 1; i < np * 3; i += 3) { lo = Math.min(lo, pos[i]); hi = Math.max(hi, pos[i]) }
  console.log('height', (hi - lo).toFixed(3))
  for (let i = 1; i < np * 3; i += 3) pos[i] -= (lo + hi) / 2
}
for (let i = 0; i < 6; i++) { pos = relax(pos, 0.5); pos = relax(pos, -0.52) }
// clean, even hems and neckline
for (const run of [...loops.hem, ...loops.cuffR, ...loops.cuffL, [...loops.neck[0].slice(0, -1), ...[...loops.neck[1]].reverse().slice(0, -1)]]) {
  const ids = run.map((v) => V[v].i), n = ids.length, closed = run.length > loops.neck[0].length + 5 && run[0] === loops.neck[0][0]
  for (let r = 0; r < 60; r++) {
    const w = r % 2 ? -0.51 : 0.5, src = ids.map((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])
    for (let k = closed ? 0 : 1; k < (closed ? n : n - 1); k++) for (let q = 0; q < 3; q++)
      pos[ids[k] * 3 + q] += w * ((src[(k + 1) % n][q] + src[(k - 1 + n) % n][q]) / 2 - src[k][q])
  }
}
const nor = new Float64Array(np * 3)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
const mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]
const at = (arr, i) => [arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]]
for (const t of tris) {
  const [a, b, c] = t.map((v) => V[v].i)
  const n = cross(sub(at(pos, b), at(pos, a)), sub(at(pos, c), at(pos, a)))
  for (const i of [a, b, c]) for (let k = 0; k < 3; k++) nor[i * 3 + k] += n[k]
}
for (let i = 0; i < np; i++) nor.set(unit(at(nor, i)), i * 3)
let blur = pos
for (let i = 0; i < 30; i++) blur = relax(blur, 0.6)
const ao = Array.from({ length: np }, (_, i) => {
  const cav = dot(sub(at(blur, i), at(pos, i)), at(nor, i))
  return Math.max(0.45, Math.min(1, 1 - Math.max(0, cav) * 75))
})

/* ---------- 7. meshes ---------- */
const mesh = () => ({ p: [], n: [], t: [], c: [], i: [] })
const push = (m, p, n, uv, c) => (m.p.push(p), m.n.push(n), m.t.push(uv), m.c.push(c), m.p.length - 1)
const face = (m, a, b, c) => {
  const g = cross(sub(m.p[b], m.p[a]), sub(m.p[c], m.p[a]))
  const n = mad(mad(m.n[a], m.n[b], 1), m.n[c], 1)
  m.i.push(...(dot(g, n) >= 0 ? [a, b, c] : [a, c, b]))
}
const bodyMesh = mesh()
for (const v of V) push(bodyMesh, at(pos, v.i), at(nor, v.i), [v.u, v.v], ao[v.i])
for (const t of tris) bodyMesh.i.push(...t)

const frame = (loop) => {
  const n = loop.length, ps = loop.map((i) => at(pos, i))
  const c = ps.reduce((a, p) => mad(a, p, 1 / n), [0, 0, 0])
  let ds = loop.map((i, k) => {
    const t = unit(sub(ps[(k + 1) % n], ps[(k - 1 + n) % n]))
    const inner = nb[i].reduce((a, j) => mad(a, at(pos, j), 1 / nb[i].length), [0, 0, 0])
    const d = unit(cross(t, at(nor, i)))
    return dot(d, sub(inner, ps[k])) > 0 ? d.map((v) => -v) : d
  })
  for (let r = 0; r < 6; r++) ds = ds.map((d, k) => unit(mad(mad(d, ds[(k + 1) % n], 0.5), ds[(k - 1 + n) % n], 0.5)))
  let ns = loop.map((i) => at(nor, i))
  for (let r = 0; r < 6; r++) ns = ns.map((d, k) => unit(mad(mad(d, ns[(k + 1) % n], 0.5), ns[(k - 1 + n) % n], 0.5)))
  return { ps, ds, ns, c }
}
// folded hems give cuffs and hemline visible thickness
for (const name of ['cuffR', 'cuffL', 'hem']) for (const run of loops[name]) {
  const f = frame(run.map((v) => V[v].i))
  const rows = run.map((v, k) => {
    const uv = [V[v].u, V[v].v], n = at(nor, V[v].i), d = f.ds[Math.min(run.length - 2, Math.max(1, k))]
    const p0 = f.ps[k], p1 = mad(p0, n, -0.003), p2 = mad(p1, d, -0.005), back = n.map((q) => -q)
    return [push(bodyMesh, p0, d, uv, 0.9), push(bodyMesh, p1, d, uv, 0.7), push(bodyMesh, p1, back, uv, 0.6), push(bodyMesh, p2, back, uv, 0.5)]
  })
  for (let k = 0; k < rows.length - 1; k++) for (const [a, b] of [[0, 1], [2, 3]]) {
    face(bodyMesh, rows[k][a], rows[k + 1][a], rows[k + 1][b]); face(bodyMesh, rows[k][a], rows[k + 1][b], rows[k][b])
  }
}
// ribbed collar
const collar = mesh()
{
  const loop = [...loops.neck[0].slice(0, -1), ...[...loops.neck[1]].reverse().slice(0, -1)].map((v) => V[v].i)
  const f = frame(loop)
  const prof = [[-0.004, 0.0004], [-0.0035, 0.0022], [0, 0.0028], [0.007, 0.0032], [0.014, 0.003], [0.018, 0.0016], [0.0185, -0.0002], [0.016, -0.0018], [0.007, -0.0022], [-0.004, -0.002]]
  let arc = 0
  const n = loop.length, rows = []
  for (let k = 0; k <= n; k++) {
    const q = k % n
    if (k) arc += Math.hypot(...sub(f.ps[q], f.ps[k - 1]))
    const lift = unit(mad(f.ds[q], [0, 1, 0], 0.25))
    rows.push(prof.map(([s, o], j) => {
      const a = prof[Math.max(0, j - 1)], b = prof[Math.min(prof.length - 1, j + 1)]
      const nn = unit(mad(f.ns[q].map((v) => v * (b[0] - a[0])), lift, -(b[1] - a[1])))
      return push(collar, mad(mad(f.ps[q], lift, s), f.ns[q], o), nn, [arc / 0.02, j / (prof.length - 1)], j < 8 ? 1 : 0.6)
    }))
  }
  for (let k = 0; k < n; k++) for (let j = 0; j < prof.length - 1; j++) {
    face(collar, rows[k][j], rows[k + 1][j], rows[k + 1][j + 1]); face(collar, rows[k][j], rows[k + 1][j + 1], rows[k][j + 1])
  }
}

/* ---------- 8. write GLB (quantised, no decoder needed) ---------- */
const chunks = [], views = [], accessors = []
let off = 0
const addView = (buf, target, stride) => {
  const pad = (4 - (buf.length % 4)) % 4
  chunks.push(buf, Buffer.alloc(pad))
  views.push({ buffer: 0, byteOffset: off, byteLength: buf.length, target, ...(stride && { byteStride: stride }) })
  off += buf.length + pad
  return views.length - 1
}
const toPrim = (m) => {
  const n = m.p.length, s16 = (v) => Math.max(-32767, Math.min(32767, Math.round(v * 32767)))
  const bp = Buffer.alloc(n * 8), bn = Buffer.alloc(n * 4), bc = Buffer.alloc(n * 4), bt = Buffer.alloc(n * 8)
  const min = [9, 9, 9], max = [-9, -9, -9]
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      const v = s16(m.p[i][k]); bp.writeInt16LE(v, i * 8 + k * 2)
      min[k] = Math.min(min[k], v); max[k] = Math.max(max[k], v)
      bn.writeInt8(Math.round(m.n[i][k] * 127), i * 4 + k)
      bc.writeUInt8(Math.round(m.c[i] * 255), i * 4 + k)
    }
    bc.writeUInt8(255, i * 4 + 3)
    bt.writeFloatLE(m.t[i][0], i * 8); bt.writeFloatLE(m.t[i][1], i * 8 + 4)
  }
  const bi = Buffer.alloc(m.i.length * 2)
  if (n > 65535) throw new Error('too many vertices for 16-bit indices')
  m.i.forEach((v, i) => bi.writeUInt16LE(v, i * 2))
  const acc = (bufferView, componentType, count, type, extra) => accessors.push({ bufferView, componentType, count, type, ...extra }) - 1
  return {
    attributes: {
      POSITION: acc(addView(bp, 34962, 8), 5122, n, 'VEC3', { normalized: true, min, max }),
      NORMAL: acc(addView(bn, 34962, 4), 5120, n, 'VEC3', { normalized: true }),
      COLOR_0: acc(addView(bc, 34962, 4), 5121, n, 'VEC4', { normalized: true }),
      TEXCOORD_0: acc(addView(bt, 34962, 8), 5126, n, 'VEC2'),
    },
    indices: acc(addView(bi, 34963), 5123, m.i.length, 'SCALAR'),
    material: 0,
  }
}
const prims = [['Jersey', toPrim(bodyMesh)], ['Collar', toPrim(collar)]]
const json = {
  asset: { version: '2.0', generator: 'Lunovare placeholder garment generator', extras: { status: 'TEMPORARY PLACEHOLDER MODEL' } },
  extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'],
  scene: 0, scenes: [{ nodes: [0, 1] }],
  nodes: prims.map(([name], i) => ({ name, mesh: i })),
  meshes: prims.map(([name, p]) => ({ name, primitives: [p] })),
  materials: [{ name: 'Fabric', doubleSided: true, pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 0.8 } }],
  accessors, bufferViews: views, buffers: [{ byteLength: off }],
}
let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)])
const head = Buffer.alloc(20), bh = Buffer.alloc(8)
head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + off, 8)
head.writeUInt32LE(js.length, 12); head.writeUInt32LE(0x4e4f534a, 16)
bh.writeUInt32LE(off, 0); bh.writeUInt32LE(0x004e4942, 4)
mkdirSync(dirname(OUT), { recursive: true })
const glb = Buffer.concat([head, js, bh, ...chunks])
writeFileSync(OUT, glb)
console.log(`wrote ${OUT} ${(glb.length / 1024).toFixed(0)} KB`)

/** True when the browser can run the 3D scene on real graphics hardware. */
export function canRender3D() {
  if (new URLSearchParams(location.search).has('no3d')) return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return false
    const ok = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return ok
  } catch {
    return false
  }
}

/** Phones and modest machines get smaller textures, lower resolution and no shadows. */
export const isLowPower = () => {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  return matchMedia('(max-width: 900px), (pointer: coarse)').matches || memory <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4
}

// Unlock the browser audio device inside the initiating tap, before lazy-loading the film.
let pending: AudioContext | undefined
export function premiere() {
  try {
    pending = new AudioContext()
    void pending.resume().catch(() => {})
  } catch {}
}
export function takeDevice() {
  const context = pending
  pending = undefined
  return context
}

import { score } from './score'
const tracks = score()
self.postMessage(tracks, { transfer: tracks.map((t) => t.buffer) })

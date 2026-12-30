import type { SoundName } from '@chesslab/shared/sounds'
import { getSettings } from '../settings'

let context: AudioContext | null = null
const buffers = new Map<SoundName, AudioBuffer>()

/** Plays one of the app's sounds. The recordings are only loaded when they are first needed. */
export async function playSound(pick: SoundName | ((moveSound: (san: string) => SoundName) => SoundName), delay = 0): Promise<void> {
  if (getSettings().sound === 'off') return
  const { moveSound, synthesize } = await import('@chesslab/shared/sounds')
  context ??= new AudioContext()
  if (context.state === 'suspended') await context.resume()
  const name = typeof pick === 'function' ? pick(moveSound) : pick
  let buffer = buffers.get(name)
  if (!buffer) {
    const samples = synthesize(name, context.sampleRate)
    buffer = context.createBuffer(1, samples.length, context.sampleRate)
    buffer.copyToChannel(samples as Float32Array<ArrayBuffer>, 0)
    buffers.set(name, buffer)
  }
  const source = new AudioBufferSourceNode(context, { buffer })
  source.connect(new GainNode(context, { gain: 0.5 })).connect(context.destination)
  source.start(context.currentTime + delay)
}

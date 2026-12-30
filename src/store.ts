import { useSyncExternalStore } from 'react'

/** The fields of something that was saved, or none when it is not an object. */
export const fieldsOf = (saved: unknown): Record<string, unknown> => (saved && typeof saved === 'object' && !Array.isArray(saved) ? { ...saved } : {})

/**
 * A value kept in this browser and shared by every component that uses it. Nothing is sent anywhere.
 * `check` gets what was saved, which may be damaged or from another version, and returns the part that can be used.
 */
export function createStore<T>(name: string, initial: T, check: (saved: unknown) => T) {
  const key = `chesslab.${name}`
  const listeners = new Set<() => void>()
  let value: T | undefined
  const read = (): T => {
    try {
      const saved = localStorage.getItem(key)
      return saved === null ? initial : check(JSON.parse(saved))
    } catch { return initial }
  }
  const get = () => (value ??= read())
  const tell = () => listeners.forEach((l) => l())
  const set = (change: (now: T) => T) => {
    value = change(get())
    // Without storage the value lasts until the page is closed.
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Storage is full or turned off. */ }
    tell()
  }
  const onStorage = (e: StorageEvent) => { if (e.key === key) { value = undefined; tell() } }
  const subscribe = (listener: () => void) => {
    if (!listeners.size) addEventListener('storage', onStorage)
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
      if (!listeners.size) removeEventListener('storage', onStorage)
    }
  }
  return { get, set, use: () => useSyncExternalStore(subscribe, get, () => initial) }
}

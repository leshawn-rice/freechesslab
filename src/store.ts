import { useSyncExternalStore } from 'react'

/** A value kept in this browser and shared by every component that uses it. Nothing is sent anywhere. */
export function createStore<T>(name: string, initial: T) {
  const key = `chesslab.${name}`
  const listeners = new Set<() => void>()
  let value: T | undefined
  const read = (): T => {
    try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T | null) ?? initial } catch { return initial }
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

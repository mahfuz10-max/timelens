'use client'
import { useSyncExternalStore } from 'react'

// Next.js preserves its routing state for native pushState calls. Keep meaningful
// view selections in the URL so a browser traversal and a shared link agree.
const change = 'timelens:view'
const read = () => window.location.search
function subscribe(update: () => void) {
  window.addEventListener('popstate', update)
  window.addEventListener(change, update)
  return () => {
    window.removeEventListener('popstate', update)
    window.removeEventListener(change, update)
  }
}
export function useSteps(initial = '') {
  return new URLSearchParams(useSyncExternalStore(subscribe, read, () => initial))
}
type Changes = Record<string, string | number | null>
export function step(changes: Changes, replace = false) {
  const url = new URL(location.href)
  const previous = url.searchParams.toString()
  for (const [key, value] of Object.entries(changes)) {
    if (value === null || value === '') url.searchParams.delete(key)
    else url.searchParams.set(key, String(value))
  }
  if (previous === url.searchParams.toString()) return
  if (replace) window.history.replaceState({ timeLens: history.state?.timeLens }, '', url)
  else window.history.pushState(null, '', url)
  window.dispatchEvent(new Event(change))
}

// A continuous edit is a single step, even when several characters are typed.
export function editStep(input: HTMLInputElement, changes: Changes) {
  step(changes, input.dataset.edited === location.href)
  input.dataset.edited = location.href
}
export function endEdit(input: HTMLInputElement) {
  delete input.dataset.edited
}

const subscribeOnce = () => () => {}
export function useInteractive() {
  return useSyncExternalStore(
    subscribeOnce,
    () => true,
    () => false,
  )
}

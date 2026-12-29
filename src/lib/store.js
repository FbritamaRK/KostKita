import { useEffect, useState, useSyncExternalStore } from 'react'
import { seedListings } from '../data/seed.js'

// Prototype data layer: everything lives in this browser's localStorage.
// Calls are async with a short delay so loading states behave like a real API.
const KEYS = {
  listings: 'kk_listings_v1',
  bookings: 'kk_bookings_v1',
  reviews: 'kk_reviews_v1',
}

const listeners = new Set()
let version = 0

function emit() {
  version++
  listeners.forEach((l) => l())
}

export function subscribe(l) {
  listeners.add(l)
  return () => listeners.delete(l)
}

const getVersion = () => version

if (typeof window !== 'undefined') {
  window.addEventListener('storage', emit)
}

function read(key, fallback) {
  const raw = localStorage.getItem(key)
  if (raw == null) return fallback
  const value = JSON.parse(raw)
  if (!Array.isArray(value)) throw new Error('Data tersimpan rusak')
  return value
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
  emit()
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const uid = () => Math.random().toString(36).slice(2, 10)

/* Listings */
const readListings = () => read(KEYS.listings, seedListings)

export async function fetchListings() {
  await wait(250)
  return readListings()
}

export async function fetchListing(id) {
  await wait(200)
  return readListings().find((l) => l.id === id) ?? null
}

export function saveListing(listing) {
  const all = readListings()
  if (listing.id) {
    write(KEYS.listings, all.map((l) => (l.id === listing.id ? listing : l)))
    return listing.id
  }
  const slug = listing.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  const id = `${slug || 'kost'}-${uid().slice(0, 4)}`
  write(KEYS.listings, [{ ...listing, id, createdAt: new Date().toISOString().slice(0, 10) }, ...all])
  return id
}

export function deleteListing(id) {
  write(KEYS.listings, readListings().filter((l) => l.id !== id))
}

function adjustRooms(listingId, delta) {
  const all = readListings()
  write(
    KEYS.listings,
    all.map((l) =>
      l.id === listingId
        ? { ...l, availableRooms: Math.min(l.totalRooms, Math.max(0, l.availableRooms + delta)) }
        : l,
    ),
  )
}

/* Bookings */
const readBookings = () => read(KEYS.bookings, [])

export async function fetchBookings() {
  await wait(250)
  return readBookings()
}

export function createBooking(data) {
  const booking = { ...data, id: uid(), status: 'menunggu', createdAt: new Date().toISOString() }
  write(KEYS.bookings, [booking, ...readBookings()])
  return booking
}

export function setBookingStatus(id, status) {
  const all = readBookings()
  const booking = all.find((b) => b.id === id)
  if (!booking) return
  if (status === 'diterima' && booking.status !== 'diterima') adjustRooms(booking.listingId, -1)
  if (status === 'selesai' && booking.status === 'diterima') adjustRooms(booking.listingId, +1)
  write(KEYS.bookings, all.map((b) => (b.id === id ? { ...b, status, updatedAt: new Date().toISOString() } : b)))
}

/* Reviews */
const readReviews = () => read(KEYS.reviews, [])

export async function fetchReviews(listingId) {
  await wait(200)
  return readReviews().filter((r) => !listingId || r.listingId === listingId)
}

export function createReview(data) {
  write(KEYS.reviews, [{ ...data, id: uid(), createdAt: new Date().toISOString() }, ...readReviews()])
}

export function resetDemoData() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k))
  emit()
}

/**
 * Loads data and re-runs whenever the store changes. Keeps the previous data
 * visible during background refreshes so the page does not flash.
 */
export function useData(loader, deps = []) {
  const v = useSyncExternalStore(subscribe, getVersion)
  const [nonce, setNonce] = useState(0)
  const [state, setState] = useState({ status: 'loading', data: undefined, error: null })

  useEffect(() => {
    let alive = true
    loader().then(
      (data) => alive && setState({ status: 'success', data, error: null }),
      (error) => alive && setState({ status: 'error', data: undefined, error }),
    )
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, nonce, ...deps])

  return {
    ...state,
    reload: () => {
      setState({ status: 'loading', data: undefined, error: null })
      setNonce((n) => n + 1)
    },
  }
}

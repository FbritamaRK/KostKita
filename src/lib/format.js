export const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID')

const pad = (n) => String(n).padStart(2, '0')

export function toISODate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function todayISO() {
  return toISODate(new Date())
}

function parse(iso) {
  return iso.length === 10 ? new Date(iso + 'T00:00:00') : new Date(iso)
}

export function tanggal(iso) {
  return parse(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function addMonths(iso, months) {
  const d = parse(iso)
  d.setMonth(d.getMonth() + Number(months))
  return toISODate(d)
}

/** Unsplash URLs are stored without size params so each surface can request the width it needs. */
export function img(src, w) {
  if (src.includes('images.unsplash.com')) return `${src}?auto=format&fit=crop&w=${w}&q=70`
  return src
}

export function waLink(phone) {
  return 'https://wa.me/' + phone.replace(/\D/g, '').replace(/^0/, '62')
}

export const PHONE_RE = /^(\+62|62|0)8\d{7,11}$/

export const STATUS_LABEL = {
  menunggu: 'Menunggu pemilik',
  diterima: 'Diterima',
  ditolak: 'Ditolak',
  dibatalkan: 'Dibatalkan',
  selesai: 'Selesai',
}

export function averageRating(reviews) {
  if (!reviews.length) return null
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
  return avg.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

export function usePageTitle(title) {
  if (typeof document !== 'undefined') document.title = title ? `${title} · KostKita` : 'KostKita'
}

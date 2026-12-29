import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ErrorState } from '../components/States.jsx'
import { PHOTOS, ROOM_TYPES } from '../data/seed.js'
import { img, rupiah, usePageTitle } from '../lib/format.js'
import { useMotion } from '../lib/motion.js'
import { fetchListings, useData } from '../lib/store.js'
import './kost.css'

gsap.registerPlugin(ScrollTrigger)

const PER_PAGE = 12
const SORTS = {
  baru: ['Terbaru', (a, b) => b.createdAt.localeCompare(a.createdAt)],
  murah: ['Harga termurah', (a, b) => a.price - b.price],
  mahal: ['Harga termahal', (a, b) => b.price - a.price],
}

function Kost({ l, onOpen, featured }) {
  return (
    <li className={featured ? 'k-card big' : 'k-card'}>
      {l.photos[0] && <img src={img(l.photos[0].src, featured ? 1200 : 800)} alt="" loading="lazy" />}
      <span className="k-type">{l.type}</span>
      <div className="k-card-info">
        <h2>{l.name}</h2>
        <p>{l.area}, {l.city}</p>
        <ul>{l.facilities?.slice(0, featured ? 5 : 3).map((f) => <li key={f}>{f}</li>)}</ul>
        <p className="k-price"><strong>{rupiah(l.price)}</strong> /bulan</p>
      </div>
      <button type="button" className="k-open" onClick={onOpen} aria-label={`Lihat detail ${l.name}, ${rupiah(l.price)} per bulan`}>
        <span aria-hidden="true">↗</span>
      </button>
    </li>
  )
}

function Detail({ l, onClose }) {
  const ref = useRef(null)
  const [active, setActive] = useState(0)
  const digits = (l.ownerPhone || '').replace(/\D/g, '')
  const wa = digits.replace(/^0/, '62')
  const photo = l.photos[active]

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
    const mm = gsap.matchMedia(ref)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(ref.current, { y: 80, opacity: 0, duration: 0.6, ease: 'power4.out' })
      gsap.from('.k-anim', { y: 40, opacity: 0, duration: 0.7, stagger: 0.09, delay: 0.2, ease: 'power3.out' })
    })
    return () => mm.revert()
  }, [])

  return (
    <dialog ref={ref} className="k-modal" aria-labelledby="detail-title" onClose={onClose}>
      <button type="button" className="k-close" aria-label="Tutup detail" onClick={() => ref.current.close()}>✕</button>
      <div className="k-gallery">
        {photo && <img key={photo.src} className="k-main" src={img(photo.src, 1400)} alt={photo.alt || ''} />}
        {l.photos.length > 1 && (
          <div className="k-thumbs" role="group" aria-label="Pilih foto">
            {l.photos.map((p, i) => (
              <button key={p.src} type="button" aria-pressed={i === active} aria-label={`Foto ${i + 1}`} onClick={() => setActive(i)}>
                <img src={img(p.src, 200)} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="k-panel">
        <div className="k-anim">
          <span className="k-badge">Kost {l.type}</span>
          <h2 id="detail-title">{l.name}</h2>
          <p className="k-muted">{l.address}, {l.area}, {l.city}</p>
        </div>
        <div className="k-anim k-priceblock">
          <p><strong>{rupiah(l.price)}</strong> per bulan</p>
          <p>{l.availableRooms} dari {l.totalRooms} kamar masih kosong</p>
          <progress value={l.availableRooms} max={l.totalRooms} aria-label="Kamar kosong" />
        </div>
        <section className="k-anim">
          <h3>Tentang kost ini</h3>
          <p>{l.description}</p>
        </section>
        {l.facilities?.length > 0 && (
          <section className="k-anim">
            <h3>Fasilitas</h3>
            <ul className="k-facs">{l.facilities.map((f) => <li key={f}>{f}</li>)}</ul>
          </section>
        )}
        {l.rules && (
          <section className="k-anim k-rules">
            <h3>Aturan kost</h3>
            <p>{l.rules}</p>
          </section>
        )}
        <div className="k-contact">
          {digits ? (
            <>
              <a className="k-wa" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">Chat WhatsApp</a>
              <a href={`tel:+${wa}`}>Telepon {l.ownerPhone}</a>
            </>
          ) : (
            <p>Nomor pemilik belum diisi.</p>
          )}
        </div>
      </div>
    </dialog>
  )
}

export default function KostList() {
  usePageTitle('Daftar kost')
  useMotion()
  const listings = useData(fetchListings)
  const [params, setParams] = useSearchParams()
  const get = (k) => params.get(k) ?? ''
  const [q, kota, tipe, urut] = [get('q'), get('kota'), get('tipe'), get('urut') || 'baru']
  const shown = Number(get('tampil')) || PER_PAGE

  const change = (key, value) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        if (!['id', 'tampil'].includes(key)) next.delete('tampil')
        return next
      },
      { replace: key !== 'id' },
    )

  const all = (listings.data ?? []).filter((l) => l.availableRooms > 0)
  const cities = [...new Set(all.map((l) => l.city))].sort()
  const found = all
    .filter(
      (l) =>
        (!kota || l.city === kota) &&
        (!tipe || l.type === tipe) &&
        `${l.name} ${l.area} ${l.city}`.toLowerCase().includes(q.toLowerCase()),
    )
    .sort((SORTS[urut] ?? SORTS.baru)[1])
  const selected = listings.data?.find((l) => l.id === get('id'))
  const grid = useRef(null)
  const ids = found.slice(0, shown).map((l) => l.id).join()

  // Kartu masuk bergantian saat terlihat di layar
  useEffect(() => {
    const mm = gsap.matchMedia(grid)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('.k-card')
      if (!cards.length) return
      gsap.set(cards, { y: 90, opacity: 0, rotate: 2 })
      ScrollTrigger.batch(cards, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, rotate: 0, duration: 0.9, stagger: 0.12, ease: 'power4.out', overwrite: true }),
      })
    })
    return () => mm.revert()
  }, [ids])

  return (
    <section className="kk-list" aria-labelledby="list-title">
      <div className="kk-banner">
        <img src={img(PHOTOS.livingBright.src, 1600)} alt="" />
        <div>
          <h1 id="list-title">Kost yang tersedia</h1>
          <p>Bandingkan harga, buka detailnya, lalu hubungi pemilik langsung.</p>
        </div>
      </div>
      <div className="kk-filters" role="search">
        <label>
          Cari nama atau daerah
          <input type="search" value={q} onChange={(e) => change('q', e.target.value)} />
        </label>
        <label>
          Kota
          <select value={kota} onChange={(e) => change('kota', e.target.value)}>
            <option value="">Semua kota</option>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <fieldset className="k-chips">
          <legend>Tipe</legend>
          {['', ...ROOM_TYPES].map((t) => (
            <button key={t} type="button" aria-pressed={tipe === t} onClick={() => change('tipe', t)}>{t || 'Semua'}</button>
          ))}
        </fieldset>
        <label>
          Urutkan
          <select value={urut} onChange={(e) => change('urut', e.target.value)}>
            {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
      </div>

      {listings.status === 'loading' && <p role="status">Memuat daftar kost…</p>}
      {listings.status === 'error' && <ErrorState what="Daftar kost" onRetry={listings.reload} />}
      {listings.status === 'success' && (
        <p role="status" className="kk-place">
          {found.length
            ? `Menampilkan ${Math.min(shown, found.length)} dari ${found.length} kost`
            : 'Tidak ada kost yang cocok. Ubah kata pencarian atau filter.'}
        </p>
      )}
      <ul className="k-grid" ref={grid}>
        {found.slice(0, shown).map((l, n) => (
          <Kost key={l.id} l={l} featured={n === 0 && found.length > 2} onOpen={() => change('id', l.id)} />
        ))}
      </ul>
      {found.length > shown && (
        <button type="button" className="kk-btn kk-more" onClick={() => change('tampil', String(shown + PER_PAGE))}>
          Muat lebih banyak
        </button>
      )}
      {selected && <Detail key={selected.id} l={selected} onClose={() => change('id', '')} />}
    </section>
  )
}

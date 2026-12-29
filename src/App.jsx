import { useEffect, useState } from 'react'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useInRouterContext, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import KostList from './pages/KostList.jsx'
import ListingForm from './pages/owner/ListingForm.jsx'
import ManageListings from './pages/owner/ManageListings.jsx'
import OwnerLayout from './pages/owner/OwnerLayout.jsx'

// Halaman admin hanya ada saat dijalankan di komputer sendiri (npm run dev)
const ADMIN = import.meta.env.DEV

function Header() {
  const [hidden, setHidden] = useState(false)

  // Sembunyi saat digulir ke bawah, muncul lagi saat digulir ke atas
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      setHidden(y > last && y > 160)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={hidden ? 'kk-nav hide' : 'kk-nav'}>
      <Link to="/" className="kk-nav-logo" aria-label="KostKita, ke beranda">
        <span aria-hidden="true">K</span>
      </Link>
      <nav aria-label="Utama">
        <NavLink to="/" end>Beranda</NavLink>
        <NavLink to="/kost">Daftar kost</NavLink>
      </nav>
    </header>
  )
}

function Site() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <a className="kk-skip" href="#isi">Lewati ke isi</a>
      <Header />
      <main id="isi">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/kost" element={<KostList />} />
          {ADMIN && (
            <Route path="/pemilik" element={<OwnerLayout />}>
              <Route index element={<Navigate to="listing" replace />} />
              <Route path="listing" element={<ManageListings />} />
              <Route path="listing/baru" element={<ListingForm />} />
              <Route path="listing/:id/edit" element={<ListingForm />} />
            </Route>
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="kk-footer">
        <div className="kk-foot">
          <div>
            <p className="kk-foot-brand">KostKita</p>
            <p className="kk-foot-lead">Daftar kost tersedia dengan harga jelas dan kontak pemilik langsung.</p>
          </div>
          <nav aria-label="Jelajahi">
            <h2>Jelajahi</h2>
            <Link to="/">Beranda</Link>
            <Link to="/kost">Semua kost</Link>
            </nav>
          <nav aria-label="Tipe kost">
            <h2>Tipe kost</h2>
            <Link to="/kost?tipe=Putri">Kost putri</Link>
            <Link to="/kost?tipe=Putra">Kost putra</Link>
            <Link to="/kost?tipe=Campur">Kost campur</Link>
          </nav>
        </div>
      </footer>
    </>
  )
}

export default function App() {
  return useInRouterContext() ? <Site /> : <BrowserRouter><Site /></BrowserRouter>
}

import { Link } from 'react-router-dom'
import HowTo from '../components/HowTo.jsx'
import { PHOTOS } from '../data/seed.js'
import { img, usePageTitle } from '../lib/format.js'
import { useMotion } from '../lib/motion.js'

const DOORS = [
  { tipe: 'Putri', title: 'Kost putri.', copy: 'Kamar nyaman untuk mahasiswi dan karyawati.', photo: PHOTOS.bedLinen },
  { tipe: 'Putra', title: 'Kost putra.', copy: 'Dekat kampus dan tempat kerja.', photo: PHOTOS.bedWhite },
  { tipe: 'Campur', title: 'Kost campur.', copy: 'Ruang bersama untuk tinggal berdampingan.', photo: PHOTOS.livingLoft },
]

export default function Home() {
  usePageTitle('Beranda')
  useMotion()

  return (
    <>
      <section className="kk-intro kk-door" aria-labelledby="intro-title" data-reveal>
        <img src={img(PHOTOS.houseModern.src, 1600)} alt={PHOTOS.houseModern.alt} fetchPriority="high" />
        <div className="kk-door-copy">
          <h1 id="intro-title">
            <span className="line"><span>Cari kost,</span></span>{' '}
            <span className="line"><span>hubungi pemiliknya.</span></span>
          </h1>
          <p>KostKita adalah daftar kost yang masih tersedia, lengkap dengan harga per bulan dan nomor pemiliknya. Tanpa perantara.</p>
          <Link className="kk-btn light" to="/kost">Lihat daftar kost</Link>
        </div>
      </section>
      <HowTo />
      {DOORS.map((d, i) => (
        <section key={d.tipe} className="kk-door" aria-labelledby={`door-${i}`} data-reveal>
          <img src={img(d.photo.src, 1600)} alt={d.photo.alt} loading={i ? 'lazy' : 'eager'} />
          <div className="kk-door-copy">
            <h2 id={`door-${i}`}>
              <span className="line"><span>{d.title}</span></span>
            </h2>
            <p>{d.copy}</p>
            <Link className="kk-btn light" to={`/kost?tipe=${d.tipe}`}>Lihat {d.title.toLowerCase().replace('.', '')}</Link>
          </div>
        </section>
      ))}
      <section className="kk-pick" aria-labelledby="pick-title" data-reveal>
        <h2 id="pick-title">Mau cari kost yang mana?</h2>
        <ul>
          {DOORS.map((d, i) => (
            <li key={d.tipe} style={{ '--i': i }}>
              <Link to={`/kost?tipe=${d.tipe}`}>
                <img src={img(d.photo.src, 500)} alt="" loading="lazy" />
                <span className="kk-pick-name">{d.title.replace('.', '')}</span>
                <span className="kk-pick-copy">{d.copy}</span>
                <span className="kk-pick-go" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="kk-btn light" to="/kost">Lihat semua kost</Link>
      </section>
    </>
  )
}

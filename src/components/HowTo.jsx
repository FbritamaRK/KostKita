import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PHOTOS } from '../data/seed.js'
import { img } from '../lib/format.js'
import './how-to.css'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  { title: 'Pilih kost.', copy: 'Cari menurut kota, daerah, atau tipe kost.', photo: PHOTOS.livingBright },
  { title: 'Cek detailnya.', copy: 'Lihat foto, harga, fasilitas, dan aturan.', photo: PHOTOS.bathGlass },
  { title: 'Hubungi pemiliknya.', copy: 'Chat WhatsApp atau telepon langsung.', photo: PHOTOS.livingPlants },
]

export default function HowTo() {
  const root = useRef(null)

  useEffect(() => {
    const mm = gsap.matchMedia(root)
    // Layar lebar: foto diam di tempat dan berganti mengikuti gulir
    mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
      const steps = gsap.utils.toArray('.howto-step')
      const layers = gsap.utils.toArray('.howto-stage img')
      steps.forEach((step, i) => {
        gsap.fromTo(step.children, { y: 60 }, {
          y: 0, stagger: 0.1, ease: 'none',
          scrollTrigger: { trigger: step, start: 'top 90%', end: 'top 45%', scrub: 0.6 },
        })
        gsap.fromTo(step, { color: '#737373' }, {
          color: '#111111',
          scrollTrigger: { trigger: step, start: 'top 60%', end: 'bottom 40%', toggleActions: 'play reverse play reverse' },
        })
        if (i === 0) return
        gsap.fromTo(layers[i], { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 }, {
          clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none',
          scrollTrigger: { trigger: step, start: 'top 85%', end: 'top 30%', scrub: 0.6 },
        })
      })
    })
    // Ponsel: tiap foto terbuka saat masuk layar
    mm.add('(max-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.howto-inline').forEach((el) => {
        gsap.from(el, {
          clipPath: 'inset(20% 12% 20% 12%)', duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 80%' },
        })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} className="howto" aria-labelledby="how-title">
      <h2 id="how-title">Cara memakai KostKita</h2>
      <div className="howto-grid">
        <ol>
          {STEPS.map((s) => (
            <li key={s.title} className="howto-step">
              <img className="howto-inline" src={img(s.photo.src, 800)} alt="" loading="lazy" />
              <h3>{s.title}</h3>
              <p>{s.copy}</p>
            </li>
          ))}
        </ol>
        <div className="howto-stage" aria-hidden="true">
          <div>
            {STEPS.map((s) => <img key={s.title} src={img(s.photo.src, 1200)} alt="" />)}
          </div>
        </div>
      </div>
    </section>
  )
}

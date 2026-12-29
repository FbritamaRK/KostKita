import { useEffect } from 'react'
import '../styles/motion-type.css'

const FONT = 'https://fonts.googleapis.com/css2?family=Figtree:wght@300..600&display=swap'
const clamp = (n) => Math.min(1, Math.max(0, n))

export function useMotion() {
  useEffect(() => {
    if (!document.getElementById('kk-font')) {
      document.head.appendChild(Object.assign(document.createElement('link'), { id: 'kk-font', rel: 'stylesheet', href: FONT }))
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    root.classList.add('kk-motion')
    let frame = 0

    const update = () => {
      frame = 0
      const vh = window.innerHeight
      const hero = document.querySelector('.kk-hero')
      if (hero) {
        const r = hero.getBoundingClientRect()
        hero.style.setProperty('--p', clamp(-r.top / (r.height - vh || 1)))
      }
      document.querySelectorAll('[data-reveal]').forEach((el) => {
        if (el.getBoundingClientRect().top < vh * 0.85) el.classList.add('in')
      })
      document.querySelectorAll('[data-parallax]').forEach((el) => {
        const r = el.parentElement.getBoundingClientRect()
        el.style.setProperty('--y', `${(clamp((vh - r.top) / (vh + r.height)) - 0.5) * -12}%`)
      })
    }
    const request = () => {
      frame ||= requestAnimationFrame(update)
    }
    const watcher = new MutationObserver(request)
    watcher.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    request()

    return () => {
      cancelAnimationFrame(frame)
      watcher.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      root.classList.remove('kk-motion')
    }
  }, [])
}

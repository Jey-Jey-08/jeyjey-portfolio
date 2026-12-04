import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getLenis } from '../lib/motion'

/** Top navigation */
export function Nav() {
  const { pathname } = useLocation()
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState('')
  useEffect(() => {
    let last = window.scrollY, raf = 0
    const ids = ['work', 'process', 'about', 'contact']
    const update = () => {
      const y = window.scrollY
      setHidden(y > 160 && y > last + 4 ? true : y < last - 4 ? false : (h) => h)
      last = y
      if (pathname === '/') {
        const mid = innerHeight * 0.4
        let cur = ''
        ids.forEach((id) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < mid) cur = id })
        setActive(cur)
      } else setActive(pathname.startsWith('/work') ? 'work' : '')
      raf = 0
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [pathname])
  const go = (id) => (e) => {
    if (pathname !== '/') return // let the link navigate home first
    e.preventDefault()
    const el = document.getElementById(id)
    const l = getLenis()
    if (l) l.scrollTo(el, { offset: -20 })
    else el?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <header className={`nav ${hidden ? 'nav--hidden' : ''}`}>
      <Link to="/" className="nav__mark" data-cursor="Home">
        <span className="nav__dot" /> Jey Jey
      </Link>
      <nav className="nav__links">
        {['work', 'process', 'about', 'contact'].map((id) => (
          <Link key={id} to={`/#${id}`} onClick={go(id)} className={active === id ? 'is-active' : ''} aria-current={active === id ? 'true' : undefined}>{id}</Link>
        ))}
      </nav>
    </header>
  )
}

/** Film timecode in the corner that runs as you scroll: the "director's cut" motif */
export function Timecode() {
  const ref = useRef(null)
  useEffect(() => {
    let raf = 0
    const pad = (n) => String(n).padStart(2, '0')
    const update = () => {
      const totalFrames = Math.floor(window.scrollY / 4)
      const f = totalFrames % 24
      const s = Math.floor(totalFrames / 24)
      if (ref.current)
        ref.current.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`
      raf = 0
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <div className="timecode" aria-hidden="true">
      <span className="timecode__rec" /> TC <span ref={ref}>00:00:00:00</span>
    </div>
  )
}

/** Custom cursor: a small dot that grows into a label over anything with data-cursor */
export function Cursor() {
  const dot = useRef(null)
  const [label, setLabel] = useState('')
  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) return
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf
    const move = (e) => {
      x = e.clientX; y = e.clientY
      const t = e.target.closest?.('[data-cursor]')
      setLabel(t ? t.dataset.cursor : '')
    }
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2
      if (dot.current) dot.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    document.documentElement.classList.add('has-cursor')
    window.addEventListener('mousemove', move)
    loop()
    return () => {
      window.removeEventListener('mousemove', move)
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])
  return (
    <div ref={dot} className={`cursor ${label ? 'cursor--label' : ''}`} aria-hidden="true">
      <span>{label}</span>
    </div>
  )
}

/** Full-screen showreel with sound and controls */
export function ShowreelModal({ src, onClose }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    getLenis()?.stop()
    return () => { window.removeEventListener('keydown', esc); getLenis()?.start() }
  }, [onClose])
  return (
    <div className="reel" role="dialog" aria-label="Showreel" onClick={onClose}>
      <button className="reel__close" onClick={onClose} data-cursor="Close">Close ✕</button>
      {failed ? (
        <p className="reel__missing">Showreel coming soon. Add it as <code>public/media/showreel.mp4</code></p>
      ) : (
        <video src={src} controls autoPlay playsInline onClick={(e) => e.stopPropagation()} onError={() => setFailed(true)} />
      )}
    </div>
  )
}

/** A short black "cut" that wipes away on every page change */
export function Curtain() {
  const { pathname } = useLocation()
  const ref = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.classList.remove('is-play'); void el.offsetWidth; el.classList.add('is-play')
  }, [pathname])
  return <div ref={ref} className="curtain" aria-hidden="true" />
}

/** Thin reading-progress line across the top of a page */
export function ScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    let raf = 0
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      if (ref.current) ref.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`
      raf = 0
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  return <div className="progress" aria-hidden="true"><span ref={ref} /></div>
}

/** Live local time for a time zone, e.g. "17:10" */
export function LocalTime({ tz }) {
  const fmt = () => { try { return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date()) } catch { return '' } }
  const [t, setT] = useState(fmt)
  useEffect(() => { const i = setInterval(() => setT(fmt()), 15000); return () => clearInterval(i) }, [tz]) // eslint-disable-line
  return <time>{t}</time>
}

/** Set the browser tab title per page */
export function useTitle(title) {
  useEffect(() => { document.title = title }, [title])
}

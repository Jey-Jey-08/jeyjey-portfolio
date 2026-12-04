import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Media from '../components/Media'
import { LocalTime, ShowreelModal, useTitle } from '../components/Chrome'
import ContactForm from '../components/ContactForm'
import { useProjects, useSite } from '../lib/content'
import { gsap, getLenis, reducedMotion, useReveal } from '../lib/motion'

export default function Home() {
  const site = useSite()
  const projects = useProjects()
  const featured = projects.filter((p) => p.featured)
  const archive = projects.filter((p) => !p.featured)
  const [reel, setReel] = useState(false)
  const { hash } = useLocation()

  useReveal([projects.length])
  useTitle(`${site.name} | Art Director & AI Creative`)

  // Arriving from another page with /#about etc.
  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) setTimeout(() => (getLenis() ? getLenis().scrollTo(el, { immediate: true }) : el.scrollIntoView()), 50)
  }, [hash])

  return (
    <main id="main">
      <Hero site={site} onPlay={() => setReel(true)} />
      {reel && <ShowreelModal src={site.showreel.video} onClose={() => setReel(false)} />}

      <section id="work" className="section work">
        <SectionHead index="01" title="Selected work" note={`${featured.length} films & campaigns`} />
        <div className="work__list">
          {featured.map((p, i) => (
            <Fragment key={p.slug}>
              {i > 0 && <Slate n={i + 1} total={featured.length} label={p.format} />}
              <FeatureCard p={p} i={i} />
            </Fragment>
          ))}
        </div>
      </section>

      {site.proof && <Proof proof={site.proof} />}

      <section id="process" className="section process">
        <SectionHead index="02" title="How I direct AI" note="Same discipline as a film set" />
        <p className="process__lead" data-reveal>
          The tools are new. The job isn't. <em>Idea, world, direction, finish.</em>
        </p>
        <ol className="process__steps">
          {site.process.map((s, i) => (
            <li key={s.step} data-reveal={i * 0.08}>
              <span className="mono">{s.step}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="marquee" aria-label="Tools">
          <div className="marquee__track">
            {[...site.about.tools, ...site.about.tools].map((t, i) => <span key={i}>{t}<i>✦</i></span>)}
          </div>
        </div>
      </section>

      {archive.length > 0 && <section className="section archive">
        <SectionHead index="03" title="Archive" note="More work" />
        <Archive items={archive} />
      </section>}

      <section id="about" className="section about">
        <SectionHead index={archive.length > 0 ? '04' : '03'} title="About" />
        <div className="about__grid">
          <h2 className="about__lead" data-reveal>{site.about.lead}</h2>
          <div className="about__body">
            {site.about.paragraphs.map((t, i) => <p key={i} data-reveal={i * 0.06}>{t}</p>)}
            <dl className="facts" data-reveal>
              {site.about.facts.map((f) => (
                <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <Credits site={site} />
    </main>
  )
}

function Hero({ site, onPlay }) {
  const title = useRef(null)
  useEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.hero__char', { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.05, delay: 0.2 })
      gsap.from('.hero [data-in]', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.7 })
    }, title)
    return () => ctx.revert()
  }, [])
  return (
    <section className="hero" ref={title}>
      <Media src={site.showreel.video} poster={site.showreel.poster} title="Showreel" color="#2b1a14" className="hero__bg" />
      <div className="hero__shade" />
      <div className="hero__top mono" data-in>
        {site.roles.map((r) => <span key={r}>{r}</span>)}
        {site.availability && (
          <p className="hero__status">
            <i className="hero__live" /> {site.availability.status}
            {site.availability.location && <span className="hero__where">{site.availability.location} · <LocalTime tz={site.availability.tz} /> {site.availability.tzLabel}</span>}
          </p>
        )}
      </div>
      <div className="hero__bottom">
        <h1 className="hero__title" aria-label={site.name}>
          {site.name.split('').map((c, i) => (
            <span className="hero__mask" key={i}><span className="hero__char">{c === ' ' ? ' ' : c}</span></span>
          ))}
        </h1>
        <div className="hero__meta">
          <p className="hero__tag" data-in>{site.tagline}</p>
          <p className="hero__intro" data-in>{site.intro}</p>
          <button className="btn btn--play" onClick={onPlay} data-in data-cursor="Play">
            <span className="btn__icon">▶</span> {site.showreel.label || 'Play showreel'}
          </button>
        </div>
      </div>
      <div className="hero__scroll mono" data-in>Scroll</div>
    </section>
  )
}

function Proof({ proof }) {
  return (
    <section className="proof" aria-label="Recognition">
      <figure className="proof__quote" data-reveal>
        <span className="mono">Response from the brand</span>
        <blockquote>“{proof.quote}”</blockquote>
        <figcaption className="mono">
          {proof.by}, {proof.title}
          {proof.url && <> · <a href={proof.url} target="_blank" rel="noreferrer" data-cursor="Open">See the post ↗</a></>}
          {proof.link && <> · <Link to={proof.link} data-cursor="View">See the work →</Link></>}
        </figcaption>
      </figure>
      <dl className="proof__stats">
        {proof.stats.map((s, i) => (
          <div key={s.label} data-reveal={i * 0.08}><dt className="mono">{s.label}</dt><dd>{s.value}</dd></div>
        ))}
      </dl>
    </section>
  )
}

function SectionHead({ index, title, note }) {
  return (
    <div className="shead" data-reveal>
      <span className="mono">{index}</span>
      <h2>{title}</h2>
      {note && <span className="mono shead__note">{note}</span>}
    </div>
  )
}

function Slate({ n, total, label }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect() } }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const pad = (v) => String(v).padStart(2, '0')
  return (
    <div className="slate mono" ref={ref} aria-hidden="true">
      <span className="slate__n"><i className="slate__dot" />{pad(n)} <em>/ {pad(total)}</em></span>
      <span className="slate__rule" />
      <span className="slate__label">{label}</span>
    </div>
  )
}

function FeatureCard({ p, i }) {
  return (
    <article className={`feature ${i % 2 ? 'feature--alt' : ''}`}>
      <Link to={`/work/${p.slug}`} className="feature__link" data-hover-host data-cursor="▶ View">
        <div className="feature__media" data-reveal>
          <Media src={p.cardMedia || p.video || p.cover} poster={p.cardPoster || p.cover} title={p.client} color={p.color} mode="hover" parallax />
        </div>
        <div className="feature__text" data-reveal="0.1">
          <span className="mono feature__num">{String(i + 1).padStart(2, '0')}</span>
          <div>
            <div className="feature__tags mono">
              <span className={`badge ${p.kind === 'Client' || p.badge ? 'badge--client' : ''}`}>{p.badge || (p.kind === 'Client' ? 'Client work' : 'Spec')}</span>
              <span>{p.category}</span>
            </div>
            <h3>{p.title}</h3>
            <p className="feature__client">{p.client}</p>
            <p className="feature__summary">{p.summary}</p>
          </div>
        </div>
      </Link>
    </article>
  )
}

function Archive({ items }) {
  const preview = useRef(null)
  const [active, setActive] = useState(null)
  useEffect(() => {
    const el = preview.current
    if (!el || window.matchMedia('(hover: none)').matches) return
    const move = (e) => gsap.to(el, { x: e.clientX, y: e.clientY, duration: 0.6, ease: 'expo.out' })
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])
  return (
    <div className="archive__list" onMouseLeave={() => setActive(null)}>
      {items.map((p) => (
        <Link key={p.slug} to={`/work/${p.slug}`} className="arow" onMouseEnter={() => setActive(p)} data-reveal data-cursor="View">
          <span className="arow__title">{p.title}</span>
          <span className="arow__cat mono">{p.category}</span>
          <span className="arow__fmt mono">{p.format}</span>
          <span className="arow__kind mono">{p.kind}</span>
        </Link>
      ))}
      <div ref={preview} className={`archive__preview ${active ? 'is-on' : ''}`} aria-hidden="true">
        {active && <Media src={active.cover} title={active.title} color={active.color} mode="still" />}
      </div>
    </div>
  )
}

function Credits({ site }) {
  const c = site.contact
  const links = c.links.filter((l) => l.url)
  return (
    <section id="contact" className="credits">
      <p className="mono credits__kicker" data-reveal>End credits</p>
      <h2 className="credits__title" data-reveal>Let's make<br /><em>the next frame.</em></h2>
      <div className="credits__grid">
        <dl className="credits__roll" data-reveal>
          <div><dt>Directed by</dt><dd>{site.name}</dd></div>
          <div><dt>Available for</dt><dd>{site.roles.join(' · ')}</dd></div>
          <div><dt>Email</dt><dd><a href={`mailto:${c.email}`} data-cursor="Write">{c.email}</a></dd></div>
          {links.map((l) => (
            <div key={l.label}><dt>{l.label}</dt><dd><a href={l.url} target="_blank" rel="noreferrer" data-cursor="Open">{l.url.replace(/^https?:\/\/(www\.)?/, '')}</a></dd></div>
          ))}
          {c.cv && <div><dt>CV</dt><dd><a href={c.cv} download data-cursor="Download">Download PDF ↓</a></dd></div>}
        </dl>
        <ContactForm email={c.email} />
      </div>
      <footer className="credits__foot mono">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <span>End of reel</span>
        <button onClick={() => (getLenis() ? getLenis().scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }))} data-cursor="Rewind">Rewind ↑</button>
      </footer>
    </section>
  )
}

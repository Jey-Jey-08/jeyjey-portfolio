import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ScrollProgress, useTitle } from '../components/Chrome'
import Media from '../components/Media'
import { useProjects } from '../lib/content'
import { getLenis, useReveal } from '../lib/motion'

export default function CaseStudy() {
  const { slug } = useParams()
  const projects = useProjects()
  const idx = projects.findIndex((p) => p.slug === slug)
  const p = projects[idx]
  const next = projects[(idx + 1) % projects.length]
  const prev = projects[(idx - 1 + projects.length) % projects.length]
  const navigate = useNavigate()
  useTitle(p ? `${p.title} · ${p.client} | Jey Jey` : 'Project not found | Jey Jey')

  // ← → keys move between projects, like scrubbing a reel
  useEffect(() => {
    if (!p) return
    const key = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|video/i.test(e.target.tagName)) return
      if (e.key === 'ArrowRight') navigate(`/work/${next.slug}`)
      if (e.key === 'ArrowLeft') navigate(`/work/${prev.slug}`)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [p, next, prev, navigate])

  useEffect(() => { getLenis() ? getLenis().scrollTo(0, { immediate: true }) : window.scrollTo(0, 0) }, [slug])
  useReveal([slug, projects.length])

  if (!p) return (
    <main className="cs cs--missing"><p>Project not found.</p><Link to="/">← Back to work</Link></main>
  )

  const story = [
    ['Brief', p.brief],
    ['Insight', p.insight],
    ['Idea', p.idea],
    ['Execution', p.execution],
  ].filter(([, t]) => t)

  return (
    <main id="main" className="cs">
      <ScrollProgress />
      <header className="cs__head">
        <div className="cs__bar mono">
          <Link to="/#work" className="cs__back" data-cursor="Back">← All work</Link>
          <span className="cs__count">{String(idx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}<span className="cs__keys"> · use ← → to browse</span></span>
        </div>
        <div className="feature__tags mono" data-reveal>
          <span className={`badge ${p.kind === 'Client' || p.badge ? 'badge--client' : ''}`}>{p.badge || (p.kind === 'Client' ? 'Client work' : 'Spec')}</span>
          <span>{p.category}</span>
        </div>
        <h1 data-reveal>{p.title}</h1>
        <p className="cs__summary" data-reveal="0.1">{p.summary}</p>
      </header>

      {p.heroLayout === 'phone' ? (
        <div className="cs__phonehero" data-reveal>
          <div className="cs__phone">
            <Media src={p.video} poster={p.cover} title={p.client} color={p.color} mode="player" className="media--fit" />
          </div>
          <div className="cs__phonehero-text">
            {p.heroKicker && <span className="mono">{p.heroKicker}</span>}
            {p.heroLine && <p className="cs__heroline">{p.heroLine}</p>}
            {p.heroNote && <p className="cs__heronote">{p.heroNote}</p>}
          </div>
        </div>
      ) : (
        <div className="cs__hero" data-reveal>
          <Media src={p.video || p.cover} poster={p.cover} title={p.client} color={p.color} mode={p.video ? 'player' : 'loop'} className="media--fit" />
        </div>
      )}

      <dl className="cs__meta" data-reveal>
        <div><dt>Client</dt><dd>{p.client}</dd></div>
        <div><dt>Type</dt><dd>{p.kind === 'Client' ? 'Client work' : 'Spec / self-initiated'}</dd></div>
        <div><dt>Format</dt><dd>{p.format}</dd></div>
        <div><dt>Role</dt><dd>{p.role}</dd></div>
      </dl>

      {story.length > 0 && (
        <section className="cs__story">
          {story.map(([label, text]) => (
            <div key={label} className={`cs__beat ${label === 'Insight' ? 'cs__beat--big' : ''}`} data-reveal>
              <span className="mono">{label}</span>
              <p>{text}</p>
            </div>
          ))}
        </section>
      )}

      {p.beats?.length > 0 && (
        <section className="cs__film">
          <div className="cs__sechead" data-reveal>
            <span className="mono">{p.beatsLabel || 'The film'}</span>
            {p.beatsTitle && <h2>{p.beatsTitle}</h2>}
            {p.beatsText && <p>{p.beatsText}</p>}
          </div>
          <ol className="cs__beats">
            {p.beats.map((b, i) => (
              <li key={i} data-reveal>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                <h3>{b.scene}</h3>
                <p>{b.action}</p>
                {b.note && <p className="cs__ping"><span className="mono">Notification</span>{b.note}</p>}
              </li>
            ))}
          </ol>
          {p.stills?.length > 0 && (
            <div className="cs__stills" data-reveal>
              {p.stills.map((st, i) => (
                <div key={i} className="cs__still"><Media src={st} title={`Still ${i + 1}`} color={p.color} mode="still" className="media--fit" /></div>
              ))}
            </div>
          )}
        </section>
      )}

      {p.response && (
        <figure className="cs__response" data-reveal>
          <span className="mono">Response</span>
          <blockquote>“{p.response.quote}”</blockquote>
          <figcaption className="mono">
            {p.response.by}, {p.response.title}
            {p.response.url && <> · <a href={p.response.url} target="_blank" rel="noreferrer" data-cursor="Open">View post ↗</a></>}
          </figcaption>
        </figure>
      )}

      {p.gallery?.length > 0 && (
        <section className="cs__gallery">
          {p.gallery.map((g, i) => g.type === 'heading' ? (
            <div key={i} className="cs__sechead cs__sechead--grid" data-reveal>
              {g.label && <span className="mono">{g.label}</span>}
              {g.title && <h2>{g.title}</h2>}
              {g.text && <p>{g.text}</p>}
            </div>
          ) : (
            <figure key={i} data-reveal className={(g.span || 6) <= 3 ? 'cs__half' : ''} style={{ gridColumn: `span ${g.span || 6}` }}>
              <div className="cs__frame" style={{ aspectRatio: g.ratio || '16/9' }}>
                <Media src={g.src} poster={g.poster} title={g.caption || g.title || p.title} color={p.color} mode={g.type === 'video' ? 'player' : 'loop'} className="media--fit" />
              </div>
              {g.caption && <figcaption className="mono">{g.caption}</figcaption>}
              {g.title && <h3 className="cs__ad-title">{g.title}</h3>}
              {g.text && <p className="cs__ad-text">{g.text}</p>}
            </figure>
          ))}
        </section>
      )}

      {p.process?.length > 0 && (
        <section className="cs__process">
          <div className="cs__sechead" data-reveal><span className="mono">Process</span><h2>{p.processTitle || 'How it was made'}</h2></div>
          <ol>
            {p.process.map((st, i) => (
              <li key={i} data-reveal><span className="mono">{String(i + 1).padStart(2, '0')}</span><h3>{st.title}</h3><p>{st.text}</p></li>
            ))}
          </ol>
        </section>
      )}

      {next && next.slug !== p.slug && (
        <Link to={`/work/${next.slug}`} className="cs__next" data-cursor="Next ▶" data-hover-host>
          <div className="cs__next-bg" aria-hidden="true"><Media src={next.cover} title={next.title} color={next.color} mode="still" /></div>
          <span className="mono">Next project · {String(((idx + 1) % projects.length) + 1).padStart(2, '0')}</span>
          <span className="cs__next-title">{next.title}</span>
          <span className="mono">{next.client}</span>
        </Link>
      )}
    </main>
  )
}

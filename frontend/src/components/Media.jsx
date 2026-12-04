import { useEffect, useRef, useState } from 'react'

const isVideo = (src = '') => /\.(mp4|webm|mov)$/i.test(src)

/**
 * Shows a video or image. If the file is missing (not added yet),
 * it falls back to a branded colour frame so the layout never breaks.
 * mode: "loop" = silent autoplay loop, "hover" = plays while hovered (desktop), "still" = poster/image only
 */
export default function Media({ src, poster, title, color = '#2a2622', mode = 'loop', className = '', parallax = false }) {
  const [failed, setFailed] = useState(false)
  const ref = useRef(null)
  const video = isVideo(src) && mode !== 'still'

  useEffect(() => { setFailed(false) }, [src])

  useEffect(() => {
    const v = ref.current
    if (!v || mode !== 'hover') return
    const host = v.closest('[data-hover-host]') || v
    const play = () => v.play().catch(() => {})
    const stop = () => v.pause()
    host.addEventListener('mouseenter', play)
    host.addEventListener('mouseleave', stop)
    return () => { host.removeEventListener('mouseenter', play); host.removeEventListener('mouseleave', stop) }
  }, [mode, src])

  // Pause autoplaying loops while they're off-screen (saves battery and data)
  useEffect(() => {
    const v = ref.current
    if (!v || mode !== 'loop' || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause() })
    io.observe(v)
    return () => io.disconnect()
  }, [mode, src])

  const imgSrc = video ? null : (isVideo(src) ? poster : src)
  const showPlaceholder = failed || (!video && !imgSrc)

  return (
    <div className={`media ${className}`} style={{ '--tone': color }}>
      {showPlaceholder ? (
        <div className="media__placeholder" aria-hidden="true">
          <span className="media__ph-title">{title}</span>
          <span className="media__ph-note">media coming</span>
        </div>
      ) : video ? (
        <video
          ref={ref}
          className="media__el"
          src={src}
          poster={poster}
          muted={mode !== 'player'}
          playsInline
          loop={mode !== 'player'}
          controls={mode === 'player'}
          preload={mode === 'hover' ? 'none' : 'metadata'}
          autoPlay={mode === 'loop'}
          onError={() => setFailed(true)}
          data-parallax={parallax || undefined}
        />
      ) : (
        <img
          className="media__el"
          src={imgSrc}
          alt={title || ''}
          decoding="async"
          loading="lazy"
          onError={() => setFailed(true)}
          data-parallax={parallax || undefined}
        />
      )}
      <div className="media__grain" aria-hidden="true" />
    </div>
  )
}

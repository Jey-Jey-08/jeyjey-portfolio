import { useState } from 'react'

/** Sends to Flask (/api/contact). If the backend isn't running, falls back to opening an email. */
export default function ContactForm({ email }) {
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setState('sending')
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const ct = r.headers.get('content-type') || ''
      if (!ct.includes('application/json')) throw new Error('offline')
      const res = await r.json()
      if (!res.ok) { setError(res.error); setState('error'); return }
      setState('sent')
    } catch {
      const body = encodeURIComponent(`${data.message}\n\n${data.name}`)
      window.location.href = `mailto:${email}?subject=${encodeURIComponent('Hello from your portfolio')}&body=${body}`
      setState('idle')
    }
  }

  if (state === 'sent')
    return <div className="form form--sent" data-reveal><p>Message received. I'll reply within a day or two.</p></div>

  return (
    <form className="form" onSubmit={submit} data-reveal>
      <label><span className="mono">Name</span><input name="name" required autoComplete="name" /></label>
      <label><span className="mono">Email</span><input name="email" type="email" required autoComplete="email" /></label>
      <label><span className="mono">Project or role</span><textarea name="message" rows="4" required /></label>
      <input name="company" className="form__hp" tabIndex="-1" autoComplete="off" aria-hidden="true" />
      {state === 'error' && <p className="form__error">{error}</p>}
      <button className="btn" disabled={state === 'sending'} data-cursor="Send">
        {state === 'sending' ? 'Sending…' : 'Send message →'}
      </button>
    </form>
  )
}

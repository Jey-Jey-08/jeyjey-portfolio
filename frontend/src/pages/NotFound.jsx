import { Link } from 'react-router-dom'
import { useTitle } from '../components/Chrome'

export default function NotFound() {
  useTitle('Scene missing | Jey Jey')
  return (
    <main id="main" className="nf">
      <p className="mono">Error 404 · Take 0</p>
      <h1>This scene<br /><em>didn't make the cut.</em></h1>
      <Link to="/" className="btn" data-cursor="Home">Back to the reel →</Link>
    </main>
  )
}

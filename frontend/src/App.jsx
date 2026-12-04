import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import CaseStudy from './pages/CaseStudy'
import { Cursor, Curtain, Nav, Timecode } from './components/Chrome'
import NotFound from './pages/NotFound'
import { useSmoothScroll } from './lib/motion'

export default function App() {
  useSmoothScroll()
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work/:slug" element={<CaseStudy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Timecode />
      <Curtain />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  )
}

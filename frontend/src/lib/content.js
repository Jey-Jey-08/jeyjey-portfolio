import { useEffect, useState } from 'react'
// Bundled copies of the same files Flask serves. Used instantly, then
// replaced by the live API response (so edits to the JSON show up after a refresh).
import siteData from '@data/site.json'
import projectsData from '@data/projects.json'

function useApi(path, fallback) {
  const [data, setData] = useState(fallback)
  useEffect(() => {
    let alive = true
    fetch(path)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => alive && setData(d))
      .catch(() => {}) // no backend (static preview): keep bundled data
    return () => { alive = false }
  }, [path])
  return data
}

export const useSite = () => useApi('/api/site', siteData)
// Projects marked "hidden": true in projects.json stay in the file but are not shown.
export const useProjects = () => useApi('/api/projects', projectsData).filter((p) => !p.hidden)

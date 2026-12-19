import { useEffect, useState, type JSX } from 'react'
import { useStore } from '../store/useStore'
import { usePortfolio } from '../hooks/usePortfolio'
import { landmarks } from '../data'
import { playClick } from '../utils/sounds'

const EXIT_MS = 220

export default function ContentPanel(): JSX.Element | null {
  const activeZone = useStore((s) => s.activeZone)
  const isPanelOpen = useStore((s) => s.isPanelOpen)
  const setIsPanelOpen = useStore((s) => s.setIsPanelOpen)
  const flyTo = useStore((s) => s.flyTo)

  const { getZones, loading } = usePortfolio()

  const [renderPanel, setRenderPanel] = useState(false)
  const [exiting, setExiting] = useState(false)

  // Esc closes the content panel (and only falls through to the NavBar menu
  // handler once a panel is no longer open), so closing a story is always
  // possible straight from the keyboard.
  useEffect(() => {
    if (!isPanelOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playClick()
        setIsPanelOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isPanelOpen, setIsPanelOpen])

  useEffect(() => {
    if (isPanelOpen && activeZone) {
      setExiting(false)
      setRenderPanel(true)
    } else if (renderPanel) {
      setExiting(true)
      const t = setTimeout(() => {
        setRenderPanel(false)
        setExiting(false)
      }, EXIT_MS)
      return () => clearTimeout(t)
    }
  }, [isPanelOpen, activeZone, renderPanel])

  if (!renderPanel || !activeZone) return null
  if (loading) return null // wait for portfolio data to load

  const zones = getZones()
  const zone = zones.find((z) => z.key === activeZone)
  if (!zone) return null

  const landmark = landmarks.find((l) => l.contentKey === zone.key)

  const containerClass = exiting
    ? 'animate-panel-fade-out'
    : 'animate-panel-fade-in'
  const panelClass = exiting ? 'animate-panel-out' : 'animate-panel-in'

  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      <div
        onClick={() => {
          playClick()
          setIsPanelOpen(false)
        }}
        className={`absolute inset-0 cursor-pointer bg-slate-950/35 backdrop-blur-[2px] ${containerClass}`}
      />
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center p-4 sm:items-center sm:p-6">
        <div
          className={`pointer-events-auto flex max-h-[min(calc(100vh-2rem),42rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-900/90 p-6 text-slate-100 shadow-2xl sm:p-8 ${panelClass}`}
        >
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400/90">
            {zone.subtitle}
          </div>
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              {zone.title}
            </h2>
            <div className="flex items-center gap-2">
              {landmark && (
                <button
                  type="button"
                  onClick={() => {
                    playClick()
                    setIsPanelOpen(false)
                    flyTo(landmark.position[0], landmark.position[2])
                  }}
                  className="rounded-lg bg-white/10 px-3 py-1 text-xs font-medium text-white transition hover:bg-white/20"
                >
                  Locate on map
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playClick()
                  setIsPanelOpen(false)
                }}
                className="rounded-lg px-2 py-1 text-sm text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close panel"
              >
                ✕
              </button>
            </div>
          </div>

          <p className="mb-5 text-sm leading-relaxed text-slate-300">{zone.body}</p>

          <div className="-mx-1 flex-1 space-y-4 overflow-y-auto px-1 pr-2">
          {zone.skills && (
            <div className="flex flex-wrap gap-2">
              {zone.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          {zone.projects && (
            <ul className="space-y-3">
              {zone.projects.map((project) => (
                <li key={project.id} className="rounded-xl bg-white/5 p-4">
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-white">{project.title}</h3>
                    <div className="flex gap-2">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-semibold text-slate-900 transition hover:bg-amber-400"
                      >
                        Live
                      </a>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold text-white transition hover:bg-white/20"
                      >
                        Code
                      </a>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400">{project.description}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.tech.map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-white/10 px-2 py-0.5 text-xs text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {zone.contact && (
            <div className="space-y-3">
              <a
                href={`mailto:${zone.contact.email}`}
                className="block rounded-xl bg-white/5 p-4 transition hover:bg-white/10"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </div>
                <div className="mt-1 text-sm font-medium text-amber-300">
                  {zone.contact.email}
                </div>
              </a>
              <div className="grid grid-cols-3 gap-3">
                <a
                  href={zone.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-white/5 p-4 text-center transition hover:bg-white/10"
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    GitHub
                  </div>
                  <div className="mt-1 truncate text-sm font-medium text-amber-300">
                    jeevannar16-web
                  </div>
                </a>
                <a
                  href={zone.contact.linkedin ?? "https://github.com/jeevannar16-web"}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-white/5 p-4 text-center transition hover:bg-white/10"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    GitHub Org
                  </div>
                  <div className="mt-1 truncate text-sm font-bold text-amber-300">
                    jeevannar16-web
                  </div>
                </a>
                <a
                  href={zone.contact.leetcode}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-white/5 p-4 text-center transition hover:bg-white/10"
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    LeetCode
                  </div>
                  <div className="mt-1 truncate text-sm font-medium text-amber-300">
                    jeevannar16-web
                  </div>
                </a>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  )
}

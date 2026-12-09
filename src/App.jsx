import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { supabase, useAuth } from './lib'
import './member.css'
import { Dashboard, Students, Schedule, Announcements, Materials, Assignments, Projects, Gallery, Settings, Structure, Profile } from './pages'
import { PublicNav, PublicHome, AboutPage, NewsPage, GalleryPage, SchedulePage, StudentsPage, StructurePage, ProjectsPage, Footer } from './public'

const MEMBER = [
  ['/', 'Dashboard', 'grid'],
  ['/profil', 'Profil Saya', 'user'],
  ['/siswa', 'Data Siswa', 'users'],
  ['/struktur', 'Struktur Organisasi', 'tree'],
  ['/jadwal', 'Jadwal Pelajaran', 'cal'],
  ['/pengumuman', 'Pengumuman', 'mega'],
  ['/materi', 'Materi Pembelajaran', 'book'],
  ['/tugas', 'Tugas Kelas', 'task'],
  ['/project', 'Project Showcase', 'code'],
  ['/galeri', 'Galeri Kelas', 'img'],
  ['/pengaturan', 'Pengaturan', 'gear'],
]

const ICON = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  tree: <><rect x="9" y="2" width="6" height="6" rx="1" /><rect x="2" y="16" width="6" height="6" rx="1" /><rect x="16" y="16" width="6" height="6" rx="1" /><path d="M12 8v4M5 16v-4h14v4" /></>,
  cal: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  mega: <><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></>,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>,
  task: <><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M9 14l2 2 4-4" /></>,
  code: <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />,
  img: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></>,
  gear: <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />,
  out: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
}
const Ico = ({ name }) => (
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[name]}</svg>
)

function Public() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80)
    return () => clearTimeout(t)
  }, [pathname, hash, key])
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNav />
      <Routes>
        <Route path="/masuk" element={<main className="pub flex-1"><Settings /></main>} />
        <Route path="/jadwal" element={<SchedulePage />} />
        <Route path="/siswa" element={<StudentsPage />} />
        <Route path="/struktur" element={<StructurePage />} />
        <Route path="/project" element={<ProjectsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="*" element={<PublicHome />} />
      </Routes>
      <Footer />
    </div>
  )
}

function Member() {
  const [open, setOpen] = useState(false)
  const { profile, role } = useAuth()
  const { pathname } = useLocation()
  const initial = (profile?.name || 'P')[0].toUpperCase()
  useEffect(() => { setOpen(false) }, [pathname])
  return (
    <div className="dx">
      <header className="dx-top">
        <button className="dx-burger" onClick={() => setOpen(true)} aria-label="Buka menu"><span /><span /><span /></button>
        <b>Kelas RPL</b>
        <span className="dx-avatar">{initial}</span>
      </header>
      {open && <div className="dx-scrim" onClick={() => setOpen(false)} />}
      <aside className={`dx-side${open ? ' open' : ''}`}>
        <div className="dx-brand">
          <span className="dx-brand-logo">
            RPL<img src="/logo.png" alt="" onError={e => { e.currentTarget.style.display = 'none' }} />
          </span>
          <div><b>Kelas RPL</b><small>Panel member</small></div>
        </div>
        <div className="dx-user">
          <span className="dx-avatar">{initial}</span>
          <div><p className="n">{profile?.name || 'Pengguna'}</p><span className="r">{role}</span></div>
        </div>
        <nav className="dx-nav">
          {MEMBER.map(([to, l, ic]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `dx-link${isActive ? ' active' : ''}`}>
              <Ico name={ic} />{l}
            </NavLink>
          ))}
        </nav>
        <button className="dx-out" onClick={() => supabase.auth.signOut()}><Ico name="out" />Keluar</button>
      </aside>
      <main className="dx-main">
        <div className="dx-content" key={pathname}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/profil" element={<Profile />} />
            <Route path="/siswa" element={<Students />} />
            <Route path="/struktur" element={<Structure />} />
            <Route path="/jadwal" element={<Schedule />} />
            <Route path="/pengumuman" element={<Announcements />} />
            <Route path="/materi" element={<Materials />} />
            <Route path="/tugas" element={<Assignments />} />
            <Route path="/project" element={<Projects />} />
            <Route path="/galeri" element={<Gallery />} />
            <Route path="/pengaturan" element={<Settings />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-6 text-sm text-black/60">Memuat…</p>
  return user ? <Member /> : <Public />
}
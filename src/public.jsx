import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTable, socialUrl } from './lib'
import './public.css'

const AVATAR = '/avatar.png'
const NAV = [
  { l: 'Home', to: '/' },
  { l: 'About', to: '/about' },
  { l: 'News', to: '/news' },
  { l: 'Schedule', to: '/jadwal' },
  { l: 'Student', sub: [['Daftar Siswa', '/siswa'], ['Struktur Organisasi', '/struktur']] },
  { l: 'Project', to: '/project' },
  { l: 'Gallery', to: '/gallery' },
]
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
const tgl = d => new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
const Empty = ({ children }) => <p className="pv-empty">{children}</p>
const Pill = ({ href, ghost, children }) => href
  ? <a href={href} target="_blank" rel="noreferrer" className={`pv-btn${ghost ? ' ghost' : ''}`}>{children}</a>
  : null
const Page = ({ children }) => <main className="pub pv-page">{children}</main>

function Reveal({ children }) {
  const ref = useRef(null)
  const [show, setShow] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShow(true); io.disconnect() }
    }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal${show ? ' in' : ''}`}>{children}</div>
}

const Section = ({ id, title, children }) => (
  <section id={id} className="pv-section">
    <Reveal>
      <div className="pv-head">
        <h2 className="pv-title">{title}</h2>
        <span className="pv-rule" />
      </div>
      {children}
    </Reveal>
  </section>
)

/* ---------- Navbar & footer ---------- */
function NavItem({ item }) {
  const { pathname } = useLocation()
  const [dd, setDd] = useState(false)
  if (item.sub) {
    const active = item.sub.some(([, to]) => pathname === to)
    return (
      <div className={`pv-dd${dd ? ' open' : ''}`} onMouseEnter={() => setDd(true)} onMouseLeave={() => setDd(false)}>
        <button className={`pv-link${active ? ' active' : ''}`} onClick={() => setDd(!dd)} aria-expanded={dd}>
          {item.l}<span className="pv-chev">▼</span>
        </button>
        {dd && (
          <div className="pv-menu">
            <div className="pv-menu-in">
              {item.sub.map(([l, to]) => <Link key={to} to={to} onClick={() => setDd(false)}>{l}</Link>)}
            </div>
          </div>
        )}
      </div>
    )
  }
  return <Link to={item.to} className={`pv-link${pathname === item.to ? ' active' : ''}`}>{item.l}</Link>
}

export function PublicNav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const solid = scrolled || pathname !== '/'
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40)
    f(); window.addEventListener('scroll', f)
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => { setOpen(false) }, [pathname])
  return (
    <header className="pub pv-nav-wrap">
      <div className={`pv-nav${solid ? ' solid' : ''}`}>
        <Link to="/" className="pv-brand">
          <img src="/logo.png" alt="RPL" onError={e => { e.currentTarget.style.display = 'none' }} />
          <span>RPL</span>
        </Link>
        <nav className="pv-links">{NAV.map(n => <NavItem key={n.l} item={n} />)}</nav>
        <div className="pv-nav-actions">
          <Link to="/masuk" className="pv-login">Login</Link>
          <button className={`pv-burger${open ? ' open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            <span /><span /><span />
          </button>
        </div>
      </div>
      {open && (
        <nav className="pv-mobile">
          {NAV.map(n => n.sub ? (
            <div key={n.l}>
              <p className="grp">{n.l}</p>
              {n.sub.map(([l, to]) => <Link key={to} to={to} className={`sub${pathname === to ? ' active' : ''}`}>{l}</Link>)}
            </div>
          ) : (
            <Link key={n.l} to={n.to} className={pathname === n.to ? 'active' : ''}>{n.l}</Link>
          ))}
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  const links = [['/', 'Home'], ['/about', 'About'], ['/news', 'News'], ['/jadwal', 'Schedule'], ['/siswa', 'Siswa'], ['/project', 'Project'], ['/gallery', 'Gallery']]
  return (
    <footer className="pub pv-footer">
      <div className="pv-footer-in">
        <div>
          <p className="pv-footer-brand">RPL</p>
          <p className="pv-footer-sub">Rekayasa Perangkat Lunak · dibuat oleh siswa, untuk kelas</p>
        </div>
        <nav className="pv-footer-links">{links.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
      </div>
      <p className="pv-copy">© {new Date().getFullYear()} Kelas RPL</p>
    </footer>
  )
}

/* ---------- Schedule ---------- */
function ScheduleBlock() {
  const t = ['Minggu', ...DAYS, 'Sabtu'][new Date().getDay()]
  const [day, setDay] = useState(DAYS.includes(t) ? t : 'Senin')
  const [rows] = useTable('schedules', 'id')
  const [piket] = useTable('piket', 'id')
  const list = rows.filter(r => r.day === day)
  const duty = piket.filter(r => r.day === day)
  return (
    <>
      <div className="pv-tabs">
        {DAYS.map(d => (
          <button key={d} onClick={() => setDay(d)} className={`pv-tab${d === day ? ' on' : ''}`}>
            {d}{d === t && <i className="pv-today" title="Hari ini" />}
          </button>
        ))}
      </div>
      <div className="pv-grid3 stagger" key={day}>
        {list.map((r, i) => (
          <div key={r.id} className="pv-card pv-lesson" style={{ '--i': i }}>
            <span className="pv-num">{i + 1}</span>
            <div><h3>{r.subject}</h3>{r.teacher && <p>{r.teacher}</p>}</div>
          </div>
        ))}
        {!list.length && <Empty>Belum ada jadwal untuk hari ini.</Empty>}
      </div>
      <div className="pv-piket">
        <h3>Piket hari {day}</h3>
        <div className="pv-chips">
          {duty.map(n => <span key={n.id} className="pv-chip">{n.name}</span>)}
          {!duty.length && <Empty>Belum ada data piket.</Empty>}
        </div>
      </div>
    </>
  )
}

/* ---------- Carousel siswa ---------- */
function StudentsCarousel({ students }) {
  const n = students.length
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [paused, setPaused] = useState(false)
  const [touchX, setTouchX] = useState(null)

  const go = useCallback(d => { setDir(d); setI(v => (v + d + n) % n) }, [n])

  useEffect(() => {
    if (paused || n < 2) return
    const t = setInterval(() => go(1), 5000)
    return () => clearInterval(t)
  }, [paused, n, i, go])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  if (!n) return <Empty>Belum ada data siswa.</Empty>

  const s = students[i % n]
const socials = [
  ['Instagram', socialUrl('instagram', s.instagram)],
  ['TikTok', socialUrl('tiktok', s.tiktok)],
  ['YouTube', socialUrl('youtube', s.youtube)],
  ['GitHub', s.github_url],
  ['Portofolio', s.portfolio_url],
].filter(([, url]) => url)
  return (
    <div
      className="pv-car"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={e => setTouchX(e.touches[0].clientX)}
      onTouchEnd={e => {
        if (touchX === null) return
        const dx = e.changedTouches[0].clientX - touchX
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        setTouchX(null)
      }}
    >
      <div key={s.id} className="pv-slide slide-in" style={{ '--dx': `${dir * 60}px` }}>
        <div className="pv-col">
          <p className="pv-line"><b>Nama:</b> {s.name}</p>
          <p className="pv-line"><b>No Absen:</b> {s.absen}</p>
        </div>

        <div className="pv-photo">
          <span className="pv-halo" />
          <img
            src={s.photo_url || AVATAR}
            alt={s.name}
            onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = AVATAR }}
          />
        </div>

        <div className="pv-col">
          <div>
            <p className="pv-line"><b>Bio:</b> {!s.bio && '-'}</p>
            {s.bio && <p className="pv-bio">{s.bio}</p>}
          </div>
          <div>
  <p className="pv-line"><b>Sosial Media:</b> {!socials.length && '-'}</p>
  {socials.length > 0 && (
    <div className="pv-links-row">
      {socials.map(([label, url]) => <Pill key={label} href={url}>{label}</Pill>)}
    </div>
  )}
</div>
        </div>
      </div>

      <div className="pv-ctrl">
        <button className="pv-arrow" onClick={() => go(-1)} aria-label="Siswa sebelumnya">‹</button>
        <div className="pv-count">
          <b>{(i % n) + 1}</b> / {n}
          <span className="pv-bar"><i style={{ width: `${(((i % n) + 1) / n) * 100}%` }} /></span>
        </div>
        <button className="pv-arrow" onClick={() => go(1)} aria-label="Siswa berikutnya">›</button>
      </div>
    </div>
  )
}

/* ---------- Struktur organisasi ---------- */
function OrgCard({ s, depth = 0, hasKids }) {
  return (
    <div className={`org-card${hasKids ? ' has-kids' : ''}`} data-depth={depth} style={{ '--depth': depth }}>
      <span className="org-avatar">
        <img
          src={s.photo_url || AVATAR}
          alt={s.name || s.position}
          onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = AVATAR }}
        />
      </span>
      <span className="org-role">{s.position}</span>
      <p className={`org-name${s.name ? '' : ' empty'}`}>{s.name || 'Belum diisi'}</p>
    </div>
  )
}

const bySort = (a, b) => (a.sort ?? 0) - (b.sort ?? 0)

function OrgNode({ node, byParent, partners, depth = 0 }) {
  const mates = partners[node.id] || []
  const group = [node, ...mates]
  const kids = group.flatMap(g => byParent[g.id] || []).sort(bySort)
  return (
    <li>
      {mates.length ? (
        <div className={`org-pair${kids.length ? ' has-kids' : ''}`} data-depth={depth} style={{ '--depth': depth }}>
          {group.map(g => <OrgCard key={g.id} s={g} depth={depth} />)}
        </div>
      ) : (
        <OrgCard s={node} depth={depth} hasKids={kids.length > 0} />
      )}
      {kids.length > 0 && (
        <ul>{kids.map(k => <OrgNode key={k.id} node={k} byParent={byParent} partners={partners} depth={depth + 1} />)}</ul>
      )}
    </li>
  )
}

export function StructurePage() {
  const [rows] = useTable('structure', 'id')
  const byParent = {}
  const partners = {}
  rows.forEach(r => {
    if (r.partner_id) (partners[r.partner_id] ||= []).push(r)
    else (byParent[r.parent_id ?? 'root'] ||= []).push(r)
  })
  Object.values(byParent).forEach(a => a.sort(bySort))
  Object.values(partners).forEach(a => a.sort(bySort))
  const roots = byParent.root || []
  return (
    <Page>
      <div className="org-page">
        <header className="org-head">
          <span className="org-eyebrow">Kelas RPL</span>
          <h1 className="org-title">Struktur Organisasi</h1>
          <p className="org-sub">Susunan pengurus kelas dari wali kelas hingga seluruh jabatan.</p>
        </header>
        {roots.length ? (
          <>
            <div className="org-scroll">
              <div className="org-tree">
                <ul>{roots.map(r => <OrgNode key={r.id} node={r} byParent={byParent} partners={partners} />)}</ul>
              </div>
            </div>
            <p className="org-hint">Geser ke samping untuk melihat seluruh bagan →</p>
          </>
        ) : <Empty>Belum ada data struktur organisasi.</Empty>}
      </div>
    </Page>
  )
}
/* ---------- Blok yang dipakai di beranda dan halaman sendiri ---------- */
const More = ({ to }) => (
  <div className="pv-more"><Link to={to} className="pv-btn">Lihat semua →</Link></div>
)

function AboutBlock() {
  const [students] = useTable('students', 'absen')
  const [projects] = useTable('projects', 'id', false)
  const [photos] = useTable('gallery', 'id', false)
  return (
    <>
      <div className="pv-about">
        <p>Website ini merupakan website resmi jurusan Rekayasa Perangkat Lunak (RPL) yang dibuat sebagai media informasi, komunikasi, dan dokumentasi seluruh kegiatan. Website ini bertujuan untuk memudahkan siswa, guru, maupun masyarakat umum dalam memperoleh berbagai informasi terkait jurusan, mulai dari profil kelas, jadwal pelajaran, agenda kegiatan, materi pembelajaran, hingga dokumentasi berbagai aktivitas siswa.</p>
        <p>Selain itu, website ini juga menjadi wadah digital bagi siswa untuk berbagi informasi, menampilkan karya, serta mengabadikan berbagai momen dan pencapaian selama menempuh pendidikan. Dengan tampilan yang informatif dan mudah diakses, website ini diharapkan dapat menjadi pusat informasi sekaligus sarana untuk mempererat hubungan dan meningkatkan keterlibatan seluruh warga jurusan Rekayasa Perangkat Lunak.</p>
      </div>
      <div className="pv-stats stagger">
        {[[students.length, 'Siswa'], [projects.length, 'Project'], [photos.length, 'Foto']].map(([num, l], i) => (
          <div key={l} className="pv-stat" style={{ '--i': i }}><b>{num}</b><span>{l}</span></div>
        ))}
      </div>
    </>
  )
}

function NewsGrid({ limit }) {
  const [news] = useTable('announcements', 'created_at', false, limit)
  return (
    <div className="pv-grid3 stagger">
      {news.map((a, i) => (
        <article key={a.id} className="pv-card" style={{ '--i': i }}>
          <div className="pv-media">
            {a.image_url && <img src={a.image_url} alt={a.title} loading="lazy" />}
            <span className="pv-badge">{a.category}</span>
          </div>
          <div className="pv-body"><time>{tgl(a.created_at)}</time><h3>{a.title}</h3></div>
        </article>
      ))}
      {!news.length && <Empty>Belum ada berita.</Empty>}
    </div>
  )
}

function GalleryGrid({ limit }) {
  const [photos] = useTable('gallery', 'id', false, limit)
  return (
    <>
      <div className="pv-masonry stagger">
        {photos.map((g, i) => (
          <figure key={g.id} className="pv-shot" style={{ '--i': i }}>
            <img src={g.image_url} alt={g.caption} loading="lazy" />
            {g.caption && <figcaption>{g.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {!photos.length && <Empty>Belum ada foto.</Empty>}
    </>
  )
}

/* ---------- Halaman sendiri ---------- */
export const AboutPage = () => <Page><Section id="about" title="About"><AboutBlock /></Section></Page>
export const NewsPage = () => <Page><Section id="news" title="News"><NewsGrid /></Section></Page>
export const GalleryPage = () => <Page><Section id="gallery" title="Gallery"><GalleryGrid /></Section></Page>
export const SchedulePage = () => <Page><Section id="schedule" title="Schedule"><ScheduleBlock /></Section></Page>

export function StudentsPage() {
  const [students] = useTable('students', 'absen')
  return <Page><div className="pv-wrap"><StudentsCarousel students={students} /></div></Page>
}

export function ProjectsPage() {
  const [projects] = useTable('projects', 'id', false)
  return (
    <Page>
      <Section id="project" title="Project">
        <div className="pv-grid2 stagger">
          {projects.map((p, i) => (
            <article key={p.id} className="pv-card pv-proj" style={{ '--i': i }}>
              <div className="pv-media">{p.image_url && <img src={p.image_url} alt={p.title} loading="lazy" />}</div>
              <div className="pv-body">
                <h3>{p.title}</h3>
                <p className="pv-by">oleh {p.author}</p>
                <div className="pv-actions">
                  <Pill href={p.demo_url}>Live Demo</Pill>
                  <Pill href={p.github_url} ghost>Code</Pill>
                </div>
              </div>
            </article>
          ))}
          {!projects.length && <Empty>Belum ada project.</Empty>}
        </div>
      </Section>
    </Page>
  )
}

/* ---------- Halaman utama ---------- */
export function PublicHome() {
  return (
    <div className="pub pv-home">
      <section id="home" className="pv-hero">
        <div className="pv-hero-bg" style={{ backgroundImage: 'url(/hero.png)' }} />
        <div className="pv-hero-tint" />
        <div className="pv-hero-grid" />
        <span className="pv-orb o1" /><span className="pv-orb o2" /><span className="pv-orb o3" />
        <div className="pv-glow" />
        <div className="pv-hero-in">
          <h1 className="pv-h1">SISTEM<br />INFORMASI</h1>
          <p className="pv-sub">REKAYASA PERANGKAT LUNAK</p>
          <a href="#about" className="pv-cta">Selengkapnya ↓</a>
        </div>
        <div className="pv-curve" />
      </section>

      <Section id="about" title="About"><AboutBlock /></Section>
      <Section id="news" title="News"><NewsGrid limit={6} /><More to="/news" /></Section>
      <Section id="gallery" title="Gallery"><GalleryGrid limit={8} /><More to="/gallery" /></Section>
    </div>
  )
}
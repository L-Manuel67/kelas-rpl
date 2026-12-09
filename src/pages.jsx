import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Crud, ImageInput, supabase, useAuth, useTable, socialUrl } from './lib'


const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
const fmt = d => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
const Ext = ({ href, children }) => href && <a href={href} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand underline">{children}</a>

export function Dashboard() {
  const { profile, user, role } = useAuth()
  const [count, setCount] = useState(0)
  const [schedule] = useTable('schedules', 'start_time')
  const [news] = useTable('announcements', 'created_at', false, 3)
  const [tasks] = useTable('assignments', 'created_at', false, 3)
  const today = ['Minggu', ...DAYS, 'Sabtu'][new Date().getDay()]
  const todays = schedule.filter(s => s.day === today)

  useEffect(() => {
    supabase.from('students').select('*', { count: 'exact', head: true }).then(({ count }) => setCount(count ?? 0))
  }, [])

  return (
    <div>
      <section className="dx-hero">
        <div>
          <span className="dx-kicker">Dashboard</span>
          <h1>Halo, {profile?.name || (user ? 'teman' : 'pengunjung')}</h1>
          <p>Hari ini {today}, {fmt(new Date())}.</p>
        </div>
        {role && <span className="dx-role">{role}</span>}
      </section>

      <div className="dx-grid three">
        <div className="dx-panel dx-stat">
          <span className="dx-stat-label">Jumlah siswa</span>
          <p className="dx-stat-num">{count}</p>
        </div>
        <div className="dx-panel">
          <h2>Jadwal {today}</h2>
          {todays.map(s => (
            <div key={s.id} className="dx-row">
              {s.start_time && <span className="dx-time">{s.start_time.slice(0, 5)}–{s.end_time?.slice(0, 5)}</span>}
              <b>{s.subject}</b>
              {s.teacher && <small>{s.teacher}</small>}
            </div>
          ))}
          {!todays.length && <p className="dx-none">Tidak ada pelajaran hari ini.</p>}
        </div>
      </div>

      <div className="dx-grid two">
        <div className="dx-panel">
          <h2>Pengumuman terbaru</h2>
          {news.map(n => (
            <div key={n.id} className="dx-row"><span className="badge">{n.category}</span><span>{n.title}</span></div>
          ))}
          {!news.length && <p className="dx-none">Belum ada pengumuman.</p>}
          <Link to="/pengumuman" className="dx-more">Lihat semua →</Link>
        </div>
        <div className="dx-panel">
          <h2>Tugas terbaru</h2>
          {tasks.map(t => (
            <div key={t.id} className="dx-row"><span>{t.title}</span><small>deadline {t.deadline ? fmt(t.deadline) : '-'}</small></div>
          ))}
          {!tasks.length && <p className="dx-none">Belum ada tugas.</p>}
          <Link to="/tugas" className="dx-more">Lihat semua →</Link>
        </div>
      </div>
    </div>
  )
}

export function Students() {
  const [accounts] = useTable('profiles', 'name')

  const fields = [
    {
      name: 'user_id',
      label: 'Akun login siswa',
      options: [
        { value: '', label: '(belum dihubungkan ke akun)' },
        ...accounts.map(a => ({
          value: a.id,
          label: a.name || 'Tanpa nama'
        }))
      ],
      optional: true
    },
    { name: 'absen', label: 'Nomor absen', type: 'number' },
    { name: 'name', label: 'Nama lengkap' },
    { name: 'photo_url', label: 'Foto', image: true, optional: true },
    { name: 'interests', label: 'Minat', optional: true },
    { name: 'skills', label: 'Keahlian', optional: true },
    { name: 'instagram', label: 'Instagram (username atau link)', optional: true },
    { name: 'tiktok', label: 'TikTok (username atau link)', optional: true },
    { name: 'youtube', label: 'YouTube (username atau link)', optional: true },
    { name: 'github_url', label: 'Link GitHub', optional: true },
    { name: 'portfolio_url', label: 'Link portofolio', optional: true },
    { name: 'bio', label: 'Biodata singkat', type: 'textarea', optional: true },
  ]

  return (
    <Crud table="students" title="Data Siswa" fields={fields} order="absen">
      {s => (
        <div className="flex gap-3">
          <img src={s.photo_url || '/avatar.png'} alt={s.name} className="size-14 rounded-full bg-ink/10 object-cover" />
          <div className="min-w-0">
            <p className="font-bold">{s.absen}. {s.name}</p>
            {s.user_id && <span className="badge">Akun terhubung</span>}
            <p className="text-sm text-ink/70">{s.bio}</p>
            {s.interests && <p className="text-xs">Minat: {s.interests}</p>}
            {s.skills && <p className="text-xs">Keahlian: {s.skills}</p>}
            <div className="mt-1 flex flex-wrap gap-3">
              <Ext href={socialUrl('instagram', s.instagram)}>Instagram</Ext>
              <Ext href={socialUrl('tiktok', s.tiktok)}>TikTok</Ext>
              <Ext href={socialUrl('youtube', s.youtube)}>YouTube</Ext>
              <Ext href={s.github_url}>GitHub</Ext>
              <Ext href={s.portfolio_url}>Portofolio</Ext>
            </div>
          </div>
        </div>
      )}
    </Crud>
  )
}

function Piket({ day }) {
  const { role } = useAuth()
  const [rows, load] = useTable('piket', 'id')
  const names = rows.filter(r => r.day === day)
  async function add(e) {
    e.preventDefault()
    const name = new FormData(e.target).get('name')
    const { error } = await supabase.from('piket').insert({ day, name })
    if (error) alert(error.message); else { e.target.reset(); load() }
  }
  async function del(id) { await supabase.from('piket').delete().eq('id', id); load() }
  return (
    <div className="mb-8 overflow-hidden rounded-2xl bg-linear-to-br from-ink to-[#14463f] p-5 text-white shadow-lg shadow-ink/20">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold">Piket hari {day}</h2>
        <span className="rounded-full bg-sun px-3 py-0.5 text-xs font-bold text-ink">{names.length} orang</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {names.map(n => (
          <span key={n.id} className="flex items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3 text-sm backdrop-blur">
            <span className="grid size-6 place-items-center rounded-full bg-sun text-xs font-bold text-ink">{n.name[0]}</span>
            {n.name}
            {role === 'admin' && <button onClick={() => del(n.id)} aria-label="Hapus" className="text-white/50 hover:text-red-400">×</button>}
          </span>
        ))}
        {!names.length && <p className="text-sm text-white/60">Belum ada data piket.</p>}
      </div>
      {role === 'admin' && (
        <form onSubmit={add} className="mt-4 flex max-w-xs gap-2">
          <input name="name" required placeholder="Tambah nama piket" className="input !border-white/20 !bg-white/10 !text-white placeholder:!text-white/50" />
          <button className="btn !bg-sun !text-ink">+</button>
        </form>
      )}
    </div>
  )
}
const PROFILE_FIELDS = [
  ['interests', 'Minat'],
  ['skills', 'Keahlian'],
  ['instagram', 'Instagram (username atau link)'],
  ['tiktok', 'TikTok (username atau link)'],
  ['youtube', 'YouTube (username atau link)'],
  ['github_url', 'Link GitHub'],
  ['portfolio_url', 'Link portofolio'],
]
const EDITABLE = [...PROFILE_FIELDS.map(([n]) => n), 'bio']

export function Profile() {
  const { user } = useAuth()
  const [row, setRow] = useState(undefined)
  const [photo, setPhoto] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!user) return
    supabase.from('students').select('*').eq('user_id', user.id).maybeSingle()
      .then(({ data }) => { setRow(data ?? null); setPhoto(data?.photo_url ?? '') })
  }, [user])

  async function save(e) {
    e.preventDefault()
    const fd = new FormData(e.target)
    const values = Object.fromEntries(EDITABLE.map(n => [n, String(fd.get(n) || '').trim() || null]))
    values.photo_url = photo || null
    setBusy(true); setMsg(null)
    const { data, error } = await supabase.from('students').update(values).eq('id', row.id).select().single()
    setBusy(false)
    if (error) return setMsg({ type: 'error', text: 'Gagal menyimpan: ' + error.message })
    setRow(data)
    setMsg({ type: 'ok', text: 'Profil berhasil disimpan.' })
  }

  if (row === undefined) return <p className="text-sm text-ink/60">Memuat…</p>
  if (!row) return (
    <section>
      <div className="dx-pagehead"><div><h1>Profil Saya</h1></div></div>
      <div className="dx-empty">Akunmu belum terhubung ke data siswa. Minta admin menghubungkannya lewat menu Data Siswa.</div>
    </section>
  )
  return (
    <section>
      <div className="dx-pagehead">
        <div><h1>Profil Saya</h1><p>Isi dan ubah profilmu sendiri. Data ini tampil di halaman Daftar Siswa.</p></div>
      </div>
      <div className="dx-prof">
        <div className="card dx-prof-card">
          <img className="dx-prof-photo" src={photo || '/avatar.png'} alt={row.name}
            onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = '/avatar.png' }} />
          <p className="dx-prof-name">{row.name}</p>
          <p className="dx-prof-meta">No. absen {row.absen}</p>
          <div className="mt-4 grid justify-items-center gap-2">
            <ImageInput value="" onChange={setPhoto} folder="students" />
            {photo && <button type="button" className="dx-prof-del" onClick={() => setPhoto('')}>Hapus foto</button>}
          </div>
          <p className="dx-prof-note">Nama dan nomor absen diatur oleh admin. Foto baru baru tersimpan setelah kamu menekan Simpan profil.</p>
        </div>

        <form onSubmit={save} className="card grid gap-3 sm:grid-cols-2">
          {PROFILE_FIELDS.map(([name, label]) => (
            <label key={name} className="dx-field">
              {label}
              <input name={name} defaultValue={row[name] ?? ''} className="input" />
            </label>
          ))}
          <label className="dx-field sm:col-span-2">
            Biodata singkat
            <textarea name="bio" rows={4} defaultValue={row.bio ?? ''} className="input" />
          </label>
          {msg && <p className={`dx-msg ${msg.type} sm:col-span-2`} role="alert">{msg.text}</p>}
          <button className="btn sm:col-span-2" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan profil'}</button>
        </form>
      </div>
    </section>
  )
}
export function Schedule() {
  const todayName = ['Minggu', ...DAYS, 'Sabtu'][new Date().getDay()]
  const [day, setDay] = useState(DAYS.includes(todayName) ? todayName : 'Senin')
  const fields = [
    { name: 'day', label: 'Hari', options: DAYS }, { name: 'subject', label: 'Mata pelajaran' },
    { name: 'teacher', label: 'Nama guru', optional: true }, { name: 'start_time', label: 'Mulai', type: 'time', optional: true },
    { name: 'end_time', label: 'Selesai', type: 'time', optional: true },
  ]
  const head = (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        {DAYS.map(d => (
          <button key={d} onClick={() => setDay(d)}
            className={`relative rounded-full px-5 py-2 text-sm font-semibold transition ${d === day ? 'bg-brand text-white shadow-lg shadow-brand/30' : 'bg-white text-ink/70 hover:bg-brand/10'}`}>
            {d}
            {d === todayName && <span className="absolute -right-1 -top-1 size-3 rounded-full bg-sun ring-2 ring-paper" title="Hari ini" />}
          </button>
        ))}
      </div>
      <Piket day={day} />
      <h2 className="mb-4 text-xl font-bold">Mata pelajaran · {day}</h2>
    </>
  )
  return (
    <Crud table="schedules" title="Jadwal Pelajaran" fields={fields} order="id" filter={r => r.day === day} header={head}>
      {(r, i) => (
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-linear-to-br from-brand to-teal-400 font-display text-xl font-bold text-white shadow-lg shadow-brand/30">{i + 1}</span>
          <div className="min-w-0 pr-8">
            <p className="text-[11px] font-bold uppercase tracking-widest text-brand">Jam ke-{i + 1}</p>
            <h3 className="font-bold leading-snug">{r.subject}</h3>
            {r.teacher && <p className="mt-0.5 text-sm text-ink/60">{r.teacher}</p>}
            {r.start_time && <p className="mt-1 inline-block rounded-md bg-sun/25 px-2 py-0.5 font-mono text-xs">{r.start_time.slice(0, 5)} – {r.end_time?.slice(0, 5)}</p>}
          </div>
        </div>
      )}
    </Crud>
  )
}

/* ---------- 4. Pengumuman ---------- */
export function Announcements() {
  const fields = [
  { name: 'title', label: 'Judul' },
  { name: 'category', label: 'Kategori', options: ['Informasi Kelas', 'Informasi Guru', 'Perubahan Jadwal', 'Agenda Kegiatan'] },
  { name: 'image_url', label: 'Ilustrasi gambar', image: true, optional: true },
  { name: 'body', label: 'Isi pengumuman', type: 'textarea' },
]
  return (
    <Crud table="announcements" title="Pengumuman" fields={fields} roles={['admin', 'ketua']} order="created_at" asc={false}>
      {a => <>{a.image_url && <img src={a.image_url} alt={a.title} className="mb-2 aspect-video w-full rounded-lg object-cover" />}<span className="badge">{a.category}</span><h2 className="mt-1 font-bold">{a.title}</h2><p className="text-sm">{a.body}</p><p className="mt-2 text-xs text-ink/60">Dipublikasikan {fmt(a.created_at)}</p></>}
    </Crud>
  )
}

/* ---------- 5. Materi Pembelajaran ---------- */
export function Materials() {
  const cats = ['HTML', 'CSS', 'JavaScript', 'PHP & MySQL', 'UI/UX Design']
  const fields = [{ name: 'category', label: 'Kategori', options: cats }, { name: 'title', label: 'Judul materi' }, { name: 'url', label: 'Link materi (opsional)', optional: true }, { name: 'description', label: 'Deskripsi', type: 'textarea', optional: true }]
  const [cat, setCat] = useState('Semua')
  const tabs = (
    <div className="mb-4 flex flex-wrap gap-2">
      {['Semua', ...cats].map(c => <button key={c} onClick={() => setCat(c)} className={`rounded-lg px-3 py-1.5 text-sm ${c === cat ? 'bg-brand font-semibold text-white' : 'bg-white'}`}>{c}</button>)}
    </div>
  )
  return (
    <Crud table="materials" title="Materi Pembelajaran" fields={fields} order="category" filter={r => cat === 'Semua' || r.category === cat} header={tabs}>
      {m => <><span className="badge">{m.category}</span><h2 className="mt-1 font-bold">{m.title}</h2><p className="text-sm">{m.description}</p><Ext href={m.url}>Buka materi</Ext></>}
    </Crud>
  )
}

/* ---------- 6. Tugas Kelas ---------- */
function Submit({ a }) {
  const { user } = useAuth()
  const [sub, setSub] = useState(null)
  const load = () => user && supabase.from('submissions').select('*').eq('assignment_id', a.id).eq('user_id', user.id).maybeSingle().then(({ data }) => setSub(data))
  useEffect(() => { load() }, [user])
  if (!user) return <p className="mt-2 text-xs text-ink/60">Masuk lewat Pengaturan untuk mengumpulkan.</p>
  async function send(e) {
    e.preventDefault()
    const link_url = new FormData(e.target).get('link')
    const { error } = await supabase.from('submissions').upsert({ assignment_id: a.id, user_id: user.id, link_url }, { onConflict: 'assignment_id,user_id' })
    if (error) alert(error.message); else load()
  }
  return (
    <form onSubmit={send} className="mt-3 grid gap-2">
      <input name="link" required defaultValue={sub?.link_url} placeholder="Link file atau repositori" className="input" />
      <div className="flex items-center justify-between"><button className="btn">{sub ? 'Perbarui' : 'Kumpulkan'}</button>
        <span className="badge">{sub ? 'Sudah dikumpulkan' : 'Belum dikumpulkan'}</span></div>
    </form>
  )
}
export function Assignments() {
  const fields = [{ name: 'title', label: 'Judul tugas' }, { name: 'deadline', label: 'Deadline', type: 'datetime-local' }, { name: 'description', label: 'Deskripsi', type: 'textarea' }]
  return (
    <Crud table="assignments" title="Tugas Kelas" fields={fields} order="created_at" asc={false}>
      {a => <><h2 className="font-bold">{a.title}</h2><p className="text-sm">{a.description}</p><p className="mt-1 text-xs text-ink/60">Deadline: {a.deadline ? fmt(a.deadline) : '-'}</p><Submit a={a} /></>}
    </Crud>
  )
}

/* ---------- 7. Project Showcase ---------- */
export function Projects() {
  const fields = [{ name: 'title', label: 'Nama proyek' }, { name: 'author', label: 'Nama pembuat' }, { name: 'image_url', label: 'Screenshot', image: true, optional: true }, { name: 'demo_url', label: 'Link demo (opsional)', optional: true }, { name: 'github_url', label: 'Link GitHub (opsional)', optional: true }, { name: 'description', label: 'Deskripsi', type: 'textarea' }]
  return (
    <Crud table="projects" title="Project Showcase" fields={fields} roles={['admin', 'siswa']} withUser order="id" asc={false}>
      {p => <>
        {p.image_url && <img src={p.image_url} alt={p.title} className="mb-2 aspect-video w-full rounded-lg object-cover" />}
        <h2 className="font-bold">{p.title}</h2><p className="text-xs text-ink/60">oleh {p.author}</p><p className="text-sm">{p.description}</p>
        <div className="mt-1 flex gap-3"><Ext href={p.demo_url}>Demo</Ext><Ext href={p.github_url}>GitHub</Ext></div></>}
    </Crud>
  )
}

/* ---------- 8. Galeri Kelas ---------- */
export function Gallery() {
  const fields = [{ name: 'album', label: 'Album', options: ['Kegiatan', 'Praktik', 'Kebersamaan', 'Kenangan'] }, { name: 'caption', label: 'Keterangan' }, { name: 'image_url', label: 'Foto', image: true }]
  const [album, setAlbum] = useState('Semua')
  const tabs = (
    <div className="mb-4 flex flex-wrap gap-2">
      {['Semua', 'Kegiatan', 'Praktik', 'Kebersamaan', 'Kenangan'].map(c => <button key={c} onClick={() => setAlbum(c)} className={`rounded-lg px-3 py-1.5 text-sm ${c === album ? 'bg-brand font-semibold text-white' : 'bg-white'}`}>{c}</button>)}
    </div>
  )
  return (
    <Crud table="gallery" title="Galeri Kelas" fields={fields} order="id" asc={false} filter={r => album === 'Semua' || r.album === album} header={tabs}>
      {g => <><img src={g.image_url} alt={g.caption} className="mb-2 w-full rounded-lg" /><span className="badge">{g.album}</span><p className="text-sm">{g.caption}</p></>}
    </Crud>
  )
}
export function Structure() {
  const [all, reloadAll] = useTable('structure', 'id')
  const parents = [{ value: '', label: '(paling atas, tanpa atasan)' }, ...all.map(r => ({ value: r.id, label: r.position }))]
  const people = [{ value: '', label: '(tidak ada)' }, ...all.map(r => ({ value: r.id, label: r.position }))]
  const fields = [
    { name: 'position', label: 'Jabatan (mis. Ketua Kelas)' },
    { name: 'name', label: 'Nama (boleh dikosongkan)', optional: true },
    { name: 'parent_id', label: 'Atasan langsung', options: parents, optional: true },
    { name: 'partner_id', label: 'Sejajar dengan (mis. Wakil → pilih Ketua Kelas)', options: people, optional: true },
    { name: 'sort', label: 'Urutan di antara jabatan setingkat (1, 2, …)', type: 'number', optional: true },
    { name: 'photo_url', label: 'Foto', image: true, optional: true },
  ]
  return (
    <Crud table="structure" title="Struktur Organisasi" fields={fields} order="id" onChange={reloadAll}>
      {s => {
        const atasan = all.find(p => p.id === s.parent_id)
        const mate = all.find(p => p.id === s.partner_id)
        return (
          <div className="flex items-center gap-3">
            <img src={s.photo_url || '/avatar.png'} alt={s.name || s.position} className="size-14 rounded-full bg-ink/10 object-cover" />
            <div className="min-w-0 pr-16">
              <p className="text-xs font-bold uppercase text-brand">{s.position}</p>
              <p className="font-bold">{s.name || '(belum diisi)'}</p>
              <p className="text-xs text-ink/60">
                {mate ? `Sejajar dengan ${mate.position}` : `Atasan: ${atasan?.position || '-'}`} · urutan {s.sort ?? 0}
              </p>
            </div>
          </div>
        )
      }}
    </Crud>
  )
}
const Svg = ({ children }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
const MailIcon = () => <Svg><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 7l-10 6L2 7" /></Svg>
const LockIcon = () => <Svg><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></Svg>
const UserIcon = () => <Svg><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Svg>
const EyeIcon = ({ off }) => (
  <Svg>
    {off ? (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <path d="M1 1l22 22" />
      </>
    ) : (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    )}
  </Svg>
)
const authError = m =>
  /invalid login/i.test(m) ? 'Email atau kata sandi salah.'
  : /email not confirmed/i.test(m) ? 'Email belum diverifikasi. Cek kotak masuk emailmu.'
  : m

export function Settings() {
  const { user, profile, setProfile, role } = useAuth()
  const [mode] = useState('masuk')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const [msg, setMsg] = useState(null)

  async function auth(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    setBusy(true); setMsg(null)
    const { error } = mode === 'masuk'
      ? await supabase.auth.signInWithPassword({ email: f.email, password: f.password })
      : await supabase.auth.signUp({ email: f.email, password: f.password, options: { data: { name: f.name } } })
    setBusy(false)
    if (error) setMsg({ type: 'error', text: authError(error.message) })
    else if (mode === 'daftar') setMsg({ type: 'ok', text: 'Akun dibuat. Cek email jika perlu verifikasi.' })
  }
  async function save(e) {
    e.preventDefault()
    const name = new FormData(e.target).get('name')
    const { data } = await supabase.from('profiles').update({ name }).eq('id', user.id).select().single()
    if (data) setProfile(data)
  }

  if (!user) return (
    <section className="lg-page">
      <span className="lg-orb a" /><span className="lg-orb b" />
      <div className="lg-card">
        <div className="lg-logo">
          RPL
          <img src="/logo.png" alt="" onError={e => { e.currentTarget.style.display = 'none' }} />
        </div>
        <h1 className="lg-title">{mode === 'masuk' ? 'Selamat datang' : 'Buat akun'}</h1>
        <p className="lg-sub">{mode === 'masuk' ? 'Masuk untuk mengelola data dan materi kelas RPL.' : 'Daftar untuk bergabung dengan kelas RPL.'}</p>
        <form onSubmit={auth} className="lg-form">
          {mode === 'daftar' && (
            <label className="lg-field">
              <span className="lg-label">Nama lengkap</span>
              <span className="lg-box"><UserIcon /><input name="name" required placeholder="Nama lengkap" autoComplete="name" /></span>
            </label>
          )}
          <label className="lg-field">
            <span className="lg-label">Email</span>
            <span className="lg-box"><MailIcon /><input name="email" type="email" required placeholder="nama@email.com" autoComplete="email" /></span>
          </label>
          <label className="lg-field">
            <span className="lg-label">Kata sandi</span>
            <span className="lg-box">
              <LockIcon />
              <input name="password" type={show ? 'text' : 'password'} minLength={6} required placeholder="Minimal 6 karakter" autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'} />
              <button type="button" className="lg-eye" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                <EyeIcon off={show} />
              </button>
            </span>
          </label>
          {msg && <p className={`lg-msg ${msg.type}`} role="alert">{msg.text}</p>}
          <button className="lg-submit" disabled={busy}>{busy ? 'Memproses…' : mode === 'masuk' ? 'Masuk' : 'Daftar'}</button>
        </form>
        <Link to="/" className="lg-back">← Kembali ke beranda</Link>
      </div>
    </section>
  )
  return (
    <form onSubmit={save} className="card grid max-w-sm gap-3">
      <h1 className="text-2xl font-bold">Pengaturan</h1>
      <p className="text-sm text-ink/70">{user.email} · peran: <span className="badge">{role}</span></p>
      <input name="name" defaultValue={profile?.name} placeholder="Nama" className="input" />
      <button className="btn">Simpan perubahan</button>
      <button type="button" className="text-sm text-red-600 underline" onClick={() => supabase.auth.signOut()}>Keluar</button>
    </form>
  )
}

/* ---------- Beranda publik ---------- */
const Head = ({ title, to }) => (
  <div className="mb-4 flex items-end justify-between">
    <h2 className="text-2xl font-bold">{title}</h2>
    <Link to={to} className="text-sm font-semibold text-brand underline">Lihat semua</Link>
  </div>
)
export function Home() {
  const [count, setCount] = useState(0)
  const [news] = useTable('announcements', 'created_at', false, 3)
  const [projects] = useTable('projects', 'id', false, 3)
  const [photos] = useTable('gallery', 'id', false, 4)
  useEffect(() => {
  supabase.from('students').select('*', { count: 'exact', head: true })
    .then(({ count, error }) => {
      console.log('students:', count, error)
      setCount(count ?? 0)
    })
}, [])
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="-mx-4 -mt-4 sm:-mx-6 sm:-mt-6">
      <section className="relative overflow-hidden bg-ink px-6 py-20 text-white sm:py-32">
        <div className="grid-bg absolute inset-0" />
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-brand/50 blur-3xl" />
        <div className="absolute -bottom-32 left-10 size-80 rounded-full bg-sun/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <span className="fade-up inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs backdrop-blur">
            <span className="size-2 rounded-full bg-sun" />Rekayasa Perangkat Lunak
          </span>
          <h1 className="fade-up d1 mt-6 max-w-3xl text-5xl font-extrabold leading-[1.05] sm:text-7xl">
            Kami belajar <span className="bg-linear-to-r from-sun to-teal-300 bg-clip-text text-transparent">membangun</span> perangkat lunak.
          </h1>
          <p className="fade-up d2 mt-5 max-w-xl text-lg text-white/70">
            Jadwal, pengumuman, proyek, dan dokumentasi kegiatan kelas, semuanya ada di sini.
          </p>
          <div className="fade-up d3 mt-8 flex flex-wrap gap-3">
            <Link to="/project" className="rounded-full bg-sun px-6 py-3 font-semibold text-ink transition hover:brightness-110">Lihat proyek kami</Link>
            <Link to="/masuk" className="rounded-full border border-white/25 px-6 py-3 font-semibold backdrop-blur transition hover:bg-white/10">Masuk anggota</Link>
          </div>
          <div className="fade-up d3 mt-14 grid max-w-md grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <p className="font-display text-4xl font-bold text-sun">{count}</p><p className="text-sm text-white/60">Siswa</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <p className="font-display text-lg font-bold leading-tight">{today}</p><p className="text-sm text-white/60">Hari ini</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-16 px-4 py-16 sm:px-6">
        <section>
          <Head title="Pengumuman terbaru" to="/pengumuman" />
          <div className="grid gap-5 md:grid-cols-3">
            {news.map(a => (
              <article key={a.id} className="card">
                <span className="badge">{a.category}</span>
                <h3 className="mt-3 text-lg font-bold leading-snug">{a.title}</h3>
                <p className="mt-1 line-clamp-3 text-sm text-ink/70">{a.body}</p>
                <p className="mt-4 text-xs text-ink/50">{fmt(a.created_at)}</p>
              </article>
            ))}
            {!news.length && <p className="text-sm text-ink/60">Belum ada pengumuman.</p>}
          </div>
        </section>

        <section>
          <Head title="Proyek siswa" to="/project" />
          <div className="grid gap-5 md:grid-cols-3">
            {projects.map(p => (
              <article key={p.id} className="card group overflow-hidden !p-0">
                <div className="aspect-video overflow-hidden bg-ink/5">
                  {p.image_url && <img src={p.image_url} alt={p.title} className="size-full object-cover transition duration-500 group-hover:scale-105" />}
                </div>
                <div className="p-5">
                  <h3 className="font-bold">{p.title}</h3>
                  <p className="mb-2 text-xs text-ink/50">oleh {p.author}</p>
                  <Ext href={p.demo_url}>Lihat demo →</Ext>
                </div>
              </article>
            ))}
            {!projects.length && <p className="text-sm text-ink/60">Belum ada proyek.</p>}
          </div>
        </section>

        <section>
          <Head title="Galeri" to="/galeri" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {photos.map(g => (
              <div key={g.id} className="group aspect-square overflow-hidden rounded-2xl shadow-sm">
                <img src={g.image_url} alt={g.caption} className="size-full object-cover transition duration-500 group-hover:scale-110" />
              </div>
            ))}
            {!photos.length && <p className="text-sm text-ink/60">Belum ada foto.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}
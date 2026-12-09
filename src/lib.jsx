import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

/* ---------- Auth & role ---------- */
const Ctx = createContext({})
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); setLoading(false) })
    const { data } = supabase.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) return setProfile(null)
    supabase.from('profiles').select('*').eq('id', user.id).single()
      .then(({ data }) => setProfile(data))
  }, [user])

  return <Ctx.Provider value={{ user, profile, setProfile, loading, role: profile?.role }}>{children}</Ctx.Provider>
}

/* ---------- Data hook ---------- */
export function useTable(table, order = 'id', asc = true, limit) {
  const [rows, setRows] = useState([])
  const load = useCallback(async () => {
    let q = supabase.from(table).select('*').order(order, { ascending: asc })
    if (limit) q = q.limit(limit)
    const { data } = await q
    setRows(data ?? [])
  }, [table, order, asc, limit])
  useEffect(() => { load() }, [load])
  return [rows, load]
}

/* ---------- Upload gambar ---------- */
export async function uploadImage(file, folder = 'misc') {
  const ext = file.name.split('.').pop()
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('uploads').upload(path, file)
  if (error) throw error
  return supabase.storage.from('uploads').getPublicUrl(path).data.publicUrl
}

export function ImageInput({ value, onChange, folder }) {
  const [busy, setBusy] = useState(false)
  async function pick(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    try { onChange(await uploadImage(file, folder)) }
    catch (err) { alert(err.message) }
    finally { setBusy(false) }
  }
  return (
    <div className="flex items-center gap-3">
      {value && <img src={value} alt="" className="size-12 rounded object-cover" />}
      <input type="file" accept="image/*" onChange={pick} />
      {busy && <span className="text-sm">Mengunggah…</span>}
    </div>
  )
}

// Menyimpan URL hasil upload di input tersembunyi, supaya ikut terkirim bersama FormData
function ImageField({ name, folder, initial = '', optional }) {
  const [url, setUrl] = useState(initial)
  return (
    <>
      <input type="hidden" name={name} value={url} />
      <ImageInput value={url} onChange={setUrl} folder={folder} />
      {url && optional && (
        <button type="button" onClick={() => setUrl('')} className="mt-1 text-xs text-red-600 underline">Hapus foto</button>
      )}
    </>
  )
}

// datetime-local butuh format "YYYY-MM-DDTHH:mm" dalam waktu lokal
const toLocal = v => {
  if (!v) return ''
  const d = new Date(v)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

/* ---------- Generic list + form (CRUD) ---------- */
export function Crud({ table, title, fields, roles = ['admin'], order = 'id', asc = true, filter, withUser, header, onChange, children }) {
  const { role, user } = useAuth()
  const [rows, load] = useTable(table, order, asc)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const can = roles.includes(role)
  const canModify = r => can && (role === 'admin' || r.user_id === user.id || !r.user_id)

  function close() { setOpen(false); setEditing(null) }
  function startEdit(r) { setEditing(r); setOpen(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  async function submit(e) {
    e.preventDefault()
    const form = e.target
    const fd = new FormData(form)
    const values = editing
      ? Object.fromEntries(fields.map(f => [f.name, fd.get(f.name) || null]))
      : Object.fromEntries([...fd].filter(([, v]) => v !== ''))
    const missing = fields.find(f => f.image && !f.optional && !values[f.name])
    if (missing) return alert(`${missing.label} belum diunggah`)

    if (editing) {
      const { data, error } = await supabase.from(table).update(values).eq('id', editing.id).select()
      if (error) return alert(error.message)
      if (!data?.length) return alert('Perubahan tidak tersimpan: kamu tidak punya izin mengubah data ini.')
    } else {
      if (withUser) values.user_id = user.id
      const { error } = await supabase.from(table).insert(values)
      if (error) return alert(error.message)
    }
    form.reset(); close(); load(); onChange?.()
  }

  async function remove(id) {
    if (!confirm('Hapus data ini?')) return
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) alert(error.message); else { load(); onChange?.() }
  }

  const shown = filter ? rows.filter(filter) : rows
  return (
    <section>
      <div className="dx-pagehead">
        <div>
          <h1>{title}</h1>
          <p>{shown.length} data</p>
        </div>
        {can && <button className="btn" onClick={() => (open ? close() : setOpen(true))}>{open ? 'Batal' : '+ Tambah data'}</button>}
      </div>
      {header}
      {open && (
        <form key={editing?.id ?? 'baru'} onSubmit={submit} className="card mb-4 grid gap-3 sm:grid-cols-2">
          {editing && <p className="font-bold sm:col-span-2">Edit data</p>}
          {fields.map(f => {
            const initial = editing?.[f.name]
            if (f.image) return (
              <div key={f.name} className="sm:col-span-2">
                <p className="mb-1 text-sm text-ink/70">{f.label}{f.optional ? ' (opsional)' : ''}</p>
                <ImageField name={f.name} folder={table} initial={initial ?? ''} optional={f.optional} />
              </div>
            )
            const common = { name: f.name, placeholder: f.label, 'aria-label': f.label, required: !f.optional, className: 'input' + (f.type === 'textarea' ? ' sm:col-span-2' : '') }
            if (f.type === 'textarea') return <textarea key={f.name} rows={3} defaultValue={initial ?? ''} {...common} />
            if (f.options) {
              const opts = f.options.map(o => (typeof o === 'object' ? o : { value: o, label: o }))
              return (
                <select key={f.name} defaultValue={initial ?? opts[0].value} {...common}>
                  {opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              )
            }
            const val = f.type === 'datetime-local' ? toLocal(initial) : (initial ?? '')
            return <input key={f.name} type={f.type || 'text'} defaultValue={val} {...common} />
          })}
          <button className="btn sm:col-span-2">{editing ? 'Simpan perubahan' : 'Simpan'}</button>
        </form>
      )}
      {shown.length === 0 && <div className="dx-empty">Belum ada data.</div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((r, i) => (
          <div key={r.id} className="card">
            {children(r, i)}
            {canModify(r) && (
              <div className="dx-acts">
                <button onClick={() => startEdit(r)} className="edit">Edit</button>
                <button onClick={() => remove(r.id)} className="del">Hapus</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
// Mengubah username (mis. "@lingga") atau link menjadi URL profil
export const socialUrl = (kind, v) => {
  if (!v) return ''
  const s = String(v).trim()
  if (/^https?:\/\//i.test(s)) return s
  if (/(^www\.|instagram\.com|tiktok\.com|youtube\.com|youtu\.be)/i.test(s)) return 'https://' + s
  const u = s.replace(/^@/, '')
  return {
    instagram: `https://instagram.com/${u}`,
    tiktok: `https://www.tiktok.com/@${u}`,
    youtube: `https://youtube.com/@${u}`,
  }[kind] || s
}
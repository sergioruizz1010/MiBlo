import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  ArrowDownLeft, ArrowUpRight, CalendarDays, Check, CheckCircle2, ChevronDown,
  CircleHelp, Compass, CreditCard, Flag, Heart, LayoutDashboard, ListTodo,
  LogOut, Menu, Plus, Search, Settings, Sparkles, Target, Trash2, TrendingUp,
  Wallet, X, Plane, Repeat2, LockKeyhole, Mail, Eye, EyeOff
} from 'lucide-react'

const supabase = createClient(
  'https://hzpswdvfuqgcvvfmphww.supabase.co',
  'sb_publishable_Ko0W35AGFtbhBJTU1uDzcQ_aDT17a_7'
)

const sections = [
  { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tareas', icon: ListTodo },
  { id: 'habits', label: 'Hábitos', icon: Repeat2 },
  { id: 'goals', label: 'Objetivos', icon: Target },
  { id: 'savings_transactions', label: 'Ahorros', icon: Wallet },
  { id: 'trips', label: 'Viajes', icon: Plane },
  { id: 'wishlist_items', label: 'Wishlist', icon: Heart },
  { id: 'calendar_events', label: 'Calendario', icon: CalendarDays },
]

const configs = {
  tasks: { title: 'Mis tareas', subtitle: 'Un paso cada vez. Tú puedes.', table: 'tasks', singular: 'tarea', fields: [
    { name: 'title', label: '¿Qué tienes que hacer?', required: true },
    { name: 'due_at', label: 'Fecha límite', type: 'date' },
    { name: 'priority', label: 'Prioridad', type: 'select', options: [['low','Baja'],['normal','Normal'],['high','Alta']] },
    { name: 'notes', label: 'Notas', type: 'textarea' },
  ]},
  habits: { title: 'Mis hábitos', subtitle: 'Los pequeños pasos también cuentan.', table: 'habits', singular: 'hábito', fields: [
    { name: 'title', label: 'Nombre del hábito', required: true },
    { name: 'color', label: 'Color', type: 'select', options: [['lilac','Lila'],['pink','Rosa'],['blue','Azul'],['mint','Menta']] },
  ]},
  goals: { title: 'Mis objetivos', subtitle: 'Ideas grandes, pasos pequeños.', table: 'goals', singular: 'objetivo', fields: [
    { name: 'title', label: '¿Qué quieres conseguir?', required: true },
    { name: 'target_date', label: 'Fecha objetivo', type: 'date' },
    { name: 'details', label: 'Detalles', type: 'textarea' },
  ]},
  savings_transactions: { title: 'Mis ahorros', subtitle: 'Controla lo que entra y lo que sale.', table: 'savings_transactions', singular: 'movimiento', fields: [
    { name: 'label', label: 'Concepto', required: true },
    { name: 'amount', label: 'Cantidad (€)', type: 'number', required: true, min: '0.01', step: '0.01' },
    { name: 'direction', label: 'Tipo', type: 'select', options: [['in','Ingreso'],['out','Gasto']] },
    { name: 'occurred_on', label: 'Fecha', type: 'date' },
  ]},
  trips: { title: 'Mis viajes', subtitle: 'Guarda aquí tus próximas aventuras.', table: 'trips', singular: 'viaje', fields: [
    { name: 'destination', label: 'Destino', required: true },
    { name: 'starts_on', label: 'Fecha de inicio', type: 'date' },
    { name: 'ends_on', label: 'Fecha de fin', type: 'date' },
    { name: 'budget', label: 'Presupuesto (€)', type: 'number', min: '0', step: '0.01' },
    { name: 'notes', label: 'Notas', type: 'textarea' },
  ]},
  wishlist_items: { title: 'Mi wishlist', subtitle: 'Guarda las cosas que te hacen ilusión.', table: 'wishlist_items', singular: 'elemento', fields: [
    { name: 'title', label: '¿Qué quieres guardar?', required: true },
    { name: 'price', label: 'Precio (€)', type: 'number', min: '0', step: '0.01' },
    { name: 'url', label: 'Enlace (opcional)', type: 'url' },
  ]},
  calendar_events: { title: 'Mi calendario', subtitle: 'No dejes que se te escape nada.', table: 'calendar_events', singular: 'evento', fields: [
    { name: 'title', label: 'Nombre del evento', required: true },
    { name: 'starts_at', label: 'Fecha y hora', type: 'datetime-local', required: true },
    { name: 'ends_at', label: 'Finaliza', type: 'datetime-local' },
    { name: 'notes', label: 'Notas', type: 'textarea' },
  ]},
}

const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-') }
const money = (cents = 0) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format((Number(cents) || 0) / 100)
const dateLabel = (value) => value ? new Date(value.length === 10 ? value + 'T12:00:00' : value).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : 'Sin fecha'
const cleanError = (error) => error?.message || 'Ha ocurrido un error. Inténtalo de nuevo.'

function AuthScreen() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('')
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { data: { display_name: name.trim() || 'Mi espacio' }, emailRedirectTo: window.location.origin }
        })
        if (error) throw error
        if (!data.session) setMessage('¡Cuenta creada! Revisa tu correo para confirmar la dirección y después inicia sesión.')
        else setMessage('¡Bienvenido/a! Tu espacio ya está listo.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (e) { setError(cleanError(e)) }
    finally { setBusy(false) }
  }

  const recover = async () => {
    if (!email) { setError('Escribe tu correo primero.'); return }
    setBusy(true); setError(''); setMessage('')
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
    if (error) setError(cleanError(error))
    else setMessage('Te hemos enviado un enlace para restablecer la contraseña.')
    setBusy(false)
  }

  return <main className="auth-page">
    <div className="auth-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-star star-one">✦</div><div className="art-star star-two">✧</div><div className="art-card"><div className="art-card-top"><span className="tiny-dot"/> TU ESPACIO, A TU MANERA</div><div className="art-title">Haz sitio<br/><em>a lo que importa.</em></div><div className="art-pills"><span>♡ Hábitos</span><span>✦ Objetivos</span><span>☼ Planes</span></div><div className="art-bottom"><span>Una vida más organizada</span><span>✿</span></div></div><p className="art-note">Pequeños pasos, grandes días.</p></div>
    <section className="auth-panel">
      <div className="brand"><div className="brand-mark">✳</div><span>life<span className="brand-light">dash</span></span></div>
      <div className="auth-copy"><span className="eyebrow">TU ESPACIO PERSONAL</span><h1>{mode === 'login' ? 'Qué bien tenerte aquí.' : 'Empieza tu espacio.'}</h1><p>{mode === 'login' ? 'Entra y sigue organizando tus días.' : 'Crea tu cuenta y hazlo todo un poquito más fácil.'}</p></div>
      <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => {setMode('login');setError('');setMessage('')}}>Iniciar sesión</button><button className={mode === 'signup' ? 'active' : ''} onClick={() => {setMode('signup');setError('');setMessage('')}}>Crear cuenta</button></div>
      <form className="auth-form" onSubmit={submit}>
        {mode === 'signup' && <label>Cómo te llamamos<input value={name} onChange={e=>setName(e.target.value)} placeholder="Tu nombre (opcional)" maxLength="60"/></label>}
        <label>Correo electrónico<div className="input-icon"><Mail size={17}/><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="tu@email.com" autoComplete="email"/></div></label>
        <label>Contraseña<div className="input-icon"><LockKeyhole size={17}/><input type={showPassword ? 'text' : 'password'} required minLength="8" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo 8 caracteres" autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/><button type="button" className="eye-button" onClick={()=>setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
        {mode === 'login' && <button type="button" className="forgot" onClick={recover}>¿Has olvidado tu contraseña?</button>}
        {error && <div className="notice error-notice">{error}</div>}
        {message && <div className="notice success-notice">{message}</div>}
        <button className="primary-button auth-submit" disabled={busy}>{busy ? 'Un momento…' : mode === 'login' ? 'Entrar en mi espacio' : 'Crear mi cuenta'} <span>↗</span></button>
      </form>
      <p className="auth-privacy">Tus datos son privados y solo tú puedes acceder a ellos.</p>
    </section>
  </main>
}

function Field({ field, value, onChange }) {
  const common = { value, onChange: e => onChange(e.target.value), required: !!field.required, min: field.min, step: field.step, placeholder: field.placeholder || '' }
  if (field.type === 'textarea') return <textarea {...common} rows="3" />
  if (field.type === 'select') return <select {...common}>{field.options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
  return <input {...common} type={field.type || 'text'} />
}

function AddForm({ config, onSave, onCancel }) {
  const initial = Object.fromEntries(config.fields.map(f => [f.name, f.name === 'priority' ? 'normal' : f.name === 'direction' ? 'in' : f.name === 'color' ? 'lilac' : f.name === 'occurred_on' ? today() : '']))
  const [values, setValues] = useState(initial)
  const [busy, setBusy] = useState(false)
  const submit = async e => { e.preventDefault(); setBusy(true); await onSave(values); setBusy(false) }
  return <form className="add-form" onSubmit={submit}>
    <div className="form-heading"><div><span className="eyebrow">NUEVO</span><h3>Añadir {config.singular}</h3></div><button type="button" className="icon-button" onClick={onCancel}><X size={18}/></button></div>
    <div className="form-grid">{config.fields.map(f=><label key={f.name} className={f.type === 'textarea' ? 'wide-field' : ''}>{f.label}<Field field={f} value={values[f.name]} onChange={v=>setValues(old=>({...old,[f.name]:v}))}/></label>)}</div>
    <div className="form-actions"><button type="button" className="secondary-button" onClick={onCancel}>Cancelar</button><button className="primary-button" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'} <Check size={16}/></button></div>
  </form>
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [section, setSection] = useState('dashboard')
  const [items, setItems] = useState([])
  const [allData, setAllData] = useState({})
  const [habitDone, setHabitDone] = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({data}) => { setUser(data.session?.user ?? null); setLoading(false) })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => { if (user) loadEverything() }, [user])

  const loadEverything = async () => {
    const tables = ['tasks','habits','goals','savings_transactions','trips','wishlist_items','calendar_events']
    const results = await Promise.all(tables.map(table => supabase.from(table).select('*').order('created_at', { ascending: false })))
    const next = {}
    results.forEach((r,i) => { if (!r.error) next[tables[i]] = r.data || [] })
    setAllData(next)
    const { data: entries } = await supabase.from('habit_entries').select('habit_id').eq('entry_date', today()).eq('completed', true)
    setHabitDone((entries || []).map(x=>x.habit_id))
    const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
    setProfile(p)
  }

  const refreshSection = async (table) => {
    const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false })
    if (error) { notify(cleanError(error)); return }
    setAllData(old=>({...old,[table]:data || []}))
  }

  const notify = msg => { setToast(msg); window.setTimeout(()=>setToast(''), 3500) }

  const saveItem = async (values) => {
    const config = configs[section]
    const payload = { ...values, user_id: user.id }
    if (section === 'savings_transactions') payload.amount_cents = Math.round(Number(values.amount) * 100)
    if (section === 'trips' && values.budget) payload.budget_cents = Math.round(Number(values.budget) * 100)
    if (section === 'wishlist_items' && values.price) payload.price_cents = Math.round(Number(values.price) * 100)
    delete payload.amount; delete payload.budget; delete payload.price
    Object.keys(payload).forEach(k => { if (payload[k] === '') payload[k] = null })
    const { error } = await supabase.from(config.table).insert(payload)
    if (error) { notify(cleanError(error)); return }
    setShowAdd(false); await refreshSection(config.table); notify('¡Guardado! ✨')
  }

  const removeItem = async (table, id) => {
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) notify(cleanError(error))
    else { await refreshSection(table); notify('Elemento eliminado') }
  }

  const toggleDone = async (item) => {
    const done = !!item.completed
    const { error } = await supabase.from('tasks').update({ completed: !done }).eq('id', item.id)
    if (error) notify(cleanError(error))
    else refreshSection('tasks')
  }

  const toggleGoal = async (item) => {
    const { error } = await supabase.from('goals').update({ completed: !item.completed }).eq('id', item.id)
    if (error) notify(cleanError(error))
    else refreshSection('goals')
  }

  const toggleHabit = async (habitId) => {
    const done = habitDone.includes(habitId)
    if (done) {
      const { error } = await supabase.from('habit_entries').delete().eq('habit_id', habitId).eq('entry_date', today())
      if (error) { notify(cleanError(error)); return }
      setHabitDone(old=>old.filter(x=>x!==habitId))
    } else {
      const { error } = await supabase.from('habit_entries').insert({ user_id: user.id, habit_id: habitId, entry_date: today(), completed: true })
      if (error) { notify(cleanError(error)); return }
      setHabitDone(old=>[...old,habitId])
    }
  }

  const signOut = async () => { await supabase.auth.signOut(); setAllData({}); setSection('dashboard') }

  const tasks = allData.tasks || []
  const habits = allData.habits || []
  const goals = allData.goals || []
  const savings = allData.savings_transactions || []
  const trips = allData.trips || []
  const wishlist = allData.wishlist_items || []
  const events = allData.calendar_events || []
  const balance = savings.reduce((sum,x)=>sum+(x.direction === 'in' ? 1 : -1)*Number(x.amount_cents),0)
  const monthEvents = events.filter(x=>{ if (!x.starts_at) return false; const d = new Date(x.starts_at), now = new Date(); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() })
  const firstName = (profile?.display_name || user?.user_metadata?.display_name || user?.email?.split('@')[0] || '¡Hola!').split(' ')[0]
  const current = sections.find(s=>s.id===section)
  const greeting = new Date().getHours() < 12 ? 'Buenos días' : new Date().getHours() < 20 ? 'Buenas tardes' : 'Buenas noches'

  if (loading) return <div className="loading-screen"><div className="brand-mark">✳</div><p>Preparando tu espacio…</p></div>
  if (!user) return <AuthScreen />

  const renderCard = (item, table, right = null, titleKey = 'title', sub = null) => <article className="item-card" key={item.id}>
    <div className="item-card-main">{right && <div className="item-leading">{right}</div>}<div className="item-text"><strong>{item[titleKey]}</strong>{sub && <span>{sub}</span>}</div></div>
    <button className="icon-button delete-button" title="Eliminar" onClick={()=>removeItem(table,item.id)}><Trash2 size={16}/></button>
  </article>

  const renderList = () => {
    const table = configs[section].table
    const data = allData[table] || []
    if (!data.length) return <div className="empty-state"><div className="empty-icon">✿</div><h3>Tu espacio empieza aquí</h3><p>Añade tu primer elemento y lo tendrás todo organizado en un mismo lugar.</p><button className="primary-button" onClick={()=>setShowAdd(true)}><Plus size={17}/> Añadir {configs[section].singular}</button></div>
    if (section === 'tasks') return <div className="item-list">{data.map(item=><article className={`item-card task-card ${item.completed?'is-done':''}`} key={item.id}><button className={`round-check ${item.completed?'checked':''}`} onClick={()=>toggleDone(item)}>{item.completed && <Check size={14}/>}</button><div className="item-text"><strong>{item.title}</strong><span>{item.due_at ? 'Para el '+dateLabel(item.due_at) : 'Sin fecha'} · Prioridad {item.priority === 'high' ? 'alta' : item.priority === 'low' ? 'baja' : 'normal'}</span>{item.notes && <small>{item.notes}</small>}</div><button className="icon-button delete-button" onClick={()=>removeItem(table,item.id)}><Trash2 size={16}/></button></article>)}</div>
    if (section === 'habits') return <div className="habit-grid">{data.map(item=><article className={`habit-card habit-${item.color||'lilac'}`} key={item.id}><button className="habit-delete" onClick={()=>removeItem(table,item.id)}><X size={15}/></button><div className="habit-symbol">✳</div><strong>{item.title}</strong><span>Hoy</span><button className={`habit-check ${habitDone.includes(item.id)?'done':''}`} onClick={()=>toggleHabit(item.id)}>{habitDone.includes(item.id)?<><Check size={15}/> Hecho</>:'Marcar como hecho'}</button></article>)}</div>
    if (section === 'goals') return <div className="item-list">{data.map(item=><article className={`item-card ${item.completed?'is-done':''}`} key={item.id}><button className={`round-check ${item.completed?'checked':''}`} onClick={()=>toggleGoal(item)}>{item.completed && <Check size={14}/>}</button><div className="item-text"><strong>{item.title}</strong><span>{item.target_date ? 'Objetivo: '+dateLabel(item.target_date) : 'Sin fecha objetivo'}</span>{item.details && <small>{item.details}</small>}</div><button className="icon-button delete-button" onClick={()=>removeItem(table,item.id)}><Trash2 size={16}/></button></article>)}</div>
    if (section === 'savings_transactions') return <><div className="balance-banner"><span>Balance de tus movimientos</span><strong>{money(balance)}</strong><small>{savings.length} movimientos guardados</small></div><div className="item-list">{data.map(item=><article className="item-card" key={item.id}><div className={`money-icon ${item.direction}`}>{item.direction==='in'?<ArrowDownLeft size={18}/>:<ArrowUpRight size={18}/>}</div><div className="item-text"><strong>{item.label}</strong><span>{dateLabel(item.occurred_on)}</span></div><b className={item.direction==='in'?'income':'expense'}>{item.direction==='in'?'+':'−'}{money(item.amount_cents)}</b><button className="icon-button delete-button" onClick={()=>removeItem(table,item.id)}><Trash2 size={16}/></button></article>)}</div></>
    if (section === 'trips') return <div className="trip-grid">{data.map(item=><article className="trip-card" key={item.id}><div className="trip-cover"><span>✈</span><button onClick={()=>removeItem(table,item.id)}><Trash2 size={16}/></button></div><div className="trip-info"><strong>{item.destination}</strong><span>{dateLabel(item.starts_on)}{item.ends_on?' – '+dateLabel(item.ends_on):''}</span>{item.budget_cents != null && <small>Presupuesto · {money(item.budget_cents)}</small>}{item.notes && <small>{item.notes}</small>}</div></article>)}</div>
    if (section === 'wishlist_items') return <div className="item-list">{data.map(item=><article className="item-card" key={item.id}><div className="money-icon wishlist-heart"><Heart size={17}/></div><div className="item-text"><strong>{item.title}</strong><span>{item.price_cents != null ? money(item.price_cents) : 'Sin precio'}</span>{item.url && <a href={item.url} target="_blank" rel="noreferrer">Ver producto ↗</a>}</div><button className="icon-button delete-button" onClick={()=>removeItem(table,item.id)}><Trash2 size={16}/></button></article>)}</div>
    if (section === 'calendar_events') return <div className="item-list">{[...data].sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at)).map(item=><article className="item-card" key={item.id}><div className="date-tile"><b>{new Date(item.starts_at).getDate()}</b><span>{new Date(item.starts_at).toLocaleDateString('es-ES',{month:'short'})}</span></div><div className="item-text"><strong>{item.title}</strong><span>{new Date(item.starts_at).toLocaleString('es-ES',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'long'})}</span>{item.notes && <small>{item.notes}</small>}</div><button className="icon-button delete-button" onClick={()=>removeItem(table,item.id)}><Trash2 size={16}/></button></article>)}</div>
    return null
  }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'mobile-open':''}`}>
      <div className="brand side-brand"><div className="brand-mark">✳</div><span>life<span className="brand-light">dash</span></span></div>
      <div className="side-label">TU ESPACIO</div>
      <nav>{sections.map(s=>{const Icon=s.icon;return <button key={s.id} className={section===s.id?'nav-link selected':'nav-link'} onClick={()=>{setSection(s.id);setShowAdd(false);setMobileNav(false)}}><Icon size={18}/><span>{s.label}</span>{s.id==='tasks' && tasks.filter(x=>!x.completed).length>0 && <i>{tasks.filter(x=>!x.completed).length}</i>}</button>})}</nav>
      <div className="sidebar-bottom"><div className="side-tip"><Sparkles size={17}/><strong>Un recordatorio</strong><p>No tienes que hacerlo todo hoy. Un paso ya cuenta.</p></div><div className="profile-mini"><div className="avatar">{firstName.slice(0,1).toUpperCase()}</div><div><strong>{firstName}</strong><span>Mi espacio personal</span></div><button title="Cerrar sesión" onClick={signOut}><LogOut size={17}/></button></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={()=>setMobileNav(!mobileNav)}><Menu size={20}/></button><div className="crumb">Mi espacio <span>/</span> <b>{current?.label || 'Inicio'}</b></div><div className="topbar-right"><span className="today-label">{new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})}</span><div className="avatar top-avatar">{firstName.slice(0,1).toUpperCase()}</div></div></header>
      <div className="page-content">
        {section==='dashboard' ? <>
          <section className="welcome-banner"><div><span className="eyebrow">TU RESUMEN PERSONAL</span><h1>{greeting}, {firstName} <span>✦</span></h1><p>Este es tu espacio. Organiza tus ideas y disfruta del camino.</p></div><div className="welcome-illustration"><div className="welcome-sun">☼</div><div className="welcome-flower">✿</div><div className="welcome-spark">✧</div></div></section>
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-icon stat-purple"><ListTodo size={19}/></div><span>Tareas pendientes</span><strong>{tasks.filter(x=>!x.completed).length}</strong><small>de {tasks.length} en total</small></div>
            <div className="stat-card"><div className="stat-icon stat-pink"><Repeat2 size={19}/></div><span>Hábitos de hoy</span><strong>{habitDone.length}<small className="stat-total"> / {habits.length}</small></strong><small>pequeños pasos</small></div>
            <div className="stat-card"><div className="stat-icon stat-mint"><Wallet size={19}/></div><span>Balance</span><strong className="stat-money">{money(balance)}</strong><small>de tus movimientos</small></div>
            <div className="stat-card"><div className="stat-icon stat-peach"><CalendarDays size={19}/></div><span>Eventos este mes</span><strong>{monthEvents.length}</strong><small>en tu calendario</small></div>
          </div>
          <div className="dashboard-columns">
            <section className="content-card"><div className="card-heading"><div><span className="eyebrow">PARA HOY</span><h2>Mis tareas</h2></div><button className="text-link" onClick={()=>setSection('tasks')}>Ver todas ↗</button></div>{tasks.filter(x=>!x.completed).slice(0,4).length ? <div className="compact-list">{tasks.filter(x=>!x.completed).slice(0,4).map(t=><div className="compact-task" key={t.id}><button className="round-check" onClick={()=>toggleDone(t)}></button><div><strong>{t.title}</strong><span>{t.due_at?dateLabel(t.due_at):'Sin fecha'}</span></div></div>)}</div> : <div className="mini-empty">No tienes tareas pendientes. ¡Disfruta el momento! ✨</div>}</section>
            <section className="content-card goals-preview"><div className="card-heading"><div><span className="eyebrow">MIRA HACIA DELANTE</span><h2>Mis objetivos</h2></div><button className="text-link" onClick={()=>setSection('goals')}>Ver todos ↗</button></div>{goals.slice(0,3).length ? goals.slice(0,3).map(g=><div className="goal-line" key={g.id}><span className={g.completed?'goal-dot done-dot':'goal-dot'}></span><div><strong>{g.title}</strong><small>{g.completed?'Completado':g.target_date?'Para '+dateLabel(g.target_date):'En progreso'}</small></div></div>) : <div className="mini-empty">Tus próximos objetivos aparecerán aquí. ✿</div>}</section>
          </div>
          <section className="quick-section"><div className="card-heading"><div><span className="eyebrow">ACCESO RÁPIDO</span><h2>¿Qué quieres organizar?</h2></div></div><div className="quick-grid">{sections.filter(s=>s.id!=='dashboard').map(s=>{const Icon=s.icon;return <button key={s.id} className="quick-card" onClick={()=>setSection(s.id)}><div><Icon size={19}/></div><strong>{s.label}</strong><span>Organizar ↗</span></button>})}</div></section>
        </> : <section className="section-page">
          <div className="section-heading"><div><span className="eyebrow">TU ESPACIO PERSONAL</span><h1>{configs[section]?.title}</h1><p>{configs[section]?.subtitle}</p></div><button className="primary-button add-main" onClick={()=>setShowAdd(true)}><Plus size={18}/> Añadir {configs[section]?.singular}</button></div>
          {showAdd && <AddForm config={configs[section]} onSave={saveItem} onCancel={()=>setShowAdd(false)}/>}
          {renderList()}
        </section>}
        <footer className="app-footer"><span>Hecho para tus días, a tu manera.</span><span>life<span className="brand-light">dash</span> ✳</span></footer>
      </div>
    </main>
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}

export default App

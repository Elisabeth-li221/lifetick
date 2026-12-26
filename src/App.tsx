import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import mouseClock from './assets/mouse-clock.png'
import mousePeeking from './assets/mouse-peeking.png'
import mouseRunning from './assets/mouse-running.png'

type Screen = 'welcome' | 'home' | 'detail' | 'new' | 'timeline' | 'categories' | 'pins' | 'profile'

type Reminder = {
  id: string
  title: string
  sub: string
  dueAt: string
  completed: boolean
  category: string
}

type PinNote = {
  id: string
  text: string
  color: 'peach' | 'cream' | 'rose'
}

type IconName =
  | 'home'
  | 'list'
  | 'plus'
  | 'cap'
  | 'user'
  | 'back'
  | 'more'
  | 'calendar'
  | 'bell'
  | 'clock'
  | 'note'
  | 'check'
  | 'chevron'
  | 'briefcase'
  | 'book'
  | 'house'
  | 'heart'
  | 'edit'

const paths: Record<IconName, ReactNode> = {
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-7h6v7"/></>,
  list: <><path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  cap: <><path d="m2 8 10-5 10 5-10 5z"/><path d="M6 10v6c3 3 9 3 12 0v-6"/></>,
  user: <><circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3-7 8-7s8 2 8 7"/></>,
  back: <path d="m15 4-8 8 8 8"/>,
  more: <><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></>,
  bell: <><path d="M6 17h12l-2-3V9a4 4 0 0 0-8 0v5z"/><path d="M10 20h4"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/></>,
  note: <><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  chevron: <path d="m9 5 7 7-7 7"/>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18"/></>,
  book: <><path d="M3 5c4-2 7 0 9 2v14c-2-2-5-4-9-2zM21 5c-4-2-7 0-9 2v14c2-2 5-4 9-2z"/></>,
  house: <><path d="m3 11 9-8 9 8v10H3z"/><path d="M9 21v-7h6v7"/></>,
  heart: <path d="M12 21S3 16 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 7-9 12-9 12z"/>,
  edit: <><path d="m4 20 4-1 11-11-3-3L5 16z"/><path d="m14 7 3 3"/></>,
}

function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

type MouseVariant = 'clock-large' | 'clock-small' | 'running' | 'peeking'

function Mouse({ variant }: { variant: MouseVariant }) {
  const asset = variant === 'running' ? mouseRunning : variant === 'peeking' ? mousePeeking : mouseClock
  return <img
    className={`mouse mouse-${variant}`}
    src={asset}
    alt={variant === 'peeking' ? 'Hervorschauende weiße Maus' : variant === 'running' ? 'Laufende weiße Maus mit rotem Cape' : 'Weiße Maus mit rotem Cape und einer Uhr'}
    decoding="async"
  />
}

const reminderKey = 'lifetickReminders'

function loadReminders(): Reminder[] {
  try {
    const saved = JSON.parse(localStorage.getItem(reminderKey) ?? '[]')
    return Array.isArray(saved) ? saved.filter(item =>
      item && typeof item.id === 'string' && typeof item.title === 'string' &&
      typeof item.sub === 'string' && typeof item.category === 'string' &&
      typeof item.completed === 'boolean' && Number.isFinite(Date.parse(item.dueAt))
    ) : []
  } catch {
    return []
  }
}

const pinNotesKey = 'lifetickPins'

function loadPinNotes(): PinNote[] {
  try {
    const saved = JSON.parse(localStorage.getItem(pinNotesKey) ?? '[]')
    return Array.isArray(saved) ? saved.filter(item =>
      item && typeof item.id === 'string' && typeof item.text === 'string' &&
      (item.color === 'peach' || item.color === 'cream' || item.color === 'rose')
    ) : []
  } catch {
    return []
  }
}

function remaining(dueAt: string) {
  const total = Math.max(0, new Date(dueAt).getTime() - Date.now())
  return {
    days: Math.floor(total / 86400000),
    hours: Math.floor(total / 3600000) % 24,
    mins: Math.floor(total / 60000) % 60,
  }
}

function relativeTime(dueAt: string) {
  const value = remaining(dueAt)
  if (value.days > 0) return `In ${value.days} ${value.days === 1 ? 'Tag' : 'Tagen'}`
  if (value.hours > 0) return `Noch ${value.hours} Std. ${value.mins} Min.`
  return `Noch ${value.mins} Min.`
}

function dueLabel(dueAt: string) {
  const date = new Date(dueAt)
  const today = new Date()
  const isToday = date.toDateString() === today.toDateString()
  return `${isToday ? 'Heute' : date.toLocaleDateString('de-DE')}, ${date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr`
}

function Countdown({ reminder, large = false }: { reminder: Reminder; large?: boolean }) {
  const value = remaining(reminder.dueAt)
  return (
    <div className={`countdown ${large ? 'countdown-large' : ''}`}>
      {[[value.days, 'Tage'], [value.hours, 'Stunden'], [value.mins, 'Minuten']].map(([number, label]) => (
        <div className="time-unit" key={label}>
          <b>{String(number).padStart(2, '0')}</b><span>{label}</span>
        </div>
      ))}
    </div>
  )
}

function BottomNav({ active, go }: { active: Screen; go: (s: Screen) => void }) {
  const items: { screen: Screen; label: string; icon: IconName }[] = [
    { screen: 'home', label: 'Home', icon: 'home' },
    { screen: 'timeline', label: 'Zeitlinie', icon: 'list' },
    { screen: 'new', label: '', icon: 'plus' },
    { screen: 'pins', label: 'Pins', icon: 'note' },
    { screen: 'categories', label: 'Kategorien', icon: 'cap' },
  ]
  return <nav className="bottom-nav">{items.map((item, i) =>
    <button key={`${item.label}-${i}`} onClick={() => go(item.screen)} className={active === item.screen || (active === 'detail' && i === 0) ? 'active' : ''} aria-label={item.label || 'Neue Erinnerung'}>
      <span className={i === 2 ? 'add-button' : ''}><Icon name={item.icon} size={i === 2 ? 29 : 22}/></span>{item.label && <small>{item.label}</small>}
    </button>
  )}</nav>
}

function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return <header className="page-header"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div></header>
}

function Welcome({ go }: { go: (s: Screen) => void }) {
  return <main className="welcome">
    <div className="welcome-content">
      <h1>LifeTick</h1>
      <Mouse variant="clock-large"/>
      <h2>Behalte deine<br/>Deadlines im Blick.</h2>
      <button className="primary" onClick={() => go('home')}>Los geht’s <span>→</span></button>
    </div>
    <div className="welcome-wave"/>
  </main>
}

function Home({ go, reminders, toggle, openDetail }: { go: (s: Screen) => void; reminders: Reminder[]; toggle: (id: string) => void; openDetail: (id: string) => void }) {
  const [showCompleted, setShowCompleted] = useState(false)
  const open = reminders.filter(reminder => !reminder.completed).sort((a, b) => +new Date(a.dueAt) - +new Date(b.dueAt))
  const completed = reminders.filter(reminder => reminder.completed)
  const visible = showCompleted ? [...open, ...completed] : open

  return <main className="screen with-nav">
    <section className="home-hero">
      <Mouse variant="peeking"/>
      <div className="home-message">
        <span>LifeTick</span>
        <h1>Deadlines im Griff.<br/>Kopf frei.</h1>
        <p>Alles Wichtige zur richtigen Zeit.</p>
      </div>
      <div className="red-wave"><h2>Alle To-dos</h2><p>{open.length} offen</p></div>
    </section>
    <section className="task-list">
      {visible.map((reminder, i) => {
        const urgent = remaining(reminder.dueAt).days === 0 && !reminder.completed
        return <button className={`task-card ${urgent ? 'urgent' : ''} ${reminder.completed ? 'task-done' : ''}`} onClick={() => openDetail(reminder.id)} key={reminder.id}>
          <div className="task-top">
            <span className="task-main">
              <span className="checkbox" role="checkbox" aria-checked={reminder.completed} onClick={event => { event.stopPropagation(); toggle(reminder.id) }}><span className="checkbox-tick"><Icon name="check" size={15}/></span></span>
              <span className="task-copy"><strong>{reminder.title}</strong><small>{reminder.sub}</small></span>
            </span>
            <span className="task-chevron"><Icon name="chevron" size={20}/></span>
          </div>
          <Countdown reminder={reminder}/>
          <div className="due"><span>Fällig: {dueLabel(reminder.dueAt)}</span><small>{urgent ? '24-Stunden-Skala' : '30-Tage-Skala'}</small></div>
          <div className="progress"><i style={{width: `${Math.max(12, 96 - i * 25)}%`}}/></div>
        </button>
      })}
      {reminders.length === 0 && (
        <button className="task-card empty-state" onClick={() => go('new')}>
          <Icon name="plus" size={24}/>
          <b>Ersten LifeTick eintragen</b>
        </button>
      )}
      {reminders.length > 0 && open.length === 0 && <div className="empty-state"><Icon name="check" size={24}/><b>Alles erledigt!</b><span>Lege über + eine neue Erinnerung an.</span></div>}
      {completed.length > 0 && <button className="completed" onClick={() => setShowCompleted(value => !value)}>Erledigt ({completed.length})<span className={showCompleted ? 'rotate' : ''}><Icon name="chevron" size={17}/></span></button>}
    </section>
    <BottomNav active="home" go={go}/>
  </main>
}

function Detail({ go, reminder, toggle }: { go: (s: Screen) => void; reminder: Reminder; toggle: (id: string) => void }) {
  return <main className="screen detail">
    <div className="top-actions"><button onClick={() => go('home')}><Icon name="back"/></button><Icon name="cap" size={49}/><Icon name="more"/></div>
    <h1>{reminder.title}</h1><p className="subtitle">{reminder.sub}</p>
    <div className={`pie ${reminder.completed ? 'complete' : ''}`}><span/></div>
    <Countdown reminder={reminder} large/>
    <div className="detail-settings">
      <div><Icon name="calendar" size={18}/><b>Fällig am</b><span>{dueLabel(reminder.dueAt)}</span></div>
      <div><Icon name="bell" size={18}/><b>Wiederholung</b><span>Keine</span></div>
      <div><Icon name="bell" size={18}/><b>Erinnerung</b><span>3 Std. vorher</span></div>
    </div>
    <button className="primary mark-done" onClick={() => toggle(reminder.id)}><Icon name="check" size={18}/>{reminder.completed ? 'Als offen markieren' : 'Als erledigt markieren'}</button>
  </main>
}

function NewReminder({ go, addReminder }: { go: (s: Screen) => void; addReminder: (reminder: Reminder) => void }) {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState(() => {
    const date = new Date(Date.now() + 86400000)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  })
  const [dueHour, setDueHour] = useState(() => {
    const date = new Date(Date.now() + 86400000)
    return String(date.getHours()).padStart(2, '0')
  })
  const [dueMinute, setDueMinute] = useState(() => {
    const date = new Date(Date.now() + 86400000)
    return String(date.getMinutes()).padStart(2, '0')
  })
  const [note, setNote] = useState('')
  const [category, setCategory] = useState('Organisieren')
  const [reminderHours, setReminderHours] = useState(3)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !dueDate || dueHour === '' || dueMinute === '') return
    addReminder({
      id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
      title: title.trim(),
      sub: note.trim() || 'Eigene Erinnerung',
      dueAt: new Date(`${dueDate}T${dueHour.padStart(2, '0')}:${dueMinute.padStart(2, '0')}`).toISOString(),
      completed: false,
      category,
    })
  }
  return <main className="screen new-screen">
    <div className="simple-header"><button onClick={() => go('home')}><Icon name="back"/></button></div>
    <h1>Neue Erinnerung</h1>
    <form onSubmit={submit}>
      <label className="title-input"><Icon name="edit" size={19}/><input value={title} onChange={e => setTitle(e.target.value)} placeholder="Worum geht es?" required autoFocus/></label>
      <label className="form-field"><Icon name="calendar" size={19}/><span>Tag</span><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required/></label>
      <label className="form-field"><Icon name="clock" size={19}/><span>Uhrzeit</span><span className="time-selects">
        <input type="number" aria-label="Stunde" min="0" max="23" value={dueHour} onChange={e => setDueHour(e.target.value)} required/>
        <b>:</b>
        <input type="number" aria-label="Minute" min="0" max="59" value={dueMinute} onChange={e => setDueMinute(e.target.value)} required/>
        <small>Uhr</small>
      </span></label>
      <label className="form-field"><Icon name="clock" size={19}/><span>Puffer</span><select defaultValue="Keiner"><option>Keiner</option><option>1 Tag</option><option>3 Tage</option></select></label>
      <label className="form-field"><Icon name="bell" size={19}/><span>Wiederholung</span><select defaultValue="Keine"><option>Keine</option><option>Täglich</option><option>Wöchentlich</option></select></label>
      <label className="form-field reminder-field">
        <Icon name="bell" size={19}/>
        <span>Erinnerung</span>
        <output>{reminderHours === 0 ? 'Aus' : `${reminderHours} Std. vorher`}</output>
        <input className="reminder-range" type="range" min="0" max="24" step="1" value={reminderHours} onChange={e => setReminderHours(Number(e.target.value))} aria-label="Erinnerung in Stunden vorher"/>
      </label>
      <label className="form-field"><Icon name="cap" size={19}/><span>Kategorie</span><select value={category} onChange={event => setCategory(event.target.value)}><option>Uni</option><option>Arbeit</option><option>Organisieren</option><option>Fitness</option><option>Gesundheit</option></select></label>
      <label className="title-input note-input"><Icon name="note" size={19}/><textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Notiz (optional)" rows={3}/></label>
      <Mouse variant="clock-small"/>
      <button className="primary save" type="submit">Erinnerung speichern</button>
    </form>
  </main>
}

function Timeline({ go, reminders }: { go: (s: Screen) => void; reminders: Reminder[] }) {
  const current = reminders.filter(reminder => !reminder.completed).sort((a, b) => +new Date(a.dueAt) - +new Date(b.dueAt))
  const height = Math.max(560, current.length * 135 + 110)
  return <main className="screen with-nav timeline">
    <Header title="Deine Zeitlinie" subtitle="Alle Deadlines auf einen Blick."/>
    <div className="timeline-art" style={{height}}><Mouse variant="running"/>
      <svg className="road" viewBox="0 0 330 600" preserveAspectRatio="none"><path d="M22 580C80 510 320 575 296 445 275 332 39 409 43 278 46 178 211 231 205 83 204 46 195 31 199 5"/></svg>
      <span className="flag"/>
      {current.map((reminder, index) => <TimelineCard
        key={reminder.id}
        title={reminder.title}
        sub={dueLabel(reminder.dueAt)}
        time={relativeTime(reminder.dueAt)}
        red={index === 0}
        style={{top: `${48 + index * 135}px`, ...(index % 2 === 0 ? {right: '0'} : {left: '5%'})}}
      />)}
      {current.length === 0 && <div className="timeline-empty">Keine offenen Erinnerungen</div>}
    </div>
    <BottomNav active="timeline" go={go}/>
  </main>
}

function TimelineCard({ title, sub, time, red = false, style }: { title: string; sub?: string; time: string; red?: boolean; style: { top: string; left?: string; right?: string } }) {
  return <div className="timeline-card" style={style}><i className={red ? 'red-dot' : ''}/><span><b>{title}</b>{sub && <small>{sub}</small>}<strong>{time}</strong></span></div>
}

const categories: { icon: IconName; title: string }[] = [
  { icon: 'cap', title: 'Uni' },
  { icon: 'briefcase', title: 'Arbeit' },
  { icon: 'book', title: 'Organisieren' },
  { icon: 'house', title: 'Fitness' },
  { icon: 'heart', title: 'Gesundheit' },
]

function Categories({ go, reminders, openDetail }: { go: (s: Screen) => void; reminders: Reminder[]; openDetail: (id: string) => void }) {
  const [selected, setSelected] = useState('Uni')
  const [customCategories, setCustomCategories] = useState<string[]>([])
  const [adding, setAdding] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const allCategories = [...categories, ...customCategories.map(title => ({ icon: 'cap' as IconName, title }))]
  const matching = reminders.filter(reminder => reminder.category === selected)
  const addCategory = (event: FormEvent) => {
    event.preventDefault()
    const value = newCategory.trim()
    if (!value || allCategories.some(category => category.title.toLowerCase() === value.toLowerCase())) return
    setCustomCategories(current => [...current, value])
    setSelected(value)
    setNewCategory('')
    setAdding(false)
  }

  return <main className="screen with-nav categories">
    <div className="category-heading"><h1>Kategorien</h1><Mouse variant="peeking"/></div>
    <div className="category-grid">
      {allCategories.map(category => {
        const count = reminders.filter(reminder => reminder.category === category.title).length
        return <button className={`category ${selected === category.title ? 'active' : ''}`} onClick={() => setSelected(category.title)} key={category.title}><Icon name={category.icon} size={34}/><b>{category.title}</b><small>{count} {count === 1 ? 'Aufgabe' : 'Aufgaben'}</small></button>
      })}
      <button className="category add-category" onClick={() => setAdding(true)}><Icon name="plus" size={34}/><b>Kategorie</b><small>hinzufügen</small></button>
    </div>
    {adding && <form className="add-category-form" onSubmit={addCategory}>
      <input value={newCategory} onChange={event => setNewCategory(event.target.value)} placeholder="Name der Kategorie" autoFocus/>
      <button type="submit">Hinzufügen</button>
      <button type="button" onClick={() => setAdding(false)}>Abbrechen</button>
    </form>}
    <section className="category-results">
      <div><h2>{selected}</h2><span>{matching.length} {matching.length === 1 ? 'Erinnerung' : 'Erinnerungen'}</span></div>
      {matching.map(reminder => <button key={reminder.id} onClick={() => openDetail(reminder.id)}>
        <span className={reminder.completed ? 'mini-check checked' : 'mini-check'}>{reminder.completed && <Icon name="check" size={13}/>}</span>
        <span><b>{reminder.title}</b><small>{dueLabel(reminder.dueAt)}</small></span>
        <Icon name="chevron" size={17}/>
      </button>)}
      {matching.length === 0 && <p>Noch keine Erinnerungen in dieser Kategorie.</p>}
    </section>
    <BottomNav active="categories" go={go}/>
  </main>
}

function Profile({ go, reminders }: { go: (s: Screen) => void; reminders: Reminder[] }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('Mara Muster')
  const [email, setEmail] = useState('mara@lifetick.de')
  const [deadlineAlerts, setDeadlineAlerts] = useState(true)
  const [weeklyReview, setWeeklyReview] = useState(false)
  const completed = reminders.filter(reminder => reminder.completed).length

  return <main className="screen with-nav profile-screen">
    <Header title="Dein Profil" subtitle="Alles Wichtige an einem Ort."/>
    <section className="profile-card">
      <div className="avatar">MM</div>
      {editing ? <div className="profile-inputs">
        <input value={name} onChange={event => setName(event.target.value)} aria-label="Name"/>
        <input value={email} onChange={event => setEmail(event.target.value)} type="email" aria-label="E-Mail"/>
      </div> : <div className="profile-copy"><h2>{name}</h2><p>{email}</p></div>}
      <button className="edit-profile" onClick={() => setEditing(value => !value)}>{editing ? 'Speichern' : 'Bearbeiten'}</button>
    </section>

    <section className="profile-stats" aria-label="Aufgabenstatistik">
      <div><strong>{reminders.length}</strong><span>Gesamt</span></div>
      <div><strong>{reminders.length - completed}</strong><span>Offen</span></div>
      <div><strong>{completed}</strong><span>Erledigt</span></div>
    </section>

    <h2 className="section-title">Einstellungen</h2>
    <section className="settings-list">
      <div className="setting-row">
        <span className="setting-icon"><Icon name="bell" size={20}/></span>
        <span><b>Deadline-Erinnerungen</b><small>Rechtzeitig Bescheid bekommen</small></span>
        <button className={`switch ${deadlineAlerts ? 'on' : ''}`} onClick={() => setDeadlineAlerts(value => !value)} aria-label="Deadline-Erinnerungen umschalten"><i/></button>
      </div>
      <div className="setting-row">
        <span className="setting-icon"><Icon name="calendar" size={20}/></span>
        <span><b>Wochenrückblick</b><small>Sonntags deine Woche ansehen</small></span>
        <button className={`switch ${weeklyReview ? 'on' : ''}`} onClick={() => setWeeklyReview(value => !value)} aria-label="Wochenrückblick umschalten"><i/></button>
      </div>
      <button className="setting-row setting-link">
        <span className="setting-icon"><Icon name="clock" size={20}/></span>
        <span><b>Standard-Erinnerung</b><small>3 Stunden vorher</small></span>
        <Icon name="chevron" size={18}/>
      </button>
      <button className="setting-row setting-link">
        <span className="setting-icon"><Icon name="heart" size={20}/></span>
        <span><b>Über LifeTick</b><small>Version 1.0</small></span>
        <Icon name="chevron" size={18}/>
      </button>
    </section>

    <button className="logout-button" onClick={() => go('welcome')}>Abmelden</button>
    <BottomNav active="profile" go={go}/>
  </main>
}

function Pins({ go, notes, addNote, updateNote, deleteNote }: {
  go: (s: Screen) => void
  notes: PinNote[]
  addNote: (text: string) => void
  updateNote: (id: string, text: string) => void
  deleteNote: (id: string) => void
}) {
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const openNew = () => { setEditingId(null); setDraft(''); setEditorOpen(true) }
  const openEdit = (note: PinNote) => { setEditingId(note.id); setDraft(note.text); setEditorOpen(true) }
  const save = (event: FormEvent) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    if (editingId) updateNote(editingId, text)
    else addNote(text)
    setEditorOpen(false)
  }
  const remove = () => {
    if (!editingId) return
    deleteNote(editingId)
    setEditorOpen(false)
  }

  return <main className="screen with-nav pins-screen">
    <div className="pins-heading">
      <div><h1>Deine Pins</h1><p>Gedanken, die du nicht vergessen willst.</p></div>
      {notes.length > 0 && <button onClick={openNew}><Icon name="plus" size={20}/> Notiz anpinnen</button>}
    </div>
    <section className="pinboard" aria-label="Pinnwand">
      <div className="pinboard-top"><span/><b>LifeTick Pinnwand</b><span/></div>
      <div className="notes-grid">
        {notes.map((note, index) => <button className={`pin-note ${note.color}`} onClick={() => openEdit(note)} key={note.id} style={{transform: `rotate(${index % 2 === 0 ? '-1.5deg' : '1.5deg'})`}}>
          <i className="push-pin"/><span>{note.text}</span><small>Antippen zum Bearbeiten</small>
        </button>)}
        {notes.length === 0 && <button className="empty-board" onClick={openNew}><Icon name="plus" size={24}/><b>Gedanke festhalten</b></button>}
      </div>
    </section>

    {editorOpen && <div className="note-editor-backdrop" onClick={() => setEditorOpen(false)}>
      <form className="note-editor" onSubmit={save} onClick={event => event.stopPropagation()}>
        <div className="editor-pin"/>
        <h2>{editingId ? 'Notiz bearbeiten' : 'Neue Notiz'}</h2>
        <label htmlFor="pin-text">Was möchtest du dir merken?</label>
        <textarea id="pin-text" value={draft} onChange={event => setDraft(event.target.value)} autoFocus maxLength={180}/>
        <div className="editor-actions">
          {editingId && <button className="delete-note" type="button" onClick={remove}>Löschen</button>}
          <button type="button" onClick={() => setEditorOpen(false)}>Abbrechen</button>
          <button className="save-note" type="submit">Anpinnen</button>
        </div>
      </form>
    </div>}
    <BottomNav active="pins" go={go}/>
  </main>
}

export default function App() {
const [screen, setScreen] = useState<Screen>('home')
  const [reminders, setReminders] = useState<Reminder[]>(loadReminders)
  useEffect(() => {
    if (!reminders.length) return
    try {
      localStorage.setItem(reminderKey, JSON.stringify(reminders))
    } catch {
      // Keep reminders usable in memory when storage is unavailable.
    }
  }, [reminders])
  const [selectedId, setSelectedId] = useState<string>()
  const [notes, setNotes] = useState<PinNote[]>(loadPinNotes)
  useEffect(() => {
    try {
      localStorage.setItem(pinNotesKey, JSON.stringify(notes))
    } catch {
      // Keep Pins usable in memory when storage is unavailable.
    }
  }, [notes])
 const go = (next: Screen) => {
  if (next === 'home') {
    localStorage.setItem('lifetickVisited', 'true')
  }
  setScreen(next)
}
  const toggle = (id: string) => setReminders(current => current.map(reminder => reminder.id === id ? {...reminder, completed: !reminder.completed} : reminder))
  const openDetail = (id: string) => { setSelectedId(id); setScreen('detail') }
  const addReminder = (reminder: Reminder) => { setReminders(current => [...current, reminder]); setSelectedId(reminder.id); setScreen('home') }
  const addNote = (text: string) => setNotes(current => [{ id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()), text, color: current.length % 2 === 0 ? 'rose' : 'peach' }, ...current])
  const updateNote = (id: string, text: string) => setNotes(current => current.map(note => note.id === id ? {...note, text} : note))
  const deleteNote = (id: string) => setNotes(current => current.filter(note => note.id !== id))
  const selectedReminder = reminders.find(reminder => reminder.id === selectedId) ?? reminders[0]

  return <div className="app-shell">
    {screen === 'welcome' && <Welcome go={go}/>}
    {screen === 'home' && <Home go={go} reminders={reminders} toggle={toggle} openDetail={openDetail}/>}
    {screen === 'detail' && selectedReminder && <Detail go={go} reminder={selectedReminder} toggle={toggle}/>}
    {screen === 'new' && <NewReminder go={go} addReminder={addReminder}/>}
    {screen === 'timeline' && <Timeline go={go} reminders={reminders}/>}
    {screen === 'categories' && <Categories go={go} reminders={reminders} openDetail={openDetail}/>}
    {screen === 'pins' && <Pins go={go} notes={notes} addNote={addNote} updateNote={updateNote} deleteNote={deleteNote}/>}
    {screen === 'profile' && <Profile go={go} reminders={reminders}/>}
  </div>
}

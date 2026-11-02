import { useEffect, useState } from 'react'
import {
  PRIORITIES,
  STATUSES,
  createTicket,
  updateTicket,
  deleteTicket,
  filterTickets,
  countByStatus,
} from './tickets.js'

const STORAGE_KEY = 'helpdesk-tickets-v1'

const PRIORITY_STYLE = {
  Low: 'bg-slate-100 text-slate-700',
  Medium: 'bg-blue-100 text-blue-800',
  High: 'bg-amber-100 text-amber-800',
  Urgent: 'bg-red-100 text-red-800',
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const emptyForm = { title: '', description: '', requester: '', priority: 'Medium' }

export default function App() {
  const [tickets, setTickets] = useState(load)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('All')
  const [priority, setPriority] = useState('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets))
    } catch {
      /* storage unavailable; tickets just won't persist */
    }
  }, [tickets])

  const counts = countByStatus(tickets)
  const visible = filterTickets(tickets, { status, priority, search })

  function submit(e) {
    e.preventDefault()
    try {
      setTickets([...tickets, createTicket(tickets, form)])
      setForm(emptyForm)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  const change = (id, changes) => setTickets((list) => updateTicket(list, id, changes))

  const field = 'w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-4">
          <h1 className="text-xl font-semibold">Helpdesk Ticket Tracker</h1>
          <p className="text-sm text-slate-300" aria-live="polite">
            {counts.Open} open, {counts['In progress']} in progress, {counts.Closed} closed
          </p>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 md:grid-cols-[300px_1fr]">
        <form onSubmit={submit} className="h-fit space-y-3 rounded bg-white p-4 shadow-sm" aria-label="New ticket">
          <h2 className="font-semibold">New ticket</h2>
          <div>
            <label htmlFor="title" className="mb-1 block text-sm font-medium">Title</label>
            <input id="title" className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Printer offline on level 2" />
          </div>
          <div>
            <label htmlFor="requester" className="mb-1 block text-sm font-medium">Requester</label>
            <input id="requester" className={field} value={form.requester} onChange={(e) => setForm({ ...form, requester: e.target.value })} />
          </div>
          <div>
            <label htmlFor="priority" className="mb-1 block text-sm font-medium">Priority</label>
            <select id="priority" className={field} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="description" className="mb-1 block text-sm font-medium">Details</label>
            <textarea id="description" rows={3} className={field} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button className="w-full rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">Create ticket</button>
        </form>

        <section aria-label="Tickets">
          <div className="mb-4 grid gap-2 sm:grid-cols-3">
            <input aria-label="Search tickets" className={field} placeholder="Search title, person or #id" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select aria-label="Filter by status" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option>All</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select aria-label="Filter by priority" className={field} value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option>All</option>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>

          {visible.length === 0 ? (
            <p className="rounded bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
              {tickets.length === 0 ? 'No tickets yet. Create the first one.' : 'No tickets match these filters.'}
            </p>
          ) : (
            <ul className="space-y-3">
              {visible.map((t) => (
                <li key={t.id} className={`rounded bg-white p-4 shadow-sm ${t.status === 'Closed' ? 'opacity-70' : ''}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-medium"><span className="text-slate-500">#{t.id}</span> {t.title}</h3>
                      <p className="text-xs text-slate-500">
                        {t.requester ? `From ${t.requester}, ` : ''}opened {new Date(t.createdAt).toLocaleDateString()}
                        {t.closedAt ? `, closed ${new Date(t.closedAt).toLocaleDateString()}` : ''}
                      </p>
                    </div>
                    <span className={`rounded px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span>
                  </div>
                  {t.description && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{t.description}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <label className="sr-only" htmlFor={`status-${t.id}`}>Status of ticket {t.id}</label>
                    <select id={`status-${t.id}`} className="rounded border border-slate-300 px-2 py-1" value={t.status} onChange={(e) => change(t.id, { status: e.target.value })}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <label className="sr-only" htmlFor={`assignee-${t.id}`}>Assignee of ticket {t.id}</label>
                    <input id={`assignee-${t.id}`} className="w-36 rounded border border-slate-300 px-2 py-1" placeholder="Assign to..." value={t.assignee} onChange={(e) => change(t.id, { assignee: e.target.value })} />
                    <label className="sr-only" htmlFor={`prio-${t.id}`}>Priority of ticket {t.id}</label>
                    <select id={`prio-${t.id}`} className="rounded border border-slate-300 px-2 py-1" value={t.priority} onChange={(e) => change(t.id, { priority: e.target.value })}>
                      {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                    </select>
                    {t.status !== 'Closed' && (
                      <button className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700" onClick={() => change(t.id, { status: 'Closed' })}>Close</button>
                    )}
                    <button className="ml-auto rounded px-2 py-1 text-red-700 hover:bg-red-50" onClick={() => window.confirm(`Delete ticket #${t.id}?`) && setTickets(deleteTicket(tickets, t.id))}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}

export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']
export const STATUSES = ['Open', 'In progress', 'Closed']

const PRIORITY_RANK = { Urgent: 0, High: 1, Medium: 2, Low: 3 }

export function nextId(tickets) {
  return tickets.reduce((max, t) => Math.max(max, t.id), 0) + 1
}

export function createTicket(tickets, { title, description = '', priority = 'Medium', requester = '' }, now = new Date()) {
  const trimmed = title.trim()
  if (!trimmed) throw new Error('A title is required')
  return {
    id: nextId(tickets),
    title: trimmed,
    description: description.trim(),
    requester: requester.trim(),
    priority,
    status: 'Open',
    assignee: '',
    createdAt: now.toISOString(),
    closedAt: null,
  }
}

export function updateTicket(tickets, id, changes, now = new Date()) {
  return tickets.map((t) => {
    if (t.id !== id) return t
    const next = { ...t, ...changes }
    if (changes.status === 'Closed' && t.status !== 'Closed') next.closedAt = now.toISOString()
    if (changes.status && changes.status !== 'Closed') next.closedAt = null
    return next
  })
}

export function deleteTicket(tickets, id) {
  return tickets.filter((t) => t.id !== id)
}

export function filterTickets(tickets, { status = 'All', priority = 'All', search = '' } = {}) {
  const q = search.trim().toLowerCase()
  return tickets
    .filter((t) => status === 'All' || t.status === status)
    .filter((t) => priority === 'All' || t.priority === priority)
    .filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.requester.toLowerCase().includes(q) ||
        t.assignee.toLowerCase().includes(q) ||
        String(t.id) === q.replace('#', '')
    )
    .sort((a, b) => {
      const closed = Number(a.status === 'Closed') - Number(b.status === 'Closed')
      if (closed) return closed
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.id - a.id
    })
}

export function countByStatus(tickets) {
  const counts = { Open: 0, 'In progress': 0, Closed: 0 }
  for (const t of tickets) counts[t.status] += 1
  return counts
}

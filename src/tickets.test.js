import test from 'node:test'
import assert from 'node:assert/strict'
import { createTicket, updateTicket, deleteTicket, filterTickets, countByStatus } from './tickets.js'

const now = new Date('2026-01-01T00:00:00Z')

test('createTicket requires a title and numbers tickets', () => {
  assert.throws(() => createTicket([], { title: '  ' }))
  const a = createTicket([], { title: 'Printer offline' }, now)
  const b = createTicket([a], { title: 'Wi-Fi down' }, now)
  assert.equal(a.id, 1)
  assert.equal(b.id, 2)
  assert.equal(a.status, 'Open')
})

test('closing a ticket sets closedAt, reopening clears it', () => {
  let list = [createTicket([], { title: 'x' }, now)]
  list = updateTicket(list, 1, { status: 'Closed' }, now)
  assert.equal(list[0].closedAt, now.toISOString())
  list = updateTicket(list, 1, { status: 'Open' }, now)
  assert.equal(list[0].closedAt, null)
})

test('filter by status, priority and search; closed sorted last', () => {
  let list = []
  list.push(createTicket(list, { title: 'Reset password', priority: 'Low', requester: 'Sam' }, now))
  list.push(createTicket(list, { title: 'Server down', priority: 'Urgent' }, now))
  list.push(createTicket(list, { title: 'Old issue', priority: 'High' }, now))
  list = updateTicket(list, 3, { status: 'Closed' }, now)
  assert.deepEqual(filterTickets(list).map((t) => t.id), [2, 1, 3])
  assert.deepEqual(filterTickets(list, { status: 'Closed' }).map((t) => t.id), [3])
  assert.deepEqual(filterTickets(list, { priority: 'Low' }).map((t) => t.id), [1])
  assert.deepEqual(filterTickets(list, { search: 'sam' }).map((t) => t.id), [1])
  assert.deepEqual(filterTickets(list, { search: '#2' }).map((t) => t.id), [2])
})

test('delete and counts', () => {
  let list = []
  list.push(createTicket(list, { title: 'a' }, now))
  list.push(createTicket(list, { title: 'b' }, now))
  list = updateTicket(list, 2, { status: 'In progress' }, now)
  assert.deepEqual(countByStatus(list), { Open: 1, 'In progress': 1, Closed: 0 })
  assert.equal(deleteTicket(list, 1).length, 1)
})

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import { Icon, PageHeader, Pill, StatCard } from '../components/DashboardLayout'

const RM_CSS = `
.dashboard .rm-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.dashboard .rm-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 20px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
}

.dashboard .rm-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.dashboard .rm-card h3 { margin: 0; font-size: 1.05rem; }

.dashboard .rm-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 24px;
  font-size: 0.85rem;
  color: var(--muted);
}

.dashboard .rm-meta strong { color: var(--stone); }

.dashboard .rm-bar {
  height: 6px;
  border-radius: 999px;
  background: rgba(224, 220, 209, 0.14);
  overflow: hidden;
}

.dashboard .rm-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--sage);
}

.dashboard .rm-label {
  margin: 0 0 8px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
}

.dashboard .rm-tenants {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.dashboard .rm-empty { margin: 0; font-size: 0.9rem; color: var(--muted); }

.dashboard .rm-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px 24px;
  align-items: end;
}

.dashboard .rm-field { display: flex; flex-direction: column; gap: 8px; }
.dashboard .rm-field select { width: 100%; margin: 0; }
.dashboard .rm-submit { grid-column: 1 / -1; justify-self: start; }

@media (max-width: 1100px) {
  .dashboard .rm-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 640px) {
  .dashboard .rm-grid,
  .dashboard .rm-form { grid-template-columns: minmax(0, 1fr); }
}
`

function RoomManagement() {
  const [rooms, setRooms] = useState([])
  const [tenants, setTenants] = useState([])
  const [assignments, setAssignments] = useState([])
  const [selectedTenant, setSelectedTenant] = useState('')
  const [selectedRoom, setSelectedRoom] = useState('')
  const [message, setMessage] = useState('Loading room information...')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [roomResult, tenantResult, assignmentResult] =
      await Promise.all([
        supabase.from('rooms')
          .select('*')
          .order('room_number'),

        supabase.from('profiles')
          .select('id, full_name, email')
          .eq('role', 'tenant')
          .eq('approval_status', 'approved'),

        supabase.from('room_assignments')
          .select('id, tenant_id, room_id, start_date')
          .is('end_date', null)
      ])

    if (
      roomResult.error ||
      tenantResult.error ||
      assignmentResult.error
    ) {
      setMessage(
        'Unable to load data: ' +
        (roomResult.error?.message ||
          tenantResult.error?.message ||
          assignmentResult.error?.message)
      )
      return
    }

    setRooms(roomResult.data || [])
    setTenants(tenantResult.data || [])
    setAssignments(assignmentResult.data || [])
    setMessage('')
  }

  async function assignTenant(e) {
    e.preventDefault()

    if (!selectedTenant || !selectedRoom) {
      setMessage('Please select a tenant and a room.')
      return
    }

    const alreadyAssigned = assignments.some(
      item => item.tenant_id === selectedTenant
    )

    if (alreadyAssigned) {
      setMessage('This tenant already has an assigned room.')
      return
    }

    const room = rooms.find(
      item => String(item.id) === selectedRoom
    )

    const roomOccupants = assignments.filter(
      item => String(item.room_id) === selectedRoom
    )

    if (!room || roomOccupants.length >= room.capacity) {
      setMessage('This room has reached its maximum capacity.')
      return
    }

    setSaving(true)
    setMessage('')

    const { error } = await supabase
      .from('room_assignments')
      .insert({
        tenant_id: selectedTenant,
        room_id: Number(selectedRoom),
        start_date: new Date().toISOString().slice(0, 10)
      })

    if (error) {
      setMessage('Assignment failed: ' + error.message)
    } else {
      setMessage('Tenant assigned successfully!')
      setSelectedTenant('')
      setSelectedRoom('')
      await loadData()
    }

    setSaving(false)
  }

  const unassignedTenants = tenants.filter(
    tenant => !assignments.some(
      item => item.tenant_id === tenant.id
    )
  )

  const totalOccupants = assignments.length

  const totalAvailableSlots = rooms.reduce(
    (total, room) =>
      total + Math.max(
        0,
        room.capacity - assignments.filter(
          item => String(item.room_id) === String(room.id)
        ).length
      ),
    0
  )

  return (
    <>
      <PageHeader
        icon="rooms"
        title="Room Management"
        subtitle="Manage room occupancy and tenant assignments."
      >
        <button
          className="btn-secondary btn-with-icon"
          onClick={loadData}
        >
          <Icon name="refresh" size={16} />
          Refresh
        </button>
      </PageHeader>

      {message && (
        <p className="dash-message" role="status">
          {message}
        </p>
      )}

      <section className="dash-section">
        <style>{RM_CSS}</style>

        <h2>Room Overview</h2>

        <div className="stat-grid">
          <StatCard icon="rooms" label="Total Rooms" value={rooms.length} />
          <StatCard icon="tenants" label="Total Occupants" value={totalOccupants} />
          <StatCard icon="door" label="Available Slots" value={totalAvailableSlots} />
        </div>
      </section>

      <section className="dash-section">
        <h2>Room List</h2>

        <div className="rm-grid">
          {rooms.map(room => {
            const roomAssignments = assignments.filter(
              item => String(item.room_id) === String(room.id)
            )

            const occupants = roomAssignments.length
            const availableSlots = Math.max(
              0,
              room.capacity - occupants
            )

            const isFull = occupants >= room.capacity

            const fill = room.capacity > 0
              ? Math.min(100, (occupants / room.capacity) * 100)
              : 0

            return (
              <div key={room.id} className="rm-card">
                <div className="rm-card-head">
                  <h3>{room.room_number}</h3>

                  {isFull ? (
                    <Pill tone="warning">Full</Pill>
                  ) : (
                    <Pill tone="success">Available</Pill>
                  )}
                </div>

                <div className="rm-meta">
                  <span>
                    Occupancy: <strong>{occupants}/{room.capacity}</strong>
                  </span>

                  <span>
                    Available Slots: <strong>{availableSlots}</strong>
                  </span>
                </div>

                <div className="rm-bar" aria-hidden="true">
                  <span style={{ width: `${fill}%` }} />
                </div>

                <div>
                  <p className="rm-label">Assigned Tenants</p>

                  {roomAssignments.length === 0 ? (
                    <p className="rm-empty">No tenants assigned.</p>
                  ) : (
                    <ul className="rm-tenants">
                      {roomAssignments.map(assignment => {
                        const tenant = tenants.find(
                          item => item.id === assignment.tenant_id
                        )

                        return (
                          <li key={assignment.id}>
                            <Pill>{tenant?.full_name || 'Tenant'}</Pill>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="dash-section">
        <h2>Assign Tenant to Room</h2>

        {unassignedTenants.length === 0 ? (
          <p className="dash-muted">
            There are no unassigned approved tenants.
          </p>
        ) : (
          <form className="rm-form" onSubmit={assignTenant}>
            <div className="rm-field">
              <label htmlFor="rm-tenant">Select Tenant</label>

              <select
                id="rm-tenant"
                value={selectedTenant}
                onChange={e => setSelectedTenant(e.target.value)}
                required
              >
                <option value="">Choose a tenant</option>

                {unassignedTenants.map(tenant => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.full_name} ({tenant.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="rm-field">
              <label htmlFor="rm-room">Select Room</label>

              <select
                id="rm-room"
                value={selectedRoom}
                onChange={e => setSelectedRoom(e.target.value)}
                required
              >
                <option value="">Choose a room</option>

                {rooms.map(room => {
                  const occupants = assignments.filter(
                    item => String(item.room_id) === String(room.id)
                  ).length

                  return (
                    <option
                      key={room.id}
                      value={room.id}
                      disabled={occupants >= room.capacity}
                    >
                      {room.room_number} ({occupants}/{room.capacity})
                    </option>
                  )
                })}
              </select>
            </div>

            <button type="submit" className="rm-submit" disabled={saving}>
              {saving ? 'Assigning...' : 'Assign Tenant'}
            </button>
          </form>
        )}
      </section>

      <section className="dash-section">
        <h2>Current Room Assignments</h2>

        {assignments.length === 0 ? (
          <p className="dash-muted">
            No tenants have been assigned to rooms yet.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tenant</th>
                  <th>Room</th>
                  <th>Start Date</th>
                </tr>
              </thead>

              <tbody>
                {assignments.map(assignment => {
                  const tenant = tenants.find(
                    item => item.id === assignment.tenant_id
                  )

                  const room = rooms.find(
                    item => item.id === assignment.room_id
                  )

                  return (
                    <tr key={assignment.id}>
                      <td>{tenant?.full_name || 'Tenant'}</td>
                      <td>{room?.room_number || 'Room'}</td>
                      <td>{assignment.start_date}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

export default RoomManagement
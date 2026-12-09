import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import { Icon, PageHeader, Pill, StatCard } from '../components/DashboardLayout'

const MR_CSS = `
.dashboard .mr-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 24px;
}

.dashboard .mr-head h2 { margin: 0; }

.dashboard .mr-tenants {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
`

function MyRoom() {
  const [room, setRoom] = useState(null)
  const [occupants, setOccupants] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadMyRoom()
  }, [])

  async function loadMyRoom() {
    setLoading(true)
    setMessage('')

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('Unable to identify your account.')
      setLoading(false)
      return
    }

    const { data: assignment, error: assignmentError } =
      await supabase
        .from('room_assignments')
        .select('room_id, start_date')
        .eq('tenant_id', user.id)
        .is('end_date', null)
        .maybeSingle()

    if (assignmentError) {
      setMessage(assignmentError.message)
      setLoading(false)
      return
    }

    if (!assignment) {
      setRoom(null)
      setLoading(false)
      return
    }

    const { data: roomData, error: roomError } =
      await supabase
        .from('rooms')
        .select('*')
        .eq('id', assignment.room_id)
        .single()

    if (roomError) {
      setMessage(roomError.message)
      setLoading(false)
      return
    }

    const { data: roomAssignments, error: occupantsError } =
      await supabase
        .from('room_assignments')
        .select('tenant_id')
        .eq('room_id', assignment.room_id)
        .is('end_date', null)

    if (occupantsError) {
      setMessage(occupantsError.message)
      setLoading(false)
      return
    }

    const occupantIds = (roomAssignments || []).map(
      item => item.tenant_id
    )

    const { data: tenantData, error: tenantError } =
      await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', occupantIds)

    if (tenantError) {
      setMessage(tenantError.message)
      setLoading(false)
      return
    }

    setRoom({
      ...roomData,
      start_date: assignment.start_date
    })

    setOccupants(tenantData || [])
    setLoading(false)
  }

  const header = (
    <PageHeader
      icon="room"
      title="My Room"
      subtitle="View information about your assigned room."
    >
      <button
        className="btn-secondary btn-with-icon"
        onClick={loadMyRoom}
      >
        <Icon name="refresh" size={16} />
        Refresh
      </button>
    </PageHeader>
  )

  if (loading) {
    return <p className="dash-muted">Loading your room information...</p>
  }

  if (message) {
    return (
      <>
        {header}
        <p className="dash-message" role="alert">{message}</p>
      </>
    )
  }

  if (!room) {
    return (
      <>
        {header}

        <section className="dash-section">
          <p className="dash-muted">
            You do not have an assigned room yet.
          </p>
        </section>
      </>
    )
  }

  const availableSlots = Math.max(
    0,
    room.capacity - occupants.length
  )

  return (
    <>
      {header}

      <section className="dash-section">
        <style>{MR_CSS}</style>

        <div className="mr-head">
          <h2>{room.room_number}</h2>

          {availableSlots === 0 ? (
            <Pill tone="warning">Full</Pill>
          ) : (
            <Pill tone="success">Available</Pill>
          )}
        </div>

        <div className="stat-grid">
          <StatCard
            icon="rooms"
            label="Room Capacity"
            value={`${room.capacity} tenants`}
          />

          <StatCard
            icon="tenants"
            label="Current Occupants"
            value={`${occupants.length}/${room.capacity}`}
          />

          <StatCard
            icon="door"
            label="Available Slots"
            value={availableSlots}
          />

          <StatCard
            icon="checkCircle"
            label="Room Status"
            value={availableSlots === 0 ? 'Full' : 'Available'}
          />

          <StatCard
            icon="calendar"
            label="Your Move-in Date"
            value={room.start_date}
            small
          />
        </div>
      </section>

      <section className="dash-section">
        <h2>Room Occupants</h2>

        {occupants.length === 0 ? (
          <p className="dash-muted">No occupant information available.</p>
        ) : (
          <ul className="mr-tenants">
            {occupants.map(tenant => (
              <li key={tenant.id}>
                <Pill icon="profile">{tenant.full_name}</Pill>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

export default MyRoom
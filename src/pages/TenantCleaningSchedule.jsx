
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function TenantCleaningSchedule() {
  const [myRoom, setMyRoom] = useState(null)
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadCleaningSchedules()
  }, [])

  async function loadCleaningSchedules() {
    setLoading(true)
    setMessage('')

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('Unable to identify your account.')
      setLoading(false)
      return
    }

    // Get the tenant's current room.
    const { data: assignment, error: assignmentError } =
      await supabase
        .from('room_assignments')
        .select(`
          room_id,
          rooms (
            room_number
          )
        `)
        .eq('tenant_id', user.id)
        .is('end_date', null)
        .maybeSingle()

    if (assignmentError) {
      setMessage(assignmentError.message)
      setLoading(false)
      return
    }

    if (!assignment) {
      setMyRoom(null)
      setSchedules([])
      setLoading(false)
      return
    }

    setMyRoom({
      id: assignment.room_id,
      room_number: assignment.rooms?.room_number
    })

    // Get all cleaning schedules.
    const { data, error } = await supabase
      .from('cleaning_schedules')
      .select(`
        id,
        week_start,
        week_end,
        notes,
        cleaning_schedule_rooms (
          room_id,
          rooms (
            room_number
          )
        )
      `)
      .order('week_start', { ascending: false })

    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    // Show only schedules that include the tenant's room.
    const mySchedules = (data || []).filter(schedule =>
      schedule.cleaning_schedule_rooms?.some(
        item => item.room_id === assignment.room_id
      )
    )

    setSchedules(mySchedules)
    setLoading(false)
  }

  if (loading) {
    return <p>Loading your cleaning schedule...</p>
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2>My Cleaning Schedule</h2>

      <p>View your assigned weekly cleaning duties.</p>

      {message && <p>{message}</p>}

      {!message && !myRoom && (
        <p>You do not have an assigned room yet.</p>
      )}

      {myRoom && (
        <>
          <h3>Your Assigned Room</h3>

          <p>{myRoom.room_number}</p>

          <hr />

          <h3>Your Cleaning Assignments</h3>

          {schedules.length === 0 ? (
            <p>
              No cleaning schedules have been assigned to your room yet.
            </p>
          ) : (
            schedules.map(schedule => (
              <div
                key={schedule.id}
                style={{
                  border: '1px solid #ccc',
                  borderRadius: '8px',
                  padding: '15px',
                  marginBottom: '15px'
                }}
              >
                <h4>
                  {schedule.week_start} to {schedule.week_end}
                </h4>

                <p><strong>Assigned Rooms:</strong></p>

                <ul>
                  {schedule.cleaning_schedule_rooms?.map(item => (
                    <li key={item.room_id}>
                      {item.rooms?.room_number}
                      {item.room_id === myRoom.id && ' (Your Room)'}
                    </li>
                  ))}
                </ul>

                <p>
                  <strong>Cleaning Notes:</strong>{' '}
                  {schedule.notes || 'No additional instructions.'}
                </p>
              </div>
            ))
          )}
        </>
      )}

      <button onClick={loadCleaningSchedules}>
        Refresh Schedule
      </button>
    </div>
  )
}

export default TenantCleaningSchedule

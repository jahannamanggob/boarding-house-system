
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function CleaningManagement() {
  const [rooms, setRooms] = useState([])
  const [schedules, setSchedules] = useState([])

  const [weekStart, setWeekStart] = useState('')
  const [weekEnd, setWeekEnd] = useState('')
  const [notes, setNotes] = useState('')
  const [selectedRooms, setSelectedRooms] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)

    const { data: roomData, error: roomError } = await supabase
      .from('rooms')
      .select('id, room_number')
      .order('room_number')

    if (roomError) {
      setMessage(roomError.message)
      setLoading(false)
      return
    }

    setRooms(roomData || [])

    const { data: scheduleData, error: scheduleError } = await supabase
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

    if (scheduleError) {
      setMessage(scheduleError.message)
    } else {
      setSchedules(scheduleData || [])
    }

    setLoading(false)
  }

  function handleRoomSelection(roomId) {
    setSelectedRooms(previous => {
      if (previous.includes(roomId)) {
        return previous.filter(id => id !== roomId)
      }

      if (previous.length >= 3) {
        setMessage('You can only assign three rooms per schedule.')
        return previous
      }

      setMessage('')
      return [...previous, roomId]
    })
  }

  async function handleSaveSchedule(event) {
    event.preventDefault()
    setMessage('')

    if (!weekStart || !weekEnd) {
      setMessage('Please select the start and end dates.')
      return
    }

    if (weekEnd < weekStart) {
      setMessage('The end date cannot be earlier than the start date.')
      return
    }

    if (selectedRooms.length !== 3) {
      setMessage('Please select exactly three rooms.')
      return
    }

    setSaving(true)

    // Save the weekly schedule first.
    const { data: schedule, error: scheduleError } = await supabase
      .from('cleaning_schedules')
      .insert([{
        week_start: weekStart,
        week_end: weekEnd,
        notes: notes.trim() || null
      }])
      .select()
      .single()

    if (scheduleError) {
      setMessage('Unable to create schedule: ' + scheduleError.message)
      setSaving(false)
      return
    }

    // Connect the three selected rooms to the schedule.
    const roomAssignments = selectedRooms.map(roomId => ({
      cleaning_schedule_id: schedule.id,
      room_id: roomId
    }))

    const { error: assignmentError } = await supabase
      .from('cleaning_schedule_rooms')
      .insert(roomAssignments)

    if (assignmentError) {
      // Remove the schedule if assigning rooms fails.
      await supabase
        .from('cleaning_schedules')
        .delete()
        .eq('id', schedule.id)

      setMessage('Unable to assign rooms: ' + assignmentError.message)
      setSaving(false)
      return
    }

    setMessage('Cleaning schedule created successfully!')

    setWeekStart('')
    setWeekEnd('')
    setNotes('')
    setSelectedRooms([])

    await loadData()
    setSaving(false)
  }

  if (loading) {
    return <p>Loading cleaning schedules...</p>
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2>Cleaning Schedule Management</h2>

      <p>
        Create weekly cleaning schedules and assign three rooms.
      </p>

      <hr />

      <h3>Create Weekly Schedule</h3>

      <form onSubmit={handleSaveSchedule}>
        <div style={{ marginBottom: '15px' }}>
          <label>Week Start Date</label>
          <br />
          <input
            type="date"
            value={weekStart}
            onChange={e => setWeekStart(e.target.value)}
            required
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Week End Date</label>
          <br />
          <input
            type="date"
            value={weekEnd}
            min={weekStart || undefined}
            onChange={e => setWeekEnd(e.target.value)}
            required
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Cleaning Notes</label>
          <br />
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Example: Clean the CR, kitchen, and yard."
            rows="3"
            style={{ width: '100%', maxWidth: '400px' }}
          />
        </div>

        <h3>Select Three Rooms</h3>

        <p>
          Selected rooms: {selectedRooms.length} / 3
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px' }}>
          {rooms.map(room => (
            <label
              key={room.id}
              style={{
                border: '1px solid #ccc',
                padding: '12px',
                borderRadius: '6px'
              }}
            >
              <input
                type="checkbox"
                checked={selectedRooms.includes(room.id)}
                onChange={() => handleRoomSelection(room.id)}
              />

              {' '}Room {room.room_number}
            </label>
          ))}
        </div>

        <br />

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Cleaning Schedule'}
        </button>
      </form>

      {message && (
        <p style={{ marginTop: '15px' }}>
          {message}
        </p>
      )}

      <hr />

      <h3>Existing Cleaning Schedules</h3>

      {schedules.length === 0 ? (
        <p>No cleaning schedules created yet.</p>
      ) : (
        schedules.map(schedule => (
          <div
            key={schedule.id}
            style={{
              border: '1px solid #ccc',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '15px'
            }}
          >
            <h4>
              {schedule.week_start} to {schedule.week_end}
            </h4>

            <p>
              <strong>Assigned Rooms:</strong>
            </p>

            <ul>
              {schedule.cleaning_schedule_rooms?.map(item => (
                <li key={item.room_id}>
                  Room {item.rooms?.room_number}
                </li>
              ))}
            </ul>

            <p>
              <strong>Notes:</strong> {schedule.notes || 'No notes'}
            </p>
          </div>
        ))
      )}
    </div>
  )
}

export default CleaningManagement

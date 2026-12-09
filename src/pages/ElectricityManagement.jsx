
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function ElectricityManagement() {
  const [rooms, setRooms] = useState([])
  const [assignments, setAssignments] = useState([])
  const [selectedRoom, setSelectedRoom] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [billingMonth, setBillingMonth] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadData() {
    const [roomResult, assignmentResult] = await Promise.all([
      supabase.from('rooms').select('*').order('room_number'),
      supabase.from('room_assignments')
        .select('room_id, tenant_id')
        .is('end_date', null)
    ])

    if (roomResult.error || assignmentResult.error) {
      setMessage(
        'Unable to load information: ' +
        (roomResult.error?.message || assignmentResult.error?.message)
      )
      return
    }

    setRooms(roomResult.data || [])
    setAssignments(assignmentResult.data || [])
  }

  const occupantCount = assignments.filter(
    item => String(item.room_id) === selectedRoom
  ).length

  async function saveElectricityCharge(e) {
    e.preventDefault()
    setMessage('')

    if (!selectedRoom || !totalAmount || !billingMonth) {
      setMessage('Please complete all fields.')
      return
    }

    if (Number(totalAmount) < 0) {
      setMessage('Electricity amount cannot be negative.')
      return
    }

    if (occupantCount === 0) {
      setMessage('This room has no assigned tenants.')
      return
    }

    setSaving(true)

    const { error } = await supabase
      .from('room_electricity_charges')
      .upsert({
        room_id: Number(selectedRoom),
        billing_month: `${billingMonth}-01`,
        total_amount: Number(totalAmount),
        occupant_count: occupantCount
      }, {
        onConflict: 'room_id,billing_month'
      })

    if (error) {
      setMessage('Saving failed: ' + error.message)
    } else {
      setMessage('Electricity charge saved successfully!')
      setSelectedRoom('')
      setTotalAmount('')
      setBillingMonth('')
    }

    setSaving(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  return (
    <div>
      <h2>Electricity Management</h2>
      <p>Enter the total electricity bill for each room.</p>

      <form onSubmit={saveElectricityCharge}>
        <div>
          <label>Select Room</label>
          <select
            value={selectedRoom}
            onChange={e => setSelectedRoom(e.target.value)}
            required
          >
            <option value="">Choose a room</option>
            {rooms.map(room => (
              <option key={room.id} value={room.id}>
                {room.room_number}
              </option>
            ))}
          </select>
        </div>

        {selectedRoom && (
          <p>Current occupants: {occupantCount}</p>
        )}

        <div>
          <label>Billing Month</label>
          <input
            type="month"
            value={billingMonth}
            onChange={e => setBillingMonth(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Total Electricity Amount (₱)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={totalAmount}
            onChange={e => setTotalAmount(e.target.value)}
            placeholder="Enter total amount"
            required
          />
        </div>

        {occupantCount > 0 && totalAmount !== '' && (
          <p>
            Electricity per tenant: ₱
            {(Number(totalAmount) / occupantCount).toFixed(2)}
          </p>
        )}

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Electricity Charge'}
        </button>
      </form>

      {message && <p>{message}</p>}

      <button onClick={loadData}>Refresh Information</button>
    </div>
  )
}

export default ElectricityManagement

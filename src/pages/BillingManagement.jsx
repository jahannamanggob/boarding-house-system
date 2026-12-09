import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import { Icon, PageHeader, StatCard } from '../components/DashboardLayout'

const BM_CSS = `
.dashboard .bm-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 20px;
}

.dashboard .bm-field { display: flex; flex-direction: column; gap: 8px; }
.dashboard .bm-field input { margin: 0; min-width: 220px; }
`

function BillingManagement() {
  const [billingMonth, setBillingMonth] = useState('')
  const [tenants, setTenants] = useState([])
  const [assignments, setAssignments] = useState([])
  const [electricityCharges, setElectricityCharges] = useState([])
  const [existingBills, setExistingBills] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function loadData() {
    setMessage('Loading tenant information...')

    const [tenantResult, assignmentResult, billResult] =
      await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, email')
          .eq('role', 'tenant')
          .eq('approval_status', 'approved'),

        supabase
          .from('room_assignments')
          .select('tenant_id, room_id')
          .is('end_date', null),

        supabase
          .from('bills')
          .select('tenant_id, billing_month')
      ])

    if (
      tenantResult.error ||
      assignmentResult.error ||
      billResult.error
    ) {
      setMessage(
        'Unable to load information: ' +
        (tenantResult.error?.message ||
         assignmentResult.error?.message ||
         billResult.error?.message)
      )
      return
    }

    setTenants(tenantResult.data || [])
    setAssignments(assignmentResult.data || [])
    setExistingBills(billResult.data || [])
    setMessage('')
  }

  useEffect(() => {
    loadData()
  }, [])

  async function generateBills() {
    if (!billingMonth) {
      setMessage('Please select a billing month.')
      return
    }

    setLoading(true)
    setMessage('')

    const monthDate = `${billingMonth}-01`

    const { data: charges, error: chargeError } = await supabase
      .from('room_electricity_charges')
      .select('room_id, total_amount, occupant_count')
      .eq('billing_month', monthDate)

    if (chargeError) {
      setMessage('Unable to load electricity charges: ' + chargeError.message)
      setLoading(false)
      return
    }

    setElectricityCharges(charges || [])

    const assignedTenants = tenants
      .map(tenant => {
        const assignment = assignments.find(
          item => item.tenant_id === tenant.id
        )

        if (!assignment) return null

        const electricity = charges?.find(
          item => item.room_id === assignment.room_id
        )

        const electricityAmount = electricity
          ? Number(electricity.total_amount) /
            Number(electricity.occupant_count)
          : 0

        return {
          tenant_id: tenant.id,
          billing_month: monthDate,
          room_water_amount: 1100,
          wifi_amount: 100,
          electricity_amount: electricityAmount,
          total_amount: 1200 + electricityAmount,
          status: 'unpaid'
        }
      })
      .filter(Boolean)

    if (assignedTenants.length === 0) {
      setMessage('No approved tenants with assigned rooms were found.')
      setLoading(false)
      return
    }

    const newBills = assignedTenants.filter(bill =>
      !existingBills.some(
        existing =>
          existing.tenant_id === bill.tenant_id &&
          existing.billing_month === bill.billing_month
      )
    )

    if (newBills.length === 0) {
      setMessage('Bills have already been generated for this month.')
      setLoading(false)
      return
    }

    const { error } = await supabase
      .from('bills')
      .insert(newBills)

    if (error) {
      setMessage('Bill generation failed: ' + error.message)
    } else {
      setMessage(
        `${newBills.length} tenant bill(s) generated successfully!`
      )
      await loadData()
    }

    setLoading(false)
  }

  return (
    <>
      <PageHeader
        icon="billing"
        title="Billing Management"
        subtitle="Generate monthly bills for tenants with assigned rooms."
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
        <style>{BM_CSS}</style>

        <h2>Generate Monthly Bills</h2>

        <div className="bm-row">
          <div className="bm-field">
            <label htmlFor="bm-month">Billing Month</label>

            <input
              id="bm-month"
              type="month"
              value={billingMonth}
              onChange={e => setBillingMonth(e.target.value)}
              required
            />
          </div>

          <button
            onClick={generateBills}
            disabled={loading}
          >
            {loading ? 'Generating Bills...' : 'Generate Monthly Bills'}
          </button>
        </div>
      </section>

      <section className="dash-section">
        <h2>Billing Information</h2>

        <div className="stat-grid">
          <StatCard
            icon="rooms"
            label="Room and water"
            value="₱1,100"
          />

          <StatCard
            icon="electricity"
            label="Wi-Fi"
            value="₱100"
          />

          <StatCard
            small
            icon="electricity"
            label="Electricity"
            value="Shared by occupants"
            note="Divided using the saved room electricity charge and occupant count."
          />
        </div>
      </section>
    </>
  )
}

export default BillingManagement
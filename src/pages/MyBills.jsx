import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import { PageHeader, Pill } from '../components/DashboardLayout'

const MB_CSS = `
.dashboard .mb-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 24px;
}

.dashboard .mb-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 22px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
}

.dashboard .mb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.dashboard .mb-head h3 { margin: 0; font-size: 1.05rem; }

.dashboard .mb-lines {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.dashboard .mb-line {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--muted);
}

.dashboard .mb-line strong { color: var(--stone); font-weight: 600; }

.dashboard .mb-total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.dashboard .mb-total strong { font-size: 1.4rem; }
`

function formatCurrency(amount) {
  return `₱${Number(amount).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

function MyBills() {
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadBills() {
      const { data: userData } = await supabase.auth.getUser()

      if (!userData.user) {
        setMessage('Please log in to view your bills.')
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('bills')
        .select('*')
        .eq('tenant_id', userData.user.id)
        .order('billing_month', { ascending: false })

      if (error) {
        setMessage('Unable to load bills: ' + error.message)
      } else {
        setBills(data || [])
        if (!data || data.length === 0) {
          setMessage('You do not have any bills yet.')
        }
      }

      setLoading(false)
    }

    loadBills()
  }, [])

  return (
    <>
      <PageHeader
        icon="billing"
        title="My Bills"
        subtitle="View your monthly boarding house bills."
      />

      <section className="dash-section">
        <style>{MB_CSS}</style>

        <h2>Monthly Bills</h2>

        {loading && <p className="dash-muted">Loading your bills...</p>}
        {message && <p className="dash-muted">{message}</p>}

        <div className="mb-grid">
          {bills.map((bill) => (
            <div key={bill.id} className="mb-card">
              <div className="mb-head">
                <h3>
                  {new Date(bill.billing_month).toLocaleDateString('en-PH', {
                    month: 'long',
                    year: 'numeric',
                    timeZone: 'UTC'
                  })}
                </h3>

                <Pill tone={bill.status === 'paid' ? 'success' : 'warning'}>
                  {bill.status.replace(/_/g, ' ').toUpperCase()}
                </Pill>
              </div>

              <ul className="mb-lines">
                <li className="mb-line">
                  <span>Room + Water</span>
                  <strong>{formatCurrency(bill.room_water_amount)}</strong>
                </li>

                <li className="mb-line">
                  <span>Wi-Fi</span>
                  <strong>{formatCurrency(bill.wifi_amount)}</strong>
                </li>

                <li className="mb-line">
                  <span>Electricity</span>
                  <strong>{formatCurrency(bill.electricity_amount)}</strong>
                </li>
              </ul>

              <div className="mb-total">
                <span>Total</span>
                <strong>{formatCurrency(bill.total_amount)}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

export default MyBills
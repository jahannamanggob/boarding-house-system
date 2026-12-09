
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function MyPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  async function loadPayments() {
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase
      .from('payments')
      .select(`
        id,
        amount_paid,
        payment_date,
        payment_method,
        reference_number,
        bills (
          billing_month,
          total_amount
        )
      `)
      .order('payment_date', { ascending: false })

    if (error) {
      setMessage('Unable to load payment records: ' + error.message)
    } else {
      setPayments(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadPayments()
  }, [])

  return (
    <div>
      <h2>My Payment History</h2>
      <p>View your recorded boarding house payments.</p>

      {loading && <p>Loading payment records...</p>}

      {!loading && payments.length === 0 && (
        <p>No payment records found.</p>
      )}

      {message && <p>{message}</p>}

      {payments.map(payment => (
        <div
          key={payment.id}
          style={{
            border: '1px solid #ccc',
            borderRadius: '8px',
            padding: '15px',
            margin: '12px 0'
          }}
        >
          <h3>
            Billing Month: {payment.bills?.billing_month || 'Unknown'}
          </h3>

          <p>
            Amount Paid: ₱
            {Number(payment.amount_paid).toFixed(2)}
          </p>

          <p>Payment Date: {payment.payment_date}</p>

          <p>
            Payment Method: {payment.payment_method}
          </p>

          <p>
            Reference Number: {payment.reference_number || 'None'}
          </p>

          <p>
            Total Bill: ₱
            {Number(payment.bills?.total_amount || 0).toFixed(2)}
          </p>
        </div>
      ))}

      <button onClick={loadPayments}>
        Refresh Payment History
      </button>
    </div>
  )
}

export default MyPayments

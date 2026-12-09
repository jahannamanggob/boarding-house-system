import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import { Icon, PageHeader, Pill } from '../components/DashboardLayout'

const PM_CSS = `
.dashboard .pm-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px 24px;
  align-items: end;
}

.dashboard .pm-field { display: flex; flex-direction: column; gap: 8px; }
.dashboard .pm-field input,
.dashboard .pm-field select { width: 100%; margin: 0; }
.dashboard .pm-wide { grid-column: 1 / -1; }
.dashboard .pm-submit { grid-column: 1 / -1; justify-self: start; }
.dashboard .pm-method { text-transform: capitalize; }

@media (max-width: 640px) {
  .dashboard .pm-form { grid-template-columns: minmax(0, 1fr); }
}
`

function formatCurrency(amount) {
  return `₱${Number(amount).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

function PaymentManagement() {
  const [bills, setBills] = useState([])
  const [payments, setPayments] = useState([])
  const [selectedBill, setSelectedBill] = useState('')
  const [amountPaid, setAmountPaid] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadData() {
    setMessage('Loading payment information...')

    const [billResult, paymentResult] = await Promise.all([
      supabase
        .from('bills')
        .select('id, tenant_id, billing_month, total_amount, status')
        .order('billing_month', { ascending: false }),

      supabase
        .from('payments')
        .select('*')
        .order('payment_date', { ascending: false })
    ])

    if (billResult.error || paymentResult.error) {
      setMessage(
        'Unable to load information: ' +
        (billResult.error?.message || paymentResult.error?.message)
      )
      return
    }

    setBills(billResult.data || [])
    setPayments(paymentResult.data || [])
    setMessage('')
  }

  async function recordPayment(e) {
    e.preventDefault()

    if (!selectedBill || !amountPaid || Number(amountPaid) <= 0) {
      setMessage('Please select a bill and enter a valid payment amount.')
      return
    }

    const bill = bills.find(
      item => String(item.id) === selectedBill
    )

    if (!bill) {
      setMessage('Selected bill could not be found.')
      return
    }

    const billPayments = payments.filter(
      payment => payment.bill_id === bill.id
    )

    const alreadyPaid = billPayments.reduce(
      (sum, payment) => sum + Number(payment.amount_paid),
      0
    )

    const remaining = Number(bill.total_amount) - alreadyPaid

    if (Number(amountPaid) > remaining) {
      setMessage(
        `Payment exceeds the remaining balance of ₱${remaining.toFixed(2)}.`
      )
      return
    }

    setSaving(true)
    setMessage('')

    const { error } = await supabase
      .from('payments')
      .insert({
        bill_id: bill.id,
        amount_paid: Number(amountPaid),
        payment_method: paymentMethod,
        reference_number: referenceNumber || null
      })

    if (error) {
      setMessage('Payment recording failed: ' + error.message)
      setSaving(false)
      return
    }

    const newPaidAmount = alreadyPaid + Number(amountPaid)
    const newStatus =
      newPaidAmount >= Number(bill.total_amount)
        ? 'paid'
        : 'partially_paid'

    const { error: updateError } = await supabase
      .from('bills')
      .update({ status: newStatus })
      .eq('id', bill.id)

    if (updateError) {
      setMessage(
        'Payment was saved, but bill status could not be updated: ' +
        updateError.message
      )
    } else {
      setMessage('Payment recorded successfully!')
    }

    setSelectedBill('')
    setAmountPaid('')
    setPaymentMethod('cash')
    setReferenceNumber('')

    await loadData()
    setSaving(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  return (
    <>
      <PageHeader
        icon="payments"
        title="Payment Management"
        subtitle="Record payments received from tenants."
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
        <style>{PM_CSS}</style>

        <h2>Record a Payment</h2>

        <form className="pm-form" onSubmit={recordPayment}>
          <div className="pm-field pm-wide">
            <label htmlFor="pm-bill">Select Bill</label>

            <select
              id="pm-bill"
              value={selectedBill}
              onChange={e => setSelectedBill(e.target.value)}
              required
            >
              <option value="">Choose a bill</option>

              {bills
                .filter(bill => bill.status !== 'paid')
                .map(bill => (
                  <option key={bill.id} value={bill.id}>
                    {bill.billing_month} - ₱
                    {Number(bill.total_amount).toFixed(2)} - {bill.status}
                  </option>
                ))}
            </select>
          </div>

          <div className="pm-field">
            <label htmlFor="pm-amount">Amount Paid (₱)</label>

            <input
              id="pm-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amountPaid}
              onChange={e => setAmountPaid(e.target.value)}
              placeholder="Enter amount received"
              required
            />
          </div>

          <div className="pm-field">
            <label htmlFor="pm-method">Payment Method</label>

            <select
              id="pm-method"
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value)}
            >
              <option value="cash">Cash</option>
              <option value="bank">Bank</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="pm-field pm-wide">
            <label htmlFor="pm-ref">Reference Number (Optional)</label>

            <input
              id="pm-ref"
              type="text"
              value={referenceNumber}
              onChange={e => setReferenceNumber(e.target.value)}
              placeholder="Enter reference number"
            />
          </div>

          <button type="submit" className="pm-submit" disabled={saving}>
            {saving ? 'Saving Payment...' : 'Record Payment'}
          </button>
        </form>
      </section>

      <section className="dash-section">
        <h2>Payment Records</h2>

        {payments.length === 0 ? (
          <p className="dash-muted">No payment records yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Payment Date</th>
                  <th>Amount Paid</th>
                  <th>Method</th>
                  <th>Reference Number</th>
                </tr>
              </thead>

              <tbody>
                {payments.map(payment => (
                  <tr key={payment.id}>
                    <td>{payment.payment_date}</td>
                    <td>{formatCurrency(payment.amount_paid)}</td>
                    <td>
                      <span className="pm-method">
                        <Pill>{payment.payment_method}</Pill>
                      </span>
                    </td>
                    <td>{payment.reference_number || 'None'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

export default PaymentManagement
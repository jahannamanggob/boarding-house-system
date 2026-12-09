import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import RoomManagement from './RoomManagement'
import TenantManagement from './TenantManagement'
import ElectricityManagement from './ElectricityManagement'
import BillingManagement from './BillingManagement'
import PaymentManagement from './PaymentManagement'
import CleaningManagement from './CleaningManagement'
import AnnouncementManagement from './AnnouncementManagement'
import DashboardLayout, { StatCard } from '../components/DashboardLayout'

function AdminDashboard() {
  const [activePage, setActivePage] = useState('home')
  const [pendingTenants, setPendingTenants] = useState([])
  const [recentPayments, setRecentPayments] = useState([])

  const [summary, setSummary] = useState({
    rooms: 0,
    occupants: 0,
    availableSlots: 0,
    approvedTenants: 0,
    pendingTenants: 0,
    unpaidBills: 0,
    totalCollected: 0,
    outstandingBalance: 0
  })

  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    setLoading(true)
    setMessage('')

    const [
      roomsResult,
      assignmentsResult,
      approvedResult,
      pendingResult,
      billsResult,
      paymentsResult
    ] = await Promise.all([
      supabase.from('rooms')
        .select('id, capacity'),

      supabase.from('room_assignments')
        .select('room_id')
        .is('end_date', null),

      supabase.from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'tenant')
        .eq('approval_status', 'approved'),

      supabase.from('profiles')
        .select('*')
        .eq('role', 'tenant')
        .eq('approval_status', 'pending')
        .order('created_at', { ascending: false }),

      supabase.from('bills')
        .select('id, tenant_id, billing_month, total_amount, status'),

      supabase.from('payments')
        .select('id, bill_id, amount_paid, payment_date, payment_method, reference_number')
        .order('payment_date', { ascending: false })
    ])

    const errors = [
      roomsResult.error,
      assignmentsResult.error,
      approvedResult.error,
      pendingResult.error,
      billsResult.error,
      paymentsResult.error
    ].filter(Boolean)

    if (errors.length > 0) {
      setMessage(errors.map(error => error.message).join(' | '))
    }

    const rooms = roomsResult.data || []
    const assignments = assignmentsResult.data || []
    const bills = billsResult.data || []
    const payments = paymentsResult.data || []

    const occupants = assignments.length

    const totalCapacity = rooms.reduce(
      (total, room) => total + Number(room.capacity || 0),
      0
    )

    const availableSlots = Math.max(
      0,
      totalCapacity - occupants
    )

    const totalCollected = payments.reduce(
      (total, payment) =>
        total + Number(payment.amount_paid || 0),
      0
    )

    const totalBilled = bills.reduce(
      (total, bill) =>
        total + Number(bill.total_amount || 0),
      0
    )

    const outstandingBalance = Math.max(
      0,
      totalBilled - totalCollected
    )

    const unpaidBills = bills.filter(
      bill => ['unpaid', 'partially_paid'].includes(bill.status)
    ).length

    setSummary({
      rooms: rooms.length,
      occupants,
      availableSlots,
      approvedTenants: approvedResult.count || 0,
      pendingTenants: pendingResult.data?.length || 0,
      unpaidBills,
      totalCollected,
      outstandingBalance
    })

    setPendingTenants(pendingResult.data || [])

    const latestPayments = payments.slice(0, 5)

    const billIds = [
      ...new Set(latestPayments.map(payment => payment.bill_id))
    ]

    let paymentBills = []
    let tenantProfiles = []

    if (billIds.length > 0) {
      const { data: billData, error: billError } = await supabase
        .from('bills')
        .select('id, tenant_id, billing_month')
        .in('id', billIds)

      if (billError) {
        setMessage(prev =>
          prev ? `${prev} | ${billError.message}` : billError.message
        )
      }

      paymentBills = billData || []

      const tenantIds = [
        ...new Set(paymentBills.map(bill => bill.tenant_id))
      ]

      if (tenantIds.length > 0) {
        const { data: profiles, error: profilesError } =
          await supabase
            .from('profiles')
            .select('id, full_name')
            .in('id', tenantIds)

        if (profilesError) {
          setMessage(prev =>
            prev
              ? `${prev} | ${profilesError.message}`
              : profilesError.message
          )
        }

        tenantProfiles = profiles || []
      }
    }

    const formattedPayments = latestPayments.map(payment => {
      const bill = paymentBills.find(
        item => item.id === payment.bill_id
      )

      const tenant = tenantProfiles.find(
        item => item.id === bill?.tenant_id
      )

      return {
        ...payment,
        tenantName: tenant?.full_name || 'Unknown tenant',
        billingMonth: bill?.billing_month || 'Unknown'
      }
    })

    setRecentPayments(formattedPayments)
    setLoading(false)
  }

  async function handleApproval(tenantId, status) {
    setMessage('')

    const { error } = await supabase
      .from('profiles')
      .update({ approval_status: status })
      .eq('id', tenantId)

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage(`Tenant ${status} successfully!`)
    await loadDashboard()
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(error.message)
    }
  }

  function renderPage() {
    switch (activePage) {
      case 'rooms':
        return <RoomManagement />

      case 'tenants':
        return <TenantManagement />

      case 'electricity':
        return <ElectricityManagement />

      case 'billing':
        return <BillingManagement />

      case 'payments':
        return <PaymentManagement />

      case 'cleaning':
        return <CleaningManagement />

      case 'announcements':
        return <AnnouncementManagement />

      default:
        return null
    }
  }

  const navItems = [
    { key: 'home', label: 'Dashboard', icon: 'dashboard' },
    { key: 'rooms', label: 'Room Management', icon: 'rooms' },
    { key: 'tenants', label: 'Tenant Management', icon: 'tenants' },
    { key: 'electricity', label: 'Electricity Management', icon: 'electricity' },
    { key: 'billing', label: 'Billing Management', icon: 'billing' },
    { key: 'payments', label: 'Payment Management', icon: 'payments' },
    { key: 'cleaning', label: 'Cleaning Management', icon: 'cleaning' },
    { key: 'announcements', label: 'Announcements', icon: 'announcements' }
  ]

  if (activePage !== 'home') {
    const activeLabel = navItems.find(item => item.key === activePage)?.label

    return (
      <DashboardLayout
        portal="Admin"
        items={navItems}
        activeKey={activePage}
        onNavigate={setActivePage}
        onLogout={handleLogout}
      >
        <header className="dash-page-header">
          <div>
            <h1>{activeLabel}</h1>
            <p>Boarding House Management System</p>
          </div>
        </header>
        {renderPage()}
      </DashboardLayout>
    )
  }

  function formatCurrency(amount) {
    return `₱${Number(amount).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  const overviewCards = [
    { icon: 'rooms', label: 'Total Rooms', value: summary.rooms },
    { icon: 'tenants', label: 'Total Occupants', value: summary.occupants },
    { icon: 'door', label: 'Available Slots', value: summary.availableSlots },
    { icon: 'userCheck', label: 'Approved Tenants', value: summary.approvedTenants },
    { icon: 'clock', label: 'Pending Applications', value: summary.pendingTenants },
    { icon: 'alert', label: 'Unpaid / Partial Bills', value: summary.unpaidBills }
  ]

  return (
    <DashboardLayout
      portal="Admin"
      items={navItems}
      activeKey="home"
      onNavigate={setActivePage}
      onLogout={handleLogout}
    >
      <header className="dash-page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome to the Boarding House Management System.</p>
        </div>
        <button className="btn-secondary" onClick={loadDashboard}>
          Refresh
        </button>
      </header>

      {message && <p className="dash-message">{message}</p>}

      <section className="dash-section">
        <h2>Dashboard Overview</h2>

        {loading ? (
          <p className="dash-muted">Loading dashboard summary...</p>
        ) : (
          <div className="stat-grid">
            {overviewCards.map(card => (
              <StatCard
                key={card.label}
                icon={card.icon}
                label={card.label}
                value={card.value}
              />
            ))}
          </div>
        )}
      </section>

      {!loading && (
        <>
          <section className="dash-section">
            <h2>Financial Overview</h2>

            <div className="stat-grid">
              <StatCard
                icon="payments"
                label="Total Payments Collected"
                value={formatCurrency(summary.totalCollected)}
                dark
                small
              />
              <StatCard
                icon="billing"
                label="Outstanding Balance"
                value={formatCurrency(summary.outstandingBalance)}
                dark
                small
              />
            </div>
          </section>

          <section className="dash-section">
            <h2>Recent Payments</h2>

            {recentPayments.length === 0 ? (
              <p className="dash-muted">No payment records available.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Tenant</th>
                      <th>Billing Month</th>
                      <th>Amount Paid</th>
                      <th>Date</th>
                      <th>Method</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPayments.map(payment => (
                      <tr key={payment.id}>
                        <td>{payment.tenantName}</td>
                        <td>{payment.billingMonth}</td>
                        <td>{formatCurrency(payment.amount_paid)}</td>
                        <td>{payment.payment_date}</td>
                        <td>{payment.payment_method}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <section className="dash-section">
        <h2>Pending Tenant Registrations</h2>

        {loading ? (
          <p className="dash-muted">Loading pending tenants...</p>
        ) : pendingTenants.length === 0 ? (
          <p className="dash-muted">No pending tenant registrations.</p>
        ) : (
          <div className="tenant-grid">
            {pendingTenants.map(tenant => (
              <div key={tenant.id} className="tenant-card">
                <p><strong>Name:</strong> {tenant.full_name}</p>
                <p><strong>Email:</strong> {tenant.email}</p>
                <p><strong>Contact:</strong> {tenant.contact_number || 'None'}</p>

                <div className="tenant-actions">
                  <button onClick={() => handleApproval(tenant.id, 'approved')}>
                    Approve
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => handleApproval(tenant.id, 'rejected')}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </DashboardLayout>
  )
}

export default AdminDashboard
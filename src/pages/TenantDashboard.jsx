import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import DashboardLayout, { Icon, StatCard } from '../components/DashboardLayout'

import MyBills from './MyBills'
import MyPayments from './MyPayments'
import MyRoom from './MyRoom'
import TenantProfile from './TenantProfile'
import TenantCleaningSchedule from './TenantCleaningSchedule'
import TenantAnnouncements from './TenantAnnouncements'

const NAV_ITEMS = [
  { key: 'home', label: 'Dashboard', icon: 'dashboard' },
  { key: 'profile', label: 'My Profile', icon: 'profile' },
  { key: 'room', label: 'My Room', icon: 'room' },
  { key: 'bills', label: 'My Bills', icon: 'billing' },
  { key: 'payments', label: 'My Payment Records', icon: 'payments' },
  { key: 'cleaning', label: 'Cleaning Schedule', icon: 'cleaning' },
  { key: 'announcements', label: 'Announcements', icon: 'announcements' }
]

function formatCurrency(amount) {
  return `₱${Number(amount).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

function TenantDashboard() {
  const [profile, setProfile] = useState(null)
  const [activePage, setActivePage] = useState('home')
  const [loading, setLoading] = useState(true)

  const [summary, setSummary] = useState({
    room: 'Not assigned',
    billMonth: 'No bill available',
    totalBill: 0,
    amountPaid: 0,
    balance: 0,
    paymentStatus: 'No bill',
    cleaningWeek: 'No schedule available'
  })

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    setLoading(true)

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setLoading(false)
      return
    }

    const { data: profileData, error: profileError } =
      await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    if (profileError) {
      alert(profileError.message)
      setLoading(false)
      return
    }

    setProfile(profileData)

    let roomNumber = 'Not assigned'
    let cleaningWeek = 'No schedule available'

    const { data: assignment } = await supabase
      .from('room_assignments')
      .select('room_id, rooms(room_number)')
      .eq('tenant_id', user.id)
      .is('end_date', null)
      .maybeSingle()

    if (assignment) {
      roomNumber = assignment.rooms?.room_number || 'Not assigned'

      const { data: cleaningData } = await supabase
        .from('cleaning_schedule_rooms')
        .select(`
          cleaning_schedules (
            week_start,
            week_end
          )
        `)
        .eq('room_id', assignment.room_id)

      const schedules = (cleaningData || [])
        .map(item => item.cleaning_schedules)
        .filter(Boolean)
        .sort((a, b) =>
          new Date(b.week_start) - new Date(a.week_start)
        )

      if (schedules.length > 0) {
        const latest = schedules[0]

        cleaningWeek =
          `${latest.week_start} to ${latest.week_end}`
      }
    }

    const { data: bills } = await supabase
      .from('bills')
      .select('*')
      .eq('tenant_id', user.id)
      .order('billing_month', { ascending: false })
      .limit(1)

    let billMonth = 'No bill available'
    let totalBill = 0
    let amountPaid = 0
    let balance = 0
    let paymentStatus = 'No bill'

    if (bills && bills.length > 0) {
      const bill = bills[0]

      billMonth = bill.billing_month
      totalBill = Number(bill.total_amount) || 0
      paymentStatus = bill.status

      const { data: payments } = await supabase
        .from('payments')
        .select('amount_paid')
        .eq('bill_id', bill.id)

      amountPaid = (payments || []).reduce(
        (total, payment) =>
          total + Number(payment.amount_paid || 0),
        0
      )

      balance = Math.max(0, totalBill - amountPaid)
    }

    setSummary({
      room: roomNumber,
      billMonth,
      totalBill,
      amountPaid,
      balance,
      paymentStatus,
      cleaningWeek
    })

    setLoading(false)
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(error.message)
    }
  }

  function backToDashboard() {
    setActivePage('home')
    loadDashboard()
  }

  function handleNavigate(key) {
    if (key === 'home') {
      backToDashboard()
    } else {
      setActivePage(key)
    }
  }

  if (!loading && !profile) {
    return <p>Unable to load your profile.</p>
  }

  const subPages = {
    profile: <TenantProfile />,
    room: <MyRoom />,
    bills: <MyBills />,
    payments: <MyPayments />,
    cleaning: <TenantCleaningSchedule />,
    announcements: <TenantAnnouncements />
  }

  return (
    <DashboardLayout
      portal="Tenant"
      items={NAV_ITEMS}
      activeKey={activePage}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
    >
      {activePage !== 'home' ? (
        subPages[activePage]
      ) : loading || !profile ? (
        <p className="dash-muted">Loading dashboard...</p>
      ) : (
        <>
          <div className="dash-page-header">
            <div>
              <h1>Welcome, {profile.full_name}!</h1>
              <p>Manage and view your boarding house information.</p>
            </div>

            <button
              className="btn-secondary btn-with-icon"
              onClick={loadDashboard}
            >
              <Icon name="refresh" size={16} />
              Refresh
            </button>
          </div>

          <section className="dash-section">
            <h2>Dashboard Summary</h2>

            <div className="stat-grid">
              <StatCard
                icon="room"
                label="Assigned Room"
                value={summary.room}
              />

              <StatCard
                icon="billing"
                label="Latest Bill"
                value={formatCurrency(summary.totalBill)}
                note={summary.billMonth}
              />

              <StatCard
                icon="alert"
                label="Remaining Balance"
                value={formatCurrency(summary.balance)}
                note={`Status: ${String(summary.paymentStatus).replace(/_/g, ' ')}`}
              />

              <StatCard
                icon="payments"
                label="Total Amount Paid"
                value={formatCurrency(summary.amountPaid)}
              />

              <StatCard
                small
                icon="cleaning"
                label="Cleaning Schedule"
                value={summary.cleaningWeek}
              />
            </div>
          </section>
        </>
      )}
    </DashboardLayout>
  )
}

export default TenantDashboard
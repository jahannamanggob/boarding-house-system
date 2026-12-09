import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

import Login, { ResetPassword } from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import TenantDashboard from './pages/TenantDashboard'

function App() {
  const [session, setSession] = useState(null)
  const [role, setRole] = useState(null)
  const [approvalStatus, setApprovalStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [recovering, setRecovering] = useState(false)

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setError('Logout failed: ' + error.message)
    }
  }

  useEffect(() => {
    let active = true

    async function checkUser(currentSession) {
      if (!currentSession) {
        if (active) {
          setSession(null)
          setRole(null)
          setApprovalStatus(null)
          setError('')
          setLoading(false)
        }
        return
      }

      if (active) {
        setSession(currentSession)
        setLoading(true)
        setError('')
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('role, approval_status')
        .eq('id', currentSession.user.id)
        .single()

      if (!active) return

      if (error) {
        setError('Unable to load account information: ' + error.message)
        setLoading(false)
        return
      }

      setRole(data.role)
      setApprovalStatus(data.approval_status)
      setLoading(false)
    }

    async function initializeApp() {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        if (active) {
          setError(error.message)
          setLoading(false)
        }
        return
      }

      await checkUser(data.session)
    }

    initializeApp()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (event === 'PASSWORD_RECOVERY' && active) {
          setRecovering(true)
        }

        setTimeout(() => {
          if (active) checkUser(newSession)
        }, 0)
      }
    )

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  if (recovering) {
    return <ResetPassword onDone={() => setRecovering(false)} />
  }

  if (loading) return <h2>Loading your account...</h2>

  if (error) return <p>{error}</p>

  if (!session) return <Login />

  if (role === 'admin') return <AdminDashboard />

  if (role === 'tenant' && approvalStatus === 'approved') {
    return <TenantDashboard />
  }

  if (role === 'tenant') {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px' }}>
        <h2>
          {approvalStatus === 'pending'
            ? 'Your account is waiting for admin approval.'
            : 'Your registration was rejected. Please contact the admin.'}
        </h2>

        <button onClick={handleLogout}>
          Log Out
        </button>
      </div>
    )
  }

  return <h2>Your account does not have access to this system.</h2>
}

export default App
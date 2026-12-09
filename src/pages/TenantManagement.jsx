import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

import { Avatar, Icon, InfoLine, PageHeader, Pill } from '../components/DashboardLayout'

const TM_CSS = `
.dashboard .tm-search { position: relative; }

.dashboard .tm-search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  color: var(--muted);
  pointer-events: none;
}

.dashboard .tm-search input {
  width: min(360px, 100%);
  margin: 0;
  padding-left: 44px;
}

.dashboard .tm-list { display: flex; flex-direction: column; gap: 20px; }

.dashboard .tm-row {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.3fr) auto;
  gap: 28px;
  align-items: center;
  padding: 20px 24px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  border-left: 4px solid var(--sage);
  border-radius: 16px;
}

.dashboard .tm-identity {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
}

.dashboard .tm-identity-text { min-width: 0; overflow-wrap: anywhere; }
.dashboard .tm-row h3 { margin: 0 0 8px; font-size: 1.1rem; }
.dashboard .tm-row .info-line:last-child { margin-bottom: 0; }

.dashboard .tm-meta {
  padding-left: 28px;
  border-left: 1px solid var(--line);
}

.dashboard .tm-meta .info-line > span:last-child {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
  white-space: nowrap;
}

.dashboard .tm-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 14px;
}

.dashboard .tm-details {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 16px 24px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.dashboard .tm-detail-label {
  display: block;
  margin-bottom: 2px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
}

.dashboard .tm-detail-value { overflow-wrap: anywhere; }

@media (max-width: 1180px) {
  .dashboard .tm-row { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
  .dashboard .tm-actions {
    grid-column: 1 / -1;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
@media (max-width: 900px) {
  .dashboard .tm-row { grid-template-columns: minmax(0, 1fr); gap: 18px; }
  .dashboard .tm-meta { padding-left: 0; border-left: 0; }
  .dashboard .tm-actions {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
`

function TenantAvatar({ name, src }) {
  const [failed, setFailed] = useState(false)

  if (src && !failed) {
    return (
      <span className="avatar" style={{ width: 64, height: 64 }}>
        <img
          src={src}
          alt={`${name}'s profile`}
          onError={() => setFailed(true)}
        />
      </span>
    )
  }

  return <Avatar name={name} size={64} />
}

function approvalPill(status) {
  const label = (status || 'unknown').toUpperCase()

  if (status === 'approved') {
    return <Pill tone="success" icon="checkCircle">{label}</Pill>
  }

  if (status === 'pending') {
    return <Pill tone="warning" icon="clock">{label}</Pill>
  }

  return <Pill icon="alert">{label}</Pill>
}

function TenantManagement() {
  const [tenants, setTenants] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    loadTenants()
  }, [])

  async function loadTenants() {
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        email,
        contact_number,
        approval_status,
        created_at,
        avatar_url,
        room_assignments (
          id,
          start_date,
          end_date,
          rooms (
            room_number
          )
        )
      `)
      .eq('role', 'tenant')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage(error.message)
    } else {
      setTenants(data || [])
    }

    setLoading(false)
  }

  const filteredTenants = tenants.filter(tenant => {
    const searchValue = search.toLowerCase()

    return (
      (tenant.full_name || '').toLowerCase().includes(searchValue) ||
      (tenant.email || '').toLowerCase().includes(searchValue) ||
      (tenant.contact_number || '').toLowerCase().includes(searchValue)
    )
  })

  function getAvatarUrl(avatarPath) {
    if (!avatarPath) return null

    const { data } = supabase.storage
      .from('profile-pictures')
      .getPublicUrl(avatarPath)

    return data.publicUrl
  }

  return (
    <>
      <PageHeader
        icon="tenants"
        title="Tenant Management"
        subtitle="View registered tenants and their room assignments."
      >
        <div className="tm-search">
          <span className="tm-search-icon">
            <Icon name="search" size={18} />
          </span>

          <input
            type="text"
            placeholder="Search by name, email, or contact number..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <button
          className="btn-secondary btn-with-icon"
          onClick={loadTenants}
          disabled={loading}
        >
          <Icon name="refresh" size={16} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </PageHeader>

      {message && (
        <p className="dash-message" role="alert">
          {message}
        </p>
      )}

      <section className="dash-section">
        <style>{TM_CSS}</style>

        <h2>Total Registered Tenants: {tenants.length}</h2>

        {loading ? (
          <p className="dash-muted">Loading tenants...</p>
        ) : filteredTenants.length === 0 ? (
          <p className="dash-muted">No tenants found.</p>
        ) : (
          <div className="tm-list">
            {filteredTenants.map(tenant => {
              const activeAssignment =
                tenant.room_assignments?.find(
                  assignment => assignment.end_date === null
                )

              const assignedRoom =
                activeAssignment?.rooms?.room_number

              const avatarUrl = getAvatarUrl(tenant.avatar_url)
              const registered = new Date(tenant.created_at).toLocaleDateString()
              const isOpen = expandedId === tenant.id

              return (
                <div key={tenant.id} className="tm-row">
                  <div className="tm-identity">
                    <TenantAvatar name={tenant.full_name} src={avatarUrl} />

                    <div className="tm-identity-text">
                      <h3>{tenant.full_name}</h3>

                      <InfoLine icon="mail">{tenant.email}</InfoLine>

                      <InfoLine icon="phone">
                        {tenant.contact_number || 'Not provided'}
                      </InfoLine>
                    </div>
                  </div>

                  <div className="tm-meta">
                    <InfoLine icon="calendar">Registered: {registered}</InfoLine>

                    <InfoLine icon="room">
                      Room: {assignedRoom || 'Not assigned'}
                    </InfoLine>

                    <InfoLine icon="checkCircle">
                      Assignment:{' '}
                      {activeAssignment ? (
                        <Pill tone="success">Currently Assigned</Pill>
                      ) : (
                        <Pill>Not Assigned</Pill>
                      )}
                    </InfoLine>
                  </div>

                  <div className="tm-actions">
                    {approvalPill(tenant.approval_status)}

                    <button
                      className="btn-secondary btn-with-icon"
                      aria-expanded={isOpen}
                      onClick={() => setExpandedId(isOpen ? null : tenant.id)}
                    >
                      <Icon name="eye" size={16} />
                      {isOpen ? 'Hide Details' : 'View Details'}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="tm-details">
                      <div>
                        <span className="tm-detail-label">Email</span>
                        <span className="tm-detail-value">{tenant.email}</span>
                      </div>

                      <div>
                        <span className="tm-detail-label">Contact</span>
                        <span className="tm-detail-value">
                          {tenant.contact_number || 'Not provided'}
                        </span>
                      </div>

                      <div>
                        <span className="tm-detail-label">Registration Date</span>
                        <span className="tm-detail-value">{registered}</span>
                      </div>

                      <div>
                        <span className="tm-detail-label">Approval Status</span>
                        <span className="tm-detail-value">
                          {tenant.approval_status?.toUpperCase()}
                        </span>
                      </div>

                      <div>
                        <span className="tm-detail-label">Assigned Room</span>
                        <span className="tm-detail-value">
                          {assignedRoom || 'Not assigned'}
                        </span>
                      </div>

                      <div>
                        <span className="tm-detail-label">Assignment Status</span>
                        <span className="tm-detail-value">
                          {activeAssignment ? 'Currently Assigned' : 'Not Assigned'}
                        </span>
                      </div>

                      {activeAssignment?.start_date && (
                        <div>
                          <span className="tm-detail-label">Assigned Since</span>
                          <span className="tm-detail-value">
                            {new Date(activeAssignment.start_date).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}

export default TenantManagement
import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

import { Avatar, Icon, InfoLine, PageHeader, Pill } from '../components/DashboardLayout'

const TP_CSS = `
.dashboard .tp-hero {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 28px;
}

.dashboard .tp-hero-text { min-width: 0; }
.dashboard .tp-hero h2 { margin: 0 0 4px; }
.dashboard .tp-hero p { margin: 0 0 16px; color: var(--muted); overflow-wrap: anywhere; }
.dashboard .tp-hint { margin: 10px 0 0; font-size: 0.8rem; color: var(--muted); }

.dashboard .tp-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px;
}

.dashboard .tp-block h3 { margin: 0 0 20px; font-size: 1.05rem; }
.dashboard .tp-row { margin-bottom: 18px; }
.dashboard .tp-row:last-child { margin-bottom: 0; }

.dashboard .tp-label {
  display: block;
  margin-bottom: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
}

.dashboard .tp-row .info-line { margin: 0; overflow-wrap: anywhere; }
.dashboard .tp-cap { text-transform: capitalize; }

@media (max-width: 760px) {
  .dashboard .tp-grid { grid-template-columns: minmax(0, 1fr); }
}
`

function TenantProfile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState(null)

  const fileInputRef = useRef(null)

  useEffect(() => {
    loadProfile()
  }, [])

  async function loadProfile() {
    setLoading(true)
    setMessage('')

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('Unable to identify your account.')
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select(`
        full_name,
        email,
        contact_number,
        role,
        approval_status,
        created_at,
        avatar_url
      `)
      .eq('id', user.id)
      .single()

    if (error) {
      setMessage(error.message)
    } else {
      setProfile(data)
    }

    setLoading(false)
  }

  async function handlePictureUpload(event) {
    const file = event.target.files?.[0]

    if (!file) return

    setMessage('')

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setMessage('Please upload a JPG, PNG, or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage('Image must not exceed 2 MB.')
      event.target.value = ''
      return
    }

    setUploading(true)

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('Unable to identify your account.')
      }

      const filePath = `${user.id}/avatar`

      const { error: uploadError } = await supabase.storage
        .from('profile-pictures')
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type,
          cacheControl: '3600'
        })

      if (uploadError) {
        throw uploadError
      }

      // Save only the user's own avatar path.
      const { error: updateError } = await supabase.rpc(
        'update_my_avatar',
        { p_avatar_path: filePath }
      )

      if (updateError) {
        throw updateError
      }

      setProfile(previous => ({
        ...previous,
        avatar_url: filePath
      }))

      setPreview(null)
      setMessage('Profile picture updated successfully!')
    } catch (error) {
      setMessage(error.message || 'Unable to upload profile picture.')
    } finally {
      setUploading(false)

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  function getAvatarUrl() {
    if (!profile?.avatar_url) return null

    const { data } = supabase.storage
      .from('profile-pictures')
      .getPublicUrl(profile.avatar_url)

    return `${data.publicUrl}?t=${Date.now()}`
  }

  if (loading) {
    return <p className="dash-muted">Loading your profile...</p>
  }

  if (message && !profile) {
    return <p className="dash-message">{message}</p>
  }

  if (!profile) {
    return <p className="dash-muted">Profile information not found.</p>
  }

  const avatarUrl = getAvatarUrl()
  const status = profile.approval_status

  return (
    <>
      <PageHeader
        icon="profile"
        title="My Profile"
        subtitle="View and manage your personal account information."
      >
        <button
          className="btn-secondary btn-with-icon"
          onClick={loadProfile}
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
        <style>{TP_CSS}</style>

        <div className="tp-hero">
          <Avatar
            name={profile.full_name}
            src={preview || avatarUrl}
            size={104}
          />

          <div className="tp-hero-text">
            <h2>{profile.full_name}</h2>
            <p>{profile.email}</p>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              ref={fileInputRef}
              onChange={handlePictureUpload}
              style={{ display: 'none' }}
            />

            <button
              type="button"
              className="btn-with-icon"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <Icon name="profile" size={16} />
              {uploading ? 'Uploading...' : 'Change Profile Picture'}
            </button>

            <p className="tp-hint">
              JPG, PNG, or WEBP. Maximum size: 2 MB.
            </p>
          </div>
        </div>
      </section>

      <section className="dash-section">
        <div className="tp-grid">
          <div className="tp-block">
            <h3>Personal Information</h3>

            <div className="tp-row">
              <span className="tp-label">Full Name</span>
              <InfoLine icon="profile">{profile.full_name}</InfoLine>
            </div>

            <div className="tp-row">
              <span className="tp-label">Email Address</span>
              <InfoLine icon="mail">{profile.email}</InfoLine>
            </div>

            <div className="tp-row">
              <span className="tp-label">Contact Number</span>
              <InfoLine icon="phone">
                {profile.contact_number || 'Not provided'}
              </InfoLine>
            </div>
          </div>

          <div className="tp-block">
            <h3>Account Information</h3>

            <div className="tp-row">
              <span className="tp-label">Account Role</span>
              <InfoLine icon="userCheck">
                <span className="tp-cap">{profile.role}</span>
              </InfoLine>
            </div>

            <div className="tp-row">
              <span className="tp-label">Account Status</span>

              {status === 'approved' ? (
                <Pill tone="success" icon="checkCircle">APPROVED</Pill>
              ) : status === 'pending' ? (
                <Pill tone="warning" icon="clock">PENDING</Pill>
              ) : (
                <Pill icon="alert">{(status || 'unknown').toUpperCase()}</Pill>
              )}
            </div>

            <div className="tp-row">
              <span className="tp-label">Registration Date</span>
              <InfoLine icon="calendar">
                {new Date(profile.created_at).toLocaleDateString()}
              </InfoLine>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default TenantProfile
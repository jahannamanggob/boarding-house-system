
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function AnnouncementManagement() {
  const [announcements, setAnnouncements] = useState([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')

  useEffect(() => {
    loadAnnouncements()
  }, [])

  async function loadAnnouncements() {
    setLoading(true)

    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setStatusMessage('Unable to load announcements: ' + error.message)
    } else {
      setAnnouncements(data || [])
    }

    setLoading(false)
  }

  async function handlePost(event) {
    event.preventDefault()
    setStatusMessage('')

    if (!title.trim() || !message.trim()) {
      setStatusMessage('Please enter both a title and message.')
      return
    }

    setSaving(true)

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setStatusMessage('Unable to identify your admin account.')
      setSaving(false)
      return
    }

    const { error } = await supabase
      .from('announcements')
      .insert([{
        title: title.trim(),
        message: message.trim(),
        posted_by: user.id
      }])

    if (error) {
      setStatusMessage('Unable to post announcement: ' + error.message)
    } else {
      setStatusMessage('Announcement posted successfully!')
      setTitle('')
      setMessage('')
      await loadAnnouncements()
    }

    setSaving(false)
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this announcement?'
    )

    if (!confirmed) return

    setStatusMessage('')

    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id)

    if (error) {
      setStatusMessage('Unable to delete announcement: ' + error.message)
    } else {
      setStatusMessage('Announcement deleted successfully!')
      await loadAnnouncements()
    }
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2>Announcement Management</h2>

      <p>Create and manage announcements for your tenants.</p>

      <hr />

      <h3>Create Announcement</h3>

      <form onSubmit={handlePost}>
        <div style={{ marginBottom: '15px' }}>
          <label>Announcement Title</label>
          <br />

          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Enter announcement title"
            required
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '10px'
            }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Announcement Message</label>
          <br />

          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Write your announcement here..."
            rows="5"
            required
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '10px'
            }}
          />
        </div>

        <button type="submit" disabled={saving}>
          {saving ? 'Posting...' : 'Post Announcement'}
        </button>
      </form>

      {statusMessage && (
        <p style={{ marginTop: '15px' }}>
          {statusMessage}
        </p>
      )}

      <hr />

      <h3>Posted Announcements</h3>

      {loading ? (
        <p>Loading announcements...</p>
      ) : announcements.length === 0 ? (
        <p>No announcements posted yet.</p>
      ) : (
        announcements.map(announcement => (
          <div
            key={announcement.id}
            style={{
              border: '1px solid #ccc',
              borderRadius: '8px',
              padding: '15px',
              marginBottom: '15px'
            }}
          >
            <h3>{announcement.title}</h3>

            <p>{announcement.message}</p>

            <small>
              Posted: {new Date(announcement.created_at).toLocaleString()}
            </small>

            <br />
            <br />

            <button
              onClick={() => handleDelete(announcement.id)}
            >
              Delete Announcement
            </button>
          </div>
        ))
      )}

      <button onClick={loadAnnouncements}>
        Refresh Announcements
      </button>
    </div>
  )
}

export default AnnouncementManagement

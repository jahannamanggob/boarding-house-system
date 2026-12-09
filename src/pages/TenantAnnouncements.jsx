
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function TenantAnnouncements() {
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadAnnouncements()
  }, [])

  async function loadAnnouncements() {
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase
      .from('announcements')
      .select('id, title, message, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage('Unable to load announcements: ' + error.message)
    } else {
      setAnnouncements(data || [])
    }

    setLoading(false)
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2>Announcements</h2>

      <p>View important announcements from the boarding house admin.</p>

      <hr />

      {loading ? (
        <p>Loading announcements...</p>
      ) : announcements.length === 0 ? (
        <p>No announcements available.</p>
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
          </div>
        ))
      )}

      {message && <p>{message}</p>}

      <button onClick={loadAnnouncements}>
        Refresh Announcements
      </button>
    </div>
  )
}

export default TenantAnnouncements

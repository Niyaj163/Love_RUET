import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiPlus, FiCalendar, FiMapPin, FiUsers } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { useEvents } from '../hooks/useEvents'
import LoadingSpinner from '../components/LoadingSpinner'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import EmptyState from '../components/EmptyState'

export default function Events() {
  const { user } = useAuth()
  const { events, loading } = useEvents()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [filter, setFilter] = useState('upcoming') // upcoming, past, all

  const now = new Date()
  const filteredEvents = events.filter(event => {
    const eventDate = new Date(event.event_date)
    if (filter === 'upcoming') return eventDate >= now
    if (filter === 'past') return eventDate < now
    return true
  })

  const eventTypeColors = {
    hackathon: 'bg-red-100 text-red-700',
    workshop: 'bg-blue-100 text-blue-700',
    seminar: 'bg-green-100 text-green-700',
    club_event: 'bg-purple-100 text-purple-700',
    announcement: 'bg-yellow-100 text-yellow-700',
    other: 'bg-gray-100 text-gray-700',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">Events & Announcements</h1>
          <p className="text-gray-600 mt-1">Stay updated with campus activities</p>
        </div>
        {user?.role === 'faculty' || user?.role === 'admin' ? (
          <Button onClick={() => setShowCreateModal(true)}>
            <FiPlus className="w-4 h-4" />
            Create Event
          </Button>
        ) : null}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {['upcoming', 'past', 'all'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              filter === f
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={FiCalendar}
          title="No events found"
          description="Check back later for new events"
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEvents.map(event => (
            <Link key={event.id} to={`/events/${event.id}`}>
              <Card hover className="h-full">
                <span className={`inline-block px-2 py-0.5 ${eventTypeColors[event.event_type]} text-xs font-medium rounded mb-3 capitalize`}>
                  {event.event_type.replace('_', ' ')}
                </span>
                <h3 className="font-bold text-lg mb-2 line-clamp-2">{event.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-2 mb-3">{event.description}</p>
                <div className="space-y-1.5 text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <FiCalendar className="w-3.5 h-3.5" />
                    <span>{new Date(event.event_date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}</span>
                  </div>
                  {event.location && (
                    <div className="flex items-center gap-2">
                      <FiMapPin className="w-3.5 h-3.5" />
                      <span>{event.location}</span>
                    </div>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {showCreateModal && (
        <CreateEventModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false)
            toast.success('Event created!')
          }}
        />
      )}
    </div>
  )
}

function CreateEventModal({ onClose, onCreated }) {
  const [data, setData] = useState({
    title: '',
    description: '',
    event_date: '',
    location: '',
    event_type: 'workshop',
    organizer: '',
    max_participants: '',
  })
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)

    const { createEvent } = await import('../services/eventService')
    const { user } = await import('../contexts/AuthContext').then(m => m.useAuth())

    const { error } = await createEvent({
      eventData: {
        ...data,
        max_participants: data.max_participants ? parseInt(data.max_participants) : null,
      },
      userId: user.id,
    })

    setSubmitting(false)
    if (error) {
      toast.error('Failed to create event')
    } else {
      onCreated()
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Create Event</h2>
            <button onClick={onClose}>✕</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Title *"
              value={data.title}
              onChange={e => setData(prev => ({ ...prev, title: e.target.value }))}
              required
            />

            <div>
              <label className="block text-sm font-medium mb-1">Description *</label>
              <textarea
                value={data.description}
                onChange={e => setData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Date & Time *"
                type="datetime-local"
                value={data.event_date}
                onChange={e => setData(prev => ({ ...prev, event_date: e.target.value }))}
                required
              />
              <Input
                label="Location"
                value={data.location}
                onChange={e => setData(prev => ({ ...prev, location: e.target.value }))}
                placeholder="e.g., CSE Building Room 301"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select
                  value={data.event_type}
                  onChange={e => setData(prev => ({ ...prev, event_type: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="workshop">Workshop</option>
                  <option value="hackathon">Hackathon</option>
                  <option value="seminar">Seminar</option>
                  <option value="club_event">Club Event</option>
                  <option value="announcement">Announcement</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <Input
                label="Max Participants"
                type="number"
                value={data.max_participants}
                onChange={e => setData(prev => ({ ...prev, max_participants: e.target.value }))}
                placeholder="Optional"
              />
            </div>

            <Input
              label="Organizer"
              value={data.organizer}
              onChange={e => setData(prev => ({ ...prev, organizer: e.target.value }))}
              placeholder="e.g., RUET Computer Society"
            />

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" loading={submitting} className="flex-1">
                Create Event
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
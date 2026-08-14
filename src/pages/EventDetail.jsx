import { useParams, Link } from 'react-router-dom'
import { FiArrowLeft, FiMapPin, FiCalendar, FiUsers, FiCheckCircle } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useEvent } from '../hooks/useEvents'
import LoadingSpinner from '../components/LoadingSpinner'
import Card from '../components/Card'
import Button from '../components/Button'

export default function EventDetail() {
  const { id } = useParams()
  const { event, userRSVP, loading, rsvp, removeRSVP } = useEvent(id)

  async function handleRSVP() {
    const { error } = await rsvp('going')
    if (error) {
      toast.error('Failed to RSVP')
    } else {
      toast.success('You\'re going! See you there 🎉')
    }
  }

  async function handleRemoveRSVP() {
    const { error } = await removeRSVP()
    if (error) {
      toast.error('Failed to update RSVP')
    } else {
      toast.success('RSVP removed')
    }
  }

  if (loading) return <LoadingSpinner />

  if (!event) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Event not found</p>
        <Link to="/events" className="text-primary-600 hover:underline">Back to events</Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/events" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900">
        <FiArrowLeft className="w-4 h-4" />
        Back to events
      </Link>

      <Card>
        <span className="inline-block px-2 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded mb-3 capitalize">
          {event.event_type.replace('_', ' ')}
        </span>
        <h1 className="text-3xl font-bold mb-4">{event.title}</h1>

        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-2 text-gray-700">
            <FiCalendar className="w-4 h-4 text-gray-500" />
            <span>{new Date(event.event_date).toLocaleString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}</span>
          </div>
          {event.location && (
            <div className="flex items-center gap-2 text-gray-700">
              <FiMapPin className="w-4 h-4 text-gray-500" />
              <span>{event.location}</span>
            </div>
          )}
          {event.organizer && (
            <div className="flex items-center gap-2 text-gray-700">
              <FiUsers className="w-4 h-4 text-gray-500" />
              <span>Organized by {event.organizer}</span>
            </div>
          )}
        </div>

        <div className="prose prose-sm max-w-none mb-6">
          <p className="whitespace-pre-wrap">{event.description}</p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div>
            <p className="text-sm text-gray-600">
              <strong>{event.rsvp_count || 0}</strong> people going
              {event.max_participants && ` · ${event.max_participants} max`}
            </p>
          </div>
          <div>
            {userRSVP ? (
              <Button variant="secondary" onClick={handleRemoveRSVP}>
                <FiCheckCircle className="w-4 h-4 text-green-500" />
                You're Going
              </Button>
            ) : (
              <Button onClick={handleRSVP}>
                RSVP - I'm Going
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
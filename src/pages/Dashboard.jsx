import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useResources } from '../hooks/useResources'
import { useQuestions } from '../hooks/useForum'
import { useEvents } from '../hooks/useEvents'
import {
  FiBook,
  FiMessageSquare,
  FiCalendar,
  FiCpu,
  FiArrowRight,
  FiUpload,
} from 'react-icons/fi'
import LoadingSpinner from '../components/LoadingSpinner'
import Card from '../components/Card'
import Button from '../components/Button'

export default function Dashboard() {
  const { profile } = useAuth()
  const { resources, loading: loadingResources } = useResources()
  const { questions, loading: loadingQuestions } = useQuestions()
  const { events, loading: loadingEvents } = useEvents({ upcoming: true })

  const stats = [
    {
      label: 'Total Resources',
      value: resources.length,
      icon: FiBook,
      color: 'bg-blue-100 text-blue-600',
      link: '/resources',
    },
    {
      label: 'Open Questions',
      value: questions.filter(q => !q.is_resolved).length,
      icon: FiMessageSquare,
      color: 'bg-green-100 text-green-600',
      link: '/forum',
    },
    {
      label: 'Upcoming Events',
      value: events.length,
      icon: FiCalendar,
      color: 'bg-purple-100 text-purple-600',
      link: '/events',
    },
    {
      label: 'AI Conversations',
      value: '∞',
      icon: FiCpu,
      color: 'bg-pink-100 text-pink-600',
      link: '/study-buddy',
    },
  ]

  const recentResources = resources.slice(0, 3)
  const recentQuestions = questions.slice(0, 3)
  const upcomingEvents = events.slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {profile?.full_name?.split(' ')[0] || 'Student'}! 👋
        </h1>
        <p className="text-primary-100">
          {profile?.department && `${profile.department}`}
          {profile?.semester && ` · Semester ${profile.semester}`}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(stat => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.label}
              to={stat.link}
              className="bg-white rounded-xl p-5 border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </Link>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <h2 className="font-bold text-lg mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link to="/resources">
            <Button variant="outline" className="w-full">
              <FiUpload className="w-4 h-4" />
              Upload Resource
            </Button>
          </Link>
          <Link to="/forum">
            <Button variant="outline" className="w-full">
              <FiMessageSquare className="w-4 h-4" />
              Ask Question
            </Button>
          </Link>
          <Link to="/events">
            <Button variant="outline" className="w-full">
              <FiCalendar className="w-4 h-4" />
              View Events
            </Button>
          </Link>
          <Link to="/study-buddy">
            <Button variant="primary" className="w-full">
              <FiCpu className="w-4 h-4" />
              AI Study Buddy
            </Button>
          </Link>
        </div>
      </Card>

      {/* Recent activity grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Recent Resources */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Recent Resources</h3>
            <Link to="/resources" className="text-primary-600 text-sm hover:underline flex items-center gap-1">
              View all <FiArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loadingResources ? (
            <LoadingSpinner size="sm" />
          ) : recentResources.length === 0 ? (
            <p className="text-gray-500 text-sm py-4 text-center">No resources yet</p>
          ) : (
            <div className="space-y-3">
              {recentResources.map(resource => (
                <Link
                  key={resource.id}
                  to={`/resources/${resource.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <p className="font-medium text-sm line-clamp-1">{resource.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {resource.course_code} · {resource.department?.split('(')[0]}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Questions */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Recent Questions</h3>
            <Link to="/forum" className="text-primary-600 text-sm hover:underline flex items-center gap-1">
              View all <FiArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loadingQuestions ? (
            <LoadingSpinner size="sm" />
          ) : recentQuestions.length === 0 ? (
            <p className="text-gray-500 text-sm py-4 text-center">No questions yet</p>
          ) : (
            <div className="space-y-3">
              {recentQuestions.map(question => (
                <Link
                  key={question.id}
                  to={`/forum/${question.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <p className="font-medium text-sm line-clamp-1">{question.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {question.answer_count || 0} answers · {question.upvote_count || 0} upvotes
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming Events */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Upcoming Events</h3>
            <Link to="/events" className="text-primary-600 text-sm hover:underline flex items-center gap-1">
              View all <FiArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loadingEvents ? (
            <LoadingSpinner size="sm" />
          ) : upcomingEvents.length === 0 ? (
            <p className="text-gray-500 text-sm py-4 text-center">No upcoming events</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map(event => (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <p className="font-medium text-sm line-clamp-1">{event.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(event.event_date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                    {' · '}
                    {event.location || 'TBA'}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
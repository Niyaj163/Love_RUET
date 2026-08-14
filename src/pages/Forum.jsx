import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiPlus, FiCheckCircle, FiMessageSquare, FiThumbsUp } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { useQuestions } from '../hooks/useForum'
import LoadingSpinner from '../components/LoadingSpinner'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import EmptyState from '../components/EmptyState'

export default function Forum() {
  const { user } = useAuth()
  const { questions, loading, postQuestion } = useQuestions()
  const [showAskModal, setShowAskModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const filteredQuestions = questions.filter(q =>
    !searchQuery ||
    q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.body.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">Q&A Forum</h1>
          <p className="text-gray-600 mt-1">Ask questions, share knowledge, help peers</p>
        </div>
        <Button onClick={() => setShowAskModal(true)}>
          <FiPlus className="w-4 h-4" />
          Ask Question
        </Button>
      </div>

      {/* Search */}
      <Input
        placeholder="Search questions..."
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
      />

      {/* Questions list */}
      {loading ? (
        <LoadingSpinner />
      ) : filteredQuestions.length === 0 ? (
        <EmptyState
          icon={FiMessageSquare}
          title="No questions yet"
          description="Be the first to ask a question"
          action={
            <Button onClick={() => setShowAskModal(true)}>
              <FiPlus className="w-4 h-4" />
              Ask First Question
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map(question => (
            <Link key={question.id} to={`/forum/${question.id}`}>
              <Card hover>
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center justify-center min-w-[60px] text-center">
                    <div className="text-2xl font-bold text-primary-600">
                      {question.upvote_count || 0}
                    </div>
                    <div className="text-xs text-gray-500">votes</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-lg">{question.title}</h3>
                      {question.is_resolved && (
                        <FiCheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">{question.body}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                      {question.course_code && (
                        <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded">
                          {question.course_code}
                        </span>
                      )}
                      <span>{question.answer_count || 0} answers</span>
                      <span>·</span>
                      <span>by {question.asker?.full_name || 'Anonymous'}</span>
                      <span>·</span>
                      <span>{new Date(question.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Ask modal */}
      {showAskModal && (
        <AskQuestionModal
          onClose={() => setShowAskModal(false)}
          onSubmit={async (data) => {
            const { error } = await postQuestion(data)
            if (error) {
              toast.error('Failed to post question')
            } else {
              toast.success('Question posted!')
              setShowAskModal(false)
            }
          }}
        />
      )}
    </div>
  )
}

function AskQuestionModal({ onClose, onSubmit }) {
  const [data, setData] = useState({
    title: '',
    body: '',
    courseCode: '',
    tags: '',
  })
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    await onSubmit({
      ...data,
      tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
    })
    setSubmitting(false)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Ask a Question</h2>
            <button onClick={onClose} className="text-gray-500">✕</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Title *"
              value={data.title}
              onChange={e => setData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="What's your question?"
              required
            />

            <div>
              <label className="block text-sm font-medium mb-1">Details *</label>
              <textarea
                value={data.body}
                onChange={e => setData(prev => ({ ...prev, body: e.target.value }))}
                rows={5}
                required
                placeholder="Provide as much detail as possible..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Course Code"
                value={data.courseCode}
                onChange={e => setData(prev => ({ ...prev, courseCode: e.target.value }))}
                placeholder="e.g., CSE 303"
              />
              <Input
                label="Tags (comma separated)"
                value={data.tags}
                onChange={e => setData(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="algorithms, sorting"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" loading={submitting} className="flex-1">
                Post Question
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
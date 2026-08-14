import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
import {
  FiArrowLeft,
  FiThumbsUp,
  FiCheckCircle,
  FiCpu,
  FiSend,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { useQuestion } from '../hooks/useForum'
import { answerWithContext } from '../lib/openai'
import { semanticSearchResources } from '../services/resourceService'
import LoadingSpinner from '../components/LoadingSpinner'
import Card from '../components/Card'
import Button from '../components/Button'
import ReactMarkdown from 'react-markdown'

export default function QuestionDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const {
    question,
    loading,
    postAnswer,
    upvoteQuestion,
    upvoteAnswer,
    acceptAnswer,
  } = useQuestion(id)

  const [answerBody, setAnswerBody] = useState('')
  const [posting, setPosting] = useState(false)
  const [aiAnswer, setAiAnswer] = useState('')
  const [aiSources, setAiSources] = useState([])
  const [generatingAI, setGeneratingAI] = useState(false)

  async function handlePostAnswer(e) {
    e.preventDefault()
    if (!answerBody.trim()) return

    setPosting(true)
    const { error } = await postAnswer(answerBody)
    if (error) {
      toast.error('Failed to post answer')
    } else {
      toast.success('Answer posted!')
      setAnswerBody('')
    }
    setPosting(false)
  }

  async function handleAIAnswer() {
    if (!question) return
    setGeneratingAI(true)
    try {
      // 1. Search for relevant context in resources
      const contextChunks = await semanticSearchResources(
        `${question.title} ${question.body}`,
        3
      )

      // 2. Generate answer with context
      const { answer, sources } = await answerWithContext(
        question.title,
        contextChunks.map(c => ({
          text: c.chunk_text || c.description || c.title,
          metadata: { title: c.title, similarity: c.similarity },
        }))
      )

      setAiAnswer(answer)
      setAiSources(sources)
      toast.success('AI answer generated')
    } catch (err) {
      toast.error('Failed to generate AI answer')
      console.error(err)
    } finally {
      setGeneratingAI(false)
    }
  }

  if (loading) return <LoadingSpinner />

  if (!question) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Question not found</p>
        <Link to="/forum" className="text-primary-600 hover:underline">Back to forum</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/forum" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900">
        <FiArrowLeft className="w-4 h-4" />
        Back to forum
      </Link>

      {/* Question */}
      <Card>
        <div className="flex items-start gap-4">
          <button
            onClick={upvoteQuestion}
            className="flex flex-col items-center gap-1 px-3 py-2 hover:bg-gray-50 rounded-lg"
          >
            <FiThumbsUp className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-semibold">{question.upvote_count || 0}</span>
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <h1 className="text-2xl font-bold">{question.title}</h1>
              {question.is_resolved && (
                <FiCheckCircle className="w-6 h-6 text-green-500" />
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-3 flex-wrap">
              {question.course_code && (
                <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded font-medium">
                  {question.course_code}
                </span>
              )}
              <span>asked by {question.asker?.full_name || 'Anonymous'}</span>
              <span>·</span>
              <span>{new Date(question.created_at).toLocaleDateString()}</span>
            </div>
            <div className="markdown-content prose prose-sm max-w-none">
              <ReactMarkdown>{question.body}</ReactMarkdown>
            </div>
          </div>
        </div>
      </Card>

      {/* AI Answer Generator */}
      <Card className="bg-gradient-to-br from-primary-50 to-white border-primary-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
            <FiCpu className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold mb-1">AI Study Assistant</h3>
            <p className="text-sm text-gray-600 mb-3">
              Get an AI-generated answer based on uploaded course materials
            </p>
            <Button onClick={handleAIAnswer} loading={generatingAI} size="sm">
              <FiCpu className="w-4 h-4" />
              Generate AI Answer
            </Button>

            {aiAnswer && (
              <div className="mt-4 p-4 bg-white rounded-lg border border-primary-200">
                <div className="markdown-content prose prose-sm max-w-none">
                  <ReactMarkdown>{aiAnswer}</ReactMarkdown>
                </div>
                {aiSources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs font-semibold text-gray-700 mb-2">Sources:</p>
                    <ul className="text-xs text-gray-600 space-y-1">
                      {aiSources.map((src, idx) => (
                        <li key={idx}>
                          [{idx + 1}] {src.metadata?.title || 'Resource'}
                          {src.metadata?.similarity && (
                            <span className="text-gray-400 ml-1">
                              ({Math.round(src.metadata.similarity * 100)}% match)
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Answers */}
      <div>
        <h2 className="text-xl font-bold mb-3">
          {question.answers?.length || 0} {question.answers?.length === 1 ? 'Answer' : 'Answers'}
        </h2>

        {question.answers?.length > 0 ? (
          <div className="space-y-3">
            {question.answers.map(answer => (
              <Card key={answer.id} className={answer.is_accepted ? 'border-green-300 bg-green-50' : ''}>
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => upvoteAnswer(answer.id)}
                    className="flex flex-col items-center gap-1 px-2 py-1 hover:bg-gray-50 rounded"
                  >
                    <FiThumbsUp className="w-4 h-4 text-gray-600" />
                    <span className="text-xs font-semibold">{answer.upvote_count || 0}</span>
                  </button>
                  <div className="flex-1">
                    {answer.is_accepted && (
                      <div className="flex items-center gap-1 text-green-600 text-sm font-medium mb-2">
                        <FiCheckCircle className="w-4 h-4" />
                        Accepted Answer
                      </div>
                    )}
                    {answer.is_ai_generated && (
                      <span className="inline-block px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded mb-2">
                        AI Generated
                      </span>
                    )}
                    <div className="markdown-content prose prose-sm max-w-none">
                      <ReactMarkdown>{answer.body}</ReactMarkdown>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                      <p className="text-xs text-gray-500">
                        by {answer.answerer?.full_name || 'Anonymous'} ·{' '}
                        {new Date(answer.created_at).toLocaleDateString()}
                      </p>
                      {!answer.is_accepted && question.asked_by === user?.id && (
                        <button
                          onClick={() => acceptAnswer(answer.id)}
                          className="text-xs text-green-600 hover:underline font-medium"
                        >
                          Accept this answer
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm text-center py-8">
            No answers yet. Be the first to help!
          </p>
        )}
      </div>

      {/* Post answer */}
      <Card>
        <h3 className="font-bold mb-3">Your Answer</h3>
        <form onSubmit={handlePostAnswer} className="space-y-3">
          <textarea
            value={answerBody}
            onChange={e => setAnswerBody(e.target.value)}
            rows={5}
            placeholder="Write your answer here..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <Button type="submit" loading={posting}>
            <FiSend className="w-4 h-4" />
            Post Answer
          </Button>
        </form>
      </Card>
    </div>
  )
}
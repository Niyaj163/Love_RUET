import { useState, useRef, useEffect } from 'react'
import { FiSend, FiCpu, FiUser, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { chatCompletion, answerWithContext } from '../lib/openai'
import { semanticSearchResources } from '../services/resourceService'
import Card from '../components/Card'
import Button from '../components/Button'
import ReactMarkdown from 'react-markdown'

export default function StudyBuddy() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your AI Study Buddy. Ask me anything about your courses, and I'll use the uploaded materials to give you accurate answers with citations. 📚",
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState('rag') // 'rag' or 'chat'
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(e) {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      let response
      let sources = []

      if (mode === 'rag') {
        // RAG: search resources, then answer with context
        const contextChunks = await semanticSearchResources(input, 3)
        const contextData = contextChunks.map(c => ({
          text: c.description || c.title || '',
          metadata: { title: c.title, similarity: c.similarity },
        }))

        const result = await answerWithContext(input, contextData)
        response = result.answer
        sources = contextChunks
      } else {
        // Plain chat mode
        const completion = await chatCompletion([
          {
            role: 'system',
            content: 'You are a helpful AI study assistant for RUET (Rajshahi University of Engineering & Technology) students. Help them with their studies, explain concepts, and provide educational support. Be concise, accurate, and friendly.',
          },
          ...messages,
          userMessage,
        ], { temperature: 0.7, maxTokens: 800 })

        response = completion.choices[0].message.content
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response,
        sources: sources.length > 0 ? sources : null,
      }])
    } catch (err) {
      console.error(err)
      toast.error(err.message || 'Failed to get response')
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        isError: true,
      }])
    } finally {
      setLoading(false)
    }
  }

  function handleClear() {
    setMessages([messages[0]]) // Keep welcome message
  }

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col">
      {/* Header */}
      <Card className="mb-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center text-white">
              <FiCpu className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">AI Study Buddy</h1>
              <p className="text-sm text-gray-600">
                {mode === 'rag' ? 'Using uploaded course materials for accurate answers' : 'General chat mode'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMode('rag')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                mode === 'rag' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              RAG Mode
            </button>
            <button
              onClick={() => setMode('chat')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                mode === 'chat' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              Chat Mode
            </button>
            <Button variant="ghost" size="sm" onClick={handleClear}>
              <FiTrash2 className="w-4 h-4" />
              Clear
            </Button>
          </div>
        </div>
      </Card>

      {/* Messages */}
      <Card className="flex-1 overflow-y-auto mb-4">
        <div className="space-y-4">
          {messages.map((message, idx) => (
            <Message key={idx} message={message} />
          ))}
          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <FiCpu className="w-4 h-4 text-primary-600" />
              </div>
              <div className="flex-1 bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </Card>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={mode === 'rag' ? 'Ask about your course materials...' : 'Ask anything...'}
          disabled={loading}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50"
        />
        <Button type="submit" disabled={loading || !input.trim()} size="lg">
          <FiSend className="w-4 h-4" />
        </Button>
      </form>
    </div>
  )
}

function Message({ message }) {
  const isUser = message.role === 'user'
  const isError = message.isError

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-gray-700 text-white' : 'bg-primary-100 text-primary-600'
      }`}>
        {isUser ? <FiUser className="w-4 h-4" /> : <FiCpu className="w-4 h-4" />}
      </div>
      <div className={`flex-1 max-w-[80%] ${isUser ? 'text-right' : ''}`}>
        <div className={`inline-block rounded-lg p-3 ${
          isUser
            ? 'bg-primary-600 text-white'
            : isError
            ? 'bg-red-50 text-red-900 border border-red-200'
            : 'bg-gray-50 text-gray-900'
        }`}>
          <div className="markdown-content prose prose-sm max-w-none">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        </div>
        {message.sources && message.sources.length > 0 && (
          <div className="mt-2 text-xs text-gray-500">
            <p className="font-semibold mb-1">Sources used:</p>
            <ul className="space-y-0.5">
              {message.sources.slice(0, 3).map((src, idx) => (
                <li key={idx}>
                  · {src.title || src.course_code || 'Resource'}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
import { useState, useEffect, useCallback } from 'react'
import {
  getQuestions,
  getQuestion,
  postQuestion as postQuestionService,
  postAnswer as postAnswerService,
  upvoteQuestion,
  upvoteAnswer,
  acceptAnswer as acceptAnswerService,
} from '../services/forumService'
import { useAuth } from '../contexts/AuthContext'

export function useQuestions(initialFilters = {}) {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState(initialFilters)

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getQuestions(filters)
      setQuestions(data)
    } catch (err) {
      setError(err)
      console.error('Error fetching questions:', err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  const postQuestion = async ({ title, body, courseCode, tags }) => {
    try {
      const newQuestion = await postQuestionService({ title, body, courseCode, tags })
      setQuestions(prev => [newQuestion, ...prev])
      return { data: newQuestion, error: null }
    } catch (err) {
      console.error('Error posting question:', err)
      return { data: null, error: err }
    }
  }

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  useEffect(() => {
    fetchQuestions()
  }, [fetchQuestions])

  return {
    questions,
    loading,
    error,
    filters,
    postQuestion,
    updateFilters,
    refetch: fetchQuestions,
  }
}

export function useQuestion(id) {
  const [question, setQuestion] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()

  const fetchQuestion = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await getQuestion(id)
      setQuestion(data)
    } catch (err) {
      setError(err)
      console.error('Error fetching question:', err)
    } finally {
      setLoading(false)
    }
  }, [id])

  const postAnswer = async (body, isAiGenerated = false) => {
    try {
      const newAnswer = await postAnswerService({
        questionId: id,
        body,
        userId: user?.id,
        isAiGenerated,
      })
      setQuestion(prev => ({
        ...prev,
        answers: [...(prev?.answers || []), newAnswer],
        answer_count: (prev?.answer_count || 0) + 1,
      }))
      return { data: newAnswer, error: null }
    } catch (err) {
      console.error('Error posting answer:', err)
      return { data: null, error: err }
    }
  }

  const handleUpvoteQuestion = async () => {
    try {
      await upvoteQuestion(id)
      setQuestion(prev => ({ ...prev, upvote_count: (prev?.upvote_count || 0) + 1 }))
    } catch (err) {
      console.error('Error upvoting question:', err)
    }
  }

  const handleUpvoteAnswer = async (answerId) => {
    try {
      await upvoteAnswer(answerId)
      setQuestion(prev => ({
        ...prev,
        answers: prev.answers.map(a =>
          a.id === answerId ? { ...a, upvote_count: (a.upvote_count || 0) + 1 } : a
        ),
      }))
    } catch (err) {
      console.error('Error upvoting answer:', err)
    }
  }

  const handleAcceptAnswer = async (answerId) => {
    try {
      await acceptAnswerService(answerId, id)
      setQuestion(prev => ({
        ...prev,
        is_resolved: true,
        answers: prev.answers.map(a => ({
          ...a,
          is_accepted: a.id === answerId,
        })),
      }))
    } catch (err) {
      console.error('Error accepting answer:', err)
    }
  }

  useEffect(() => {
    fetchQuestion()
  }, [fetchQuestion])

  return {
    question,
    loading,
    error,
    postAnswer,
    upvoteQuestion: handleUpvoteQuestion,
    upvoteAnswer: handleUpvoteAnswer,
    acceptAnswer: handleAcceptAnswer,
    refetch: fetchQuestion,
  }
}

export default useQuestions
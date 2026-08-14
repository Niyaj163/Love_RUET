import supabase from '../lib/supabase'

// ============================================
// GET ALL QUESTIONS (with filters)
// ============================================
export async function getQuestions(filters = {}) {
  let query = supabase
    .from('questions')
    .select(`
      *,
      asker:profiles!asked_by(id, full_name, avatar_url, department, semester)
    `)
    .order('created_at', { ascending: false })

  if (filters.courseCode) {
    query = query.eq('course_code', filters.courseCode)
  }
  if (filters.isResolved !== undefined) {
    query = query.eq('is_resolved', filters.isResolved)
  }
  if (filters.search) {
    query = query.or(`title.ilike.%${filters.search}%,body.ilike.%${filters.search}%`)
  }
  if (filters.tag) {
    query = query.contains('tags', [filters.tag])
  }

  const { data, error } = await query
  if (error) throw error
  return data || []
}

// ============================================
// GET SINGLE QUESTION (with answers)
// ============================================
export async function getQuestion(id) {
  // Increment view count
  await supabase.rpc('increment_question_views', { question_id: id }).catch(() => {})

  const { data, error } = await supabase
    .from('questions')
    .select(`
      *,
      asker:profiles!asked_by(id, full_name, avatar_url, department, semester)
    `)
    .eq('id', id)
    .single()

  if (error) throw error

  // Fetch answers separately
  const { data: answers } = await supabase
    .from('answers')
    .select(`
      *,
      answerer:profiles!answered_by(id, full_name, avatar_url, department, semester)
    `)
    .eq('question_id', id)
    .order('is_accepted', { ascending: false })
    .order('upvote_count', { ascending: false })
    .order('created_at', { ascending: true })

  return {
    ...data,
    answers: answers || [],
  }
}

// ============================================
// POST NEW QUESTION
// ============================================
export async function postQuestion({ title, body, courseCode, tags, userId }) {
  const { data, error } = await supabase
    .from('questions')
    .insert([{
      title,
      body,
      course_code: courseCode,
      tags: tags || [],
      asked_by: userId,
    }])
    .select()
    .single()

  if (error) throw error
  return data
}

// ============================================
// POST ANSWER
// ============================================
export async function postAnswer({ questionId, body, userId, isAiGenerated = false }) {
  const { data, error } = await supabase
    .from('answers')
    .insert([{
      question_id: questionId,
      body,
      answered_by: userId,
      is_ai_generated: isAiGenerated,
    }])
    .select()
    .single()

  if (error) throw error

  // Increment answer count on question
  await supabase.rpc('increment_question_answers', { question_id: questionId }).catch(() => {})

  return data
}

// ============================================
// UPVOTE QUESTION
// ============================================
export async function upvoteQuestion(questionId) {
  const { data, error } = await supabase.rpc('increment_question_upvotes', {
    question_id: questionId,
  })

  if (error) throw error
  return data
}

// ============================================
// UPVOTE ANSWER
// ============================================
export async function upvoteAnswer(answerId) {
  const { data, error } = await supabase.rpc('increment_answer_upvotes', {
    answer_id: answerId,
  })

  if (error) throw error
  return data
}

// ============================================
// ACCEPT ANSWER
// ============================================
export async function acceptAnswer(answerId, questionId) {
  // 1. Unaccept all answers for this question
  await supabase
    .from('answers')
    .update({ is_accepted: false })
    .eq('question_id', questionId)

  // 2. Accept this answer
  const { data, error } = await supabase
    .from('answers')
    .update({ is_accepted: true })
    .eq('id', answerId)
    .select()
    .single()

  if (error) throw error

  // 3. Mark question as resolved
  await supabase
    .from('questions')
    .update({ is_resolved: true })
    .eq('id', questionId)

  return data
}

// ============================================
// DELETE QUESTION
// ============================================
export async function deleteQuestion(id) {
  const { error } = await supabase
    .from('questions')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// ============================================
// DELETE ANSWER
// ============================================
export async function deleteAnswer(id) {
  const { error } = await supabase
    .from('answers')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// ============================================
// SUBSCRIBE TO NEW ANSWERS (Realtime)
// ============================================
export function subscribeToAnswers(questionId, callback) {
  return supabase
    .channel(`answers-${questionId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'answers',
        filter: `question_id=eq.${questionId}`,
      },
      (payload) => {
        callback(payload.new)
      }
    )
    .subscribe()
}

export default {
  getQuestions,
  getQuestion,
  postQuestion,
  postAnswer,
  upvoteQuestion,
  upvoteAnswer,
  acceptAnswer,
  deleteQuestion,
  deleteAnswer,
  subscribeToAnswers,
}
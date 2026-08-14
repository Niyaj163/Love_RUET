import supabase from '../lib/supabase'

// ============================================
// GET ALL EVENTS (with filters)
// ============================================
export async function getEvents(filters = {}) {
  let query = supabase
    .from('events')
    .select(`
      *,
      creator:profiles!created_by(id, full_name, avatar_url)
    `)
    .order('event_date', { ascending: true })

  if (filters.eventType) {
    query = query.eq('event_type', filters.eventType)
  }
  if (filters.upcoming) {
    query = query.gte('event_date', new Date().toISOString())
  }
  if (filters.past) {
    query = query.lt('event_date', new Date().toISOString())
  }

  const { data, error } = await query
  if (error) throw error
  return data || []
}

// ============================================
// GET SINGLE EVENT
// ============================================
export async function getEvent(id) {
  const { data, error } = await supabase
    .from('events')
    .select(`
      *,
      creator:profiles!created_by(id, full_name, avatar_url)
    `)
    .eq('id', id)
    .single()

  if (error) throw error

  // Get RSVP count
  const { count } = await supabase
    .from('event_rsvps')
    .select('*', { count: 'exact', head: true })
    .eq('event_id', id)
    .eq('status', 'going')

  return {
    ...data,
    rsvp_count: count || 0,
  }
}

// ============================================
// CREATE EVENT
// ============================================
export async function createEvent({ eventData, userId }) {
  const { data, error } = await supabase
    .from('events')
    .insert([{
      ...eventData,
      created_by: userId,
    }])
    .select()
    .single()

  if (error) throw error
  return data
}

// ============================================
// UPDATE EVENT
// ============================================
export async function updateEvent(id, updates) {
  const { data, error } = await supabase
    .from('events')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

// ============================================
// DELETE EVENT
// ============================================
export async function deleteEvent(id) {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// ============================================
// RSVP TO EVENT
// ============================================
export async function rsvpToEvent({ eventId, userId, status = 'going' }) {
  const { data, error } = await supabase
    .from('event_rsvps')
    .upsert([{
      event_id: eventId,
      user_id: userId,
      status,
    }], {
      onConflict: 'event_id,user_id',
    })
    .select()
    .single()

  if (error) throw error
  return data
}

// ============================================
// REMOVE RSVP
// ============================================
export async function removeRSVP({ eventId, userId }) {
  const { error } = await supabase
    .from('event_rsvps')
    .delete()
    .eq('event_id', eventId)
    .eq('user_id', userId)

  if (error) throw error
}

// ============================================
// GET USER'S RSVP FOR EVENT
// ============================================
export async function getUserRSVP({ eventId, userId }) {
  const { data, error } = await supabase
    .from('event_rsvps')
    .select('*')
    .eq('event_id', eventId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  return data
}

// ============================================
// GET EVENT ATTENDEES
// ============================================
export async function getEventAttendees(eventId) {
  const { data, error } = await supabase
    .from('event_rsvps')
    .select(`
      *,
      user:profiles(id, full_name, avatar_url, department, semester)
    `)
    .eq('event_id', eventId)
    .eq('status', 'going')

  if (error) throw error
  return data || []
}

// ============================================
// SUBSCRIBE TO NEW EVENTS (Realtime)
// ============================================
export function subscribeToEvents(callback) {
  return supabase
    .channel('events-channel')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'events',
      },
      (payload) => {
        callback(payload.new)
      }
    )
    .subscribe()
}

export default {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  rsvpToEvent,
  removeRSVP,
  getUserRSVP,
  getEventAttendees,
  subscribeToEvents,
}
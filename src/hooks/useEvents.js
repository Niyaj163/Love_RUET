import { useState, useEffect, useCallback } from 'react'
import {
  getEvents,
  rsvpToEvent as rsvpService,
  removeRSVP as removeRSVPService,
  getUserRSVP,
} from '../services/eventService'
import { useAuth } from '../contexts/AuthContext'

export function useEvents(initialFilters = {}) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState(initialFilters)

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getEvents(filters)
      setEvents(data)
    } catch (err) {
      setError(err)
      console.error('Error fetching events:', err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  return {
    events,
    loading,
    error,
    filters,
    updateFilters,
    refetch: fetchEvents,
  }
}

export function useEvent(id) {
  const [event, setEvent] = useState(null)
  const [userRSVP, setUserRSVP] = useState(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const fetchEvent = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      const { getEvent } = await import('../services/eventService')
      const data = await getEvent(id)
      setEvent(data)

      // Fetch user's RSVP if logged in
      if (user) {
        const rsvp = await getUserRSVP({ eventId: id, userId: user.id })
        setUserRSVP(rsvp)
      }
    } catch (err) {
      console.error('Error fetching event:', err)
    } finally {
      setLoading(false)
    }
  }, [id, user])

  const handleRSVP = async (status = 'going') => {
    if (!user) return { error: new Error('Must be logged in') }

    try {
      const rsvp = await rsvpService({ eventId: id, userId: user.id, status })
      setUserRSVP(rsvp)
      setEvent(prev => ({ ...prev, rsvp_count: (prev?.rsvp_count || 0) + 1 }))
      return { data: rsvp, error: null }
    } catch (err) {
      console.error('Error RSVPing:', err)
      return { data: null, error: err }
    }
  }

  const handleRemoveRSVP = async () => {
    if (!user) return { error: new Error('Must be logged in') }

    try {
      await removeRSVPService({ eventId: id, userId: user.id })
      setUserRSVP(null)
      setEvent(prev => ({ ...prev, rsvp_count: Math.max(0, (prev?.rsvp_count || 0) - 1) }))
      return { error: null }
    } catch (err) {
      console.error('Error removing RSVP:', err)
      return { error: err }
    }
  }

  useEffect(() => {
    fetchEvent()
  }, [fetchEvent])

  return {
    event,
    userRSVP,
    loading,
    rsvp: handleRSVP,
    removeRSVP: handleRemoveRSVP,
    refetch: fetchEvent,
  }
}

export default useEvents
import { useState, useEffect, useCallback } from 'react'
import {
  getResources,
  uploadResource as uploadResourceService,
  deleteResource as deleteResourceService,
  semanticSearchResources,
} from '../services/resourceService'

export function useResources(initialFilters = {}) {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState(initialFilters)

  // Fetch resources
  const fetchResources = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getResources(filters)
      setResources(data)
    } catch (err) {
      setError(err)
      console.error('Error fetching resources:', err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  // Upload resource
  const uploadResource = async (file, metadata) => {
    try {
      const newResource = await uploadResourceService({ file, metadata })
      setResources(prev => [newResource, ...prev])
      return { data: newResource, error: null }
    } catch (err) {
      console.error('Error uploading resource:', err)
      return { data: null, error: err }
    }
  }

  // Delete resource
  const deleteResource = async (id) => {
    try {
      await deleteResourceService(id)
      setResources(prev => prev.filter(r => r.id !== id))
      return { error: null }
    } catch (err) {
      console.error('Error deleting resource:', err)
      return { error: err }
    }
  }

  // Semantic search
  const semanticSearch = async (query) => {
    try {
      setLoading(true)
      const results = await semanticSearchResources(query)
      setResources(results)
      return { data: results, error: null }
    } catch (err) {
      console.error('Error in semantic search:', err)
      return { data: null, error: err }
    } finally {
      setLoading(false)
    }
  }

  // Update filters
  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  // Reset filters
  const resetFilters = () => {
    setFilters({})
  }

  useEffect(() => {
    fetchResources()
  }, [fetchResources])

  return {
    resources,
    loading,
    error,
    filters,
    uploadResource,
    deleteResource,
    semanticSearch,
    updateFilters,
    resetFilters,
    refetch: fetchResources,
  }
}

export default useResources
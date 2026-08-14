import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FiSearch,
  FiFilter,
  FiUpload,
  FiBook,
  FiFileText,
  FiVideo,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { useResources } from '../hooks/useResources'
import LoadingSpinner from '../components/LoadingSpinner'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import EmptyState from '../components/EmptyState'

const RESOURCE_TYPES = [
  { value: 'notes', label: 'Notes', icon: FiFileText },
  { value: 'slides', label: 'Slides', icon: FiBook },
  { value: 'past_paper', label: 'Past Paper', icon: FiFileText },
  { value: 'video_link', label: 'Video', icon: FiVideo },
]

export default function Resources() {
  const { user } = useAuth()
  const {
    resources,
    loading,
    filters,
    uploadResource,
    semanticSearch,
    updateFilters,
    resetFilters,
  } = useResources()
  const [searchQuery, setSearchQuery] = useState('')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [searchMode, setSearchMode] = useState('keyword') // 'keyword' or 'semantic'

  async function handleSearch(e) {
    e.preventDefault()
    if (!searchQuery.trim()) return

    if (searchMode === 'semantic') {
      await semanticSearch(searchQuery)
      toast.success('AI semantic search completed')
    } else {
      updateFilters({ search: searchQuery })
    }
  }

  function handleTypeFilter(type) {
    updateFilters({ resourceType: type === filters.resourceType ? null : type })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">Resource Library</h1>
          <p className="text-gray-600 mt-1">
            Browse and share study materials with AI-powered search
          </p>
        </div>
        <Button onClick={() => setShowUploadModal(true)}>
          <FiUpload className="w-4 h-4" />
          Upload Resource
        </Button>
      </div>

      {/* Search bar */}
      <Card>
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={searchMode === 'semantic' ? 'Ask in natural language...' : 'Search resources...'}
                className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <Button type="submit">Search</Button>
          </div>

          {/* Search mode toggle */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Search mode:</span>
            <button
              type="button"
              onClick={() => setSearchMode('keyword')}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                searchMode === 'keyword'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Keyword
            </button>
            <button
              type="button"
              onClick={() => setSearchMode('semantic')}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                searchMode === 'semantic'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              AI Semantic
            </button>
          </div>
        </form>
      </Card>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <FiFilter className="w-4 h-4 text-gray-500 flex-shrink-0" />
        {RESOURCE_TYPES.map(type => {
          const Icon = type.icon
          return (
            <button
              key={type.value}
              onClick={() => handleTypeFilter(type.value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filters.resourceType === type.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {type.label}
            </button>
          )
        })}
        {(filters.resourceType || filters.search) && (
          <button
            onClick={() => { resetFilters(); setSearchQuery('') }}
            className="px-3 py-1.5 rounded-full text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Clear
          </button>
        )}
      </div>

      {/* Resources Grid */}
      {loading ? (
        <LoadingSpinner />
      ) : resources.length === 0 ? (
        <EmptyState
          icon={FiBook}
          title="No resources found"
          description="Try adjusting your filters or upload the first resource"
          action={
            <Button onClick={() => setShowUploadModal(true)}>
              <FiUpload className="w-4 h-4" />
              Upload Resource
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map(resource => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      )}

      {/* Upload modal */}
      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onUpload={async (file, metadata) => {
            const { error } = await uploadResource(file, metadata)
            if (error) {
              toast.error('Upload failed')
            } else {
              toast.success('Resource uploaded successfully')
              setShowUploadModal(false)
            }
          }}
        />
      )}
    </div>
  )
}

function ResourceCard({ resource }) {
  return (
    <Link to={`/resources/${resource.id}`}>
      <Card className="h-full">
        <div className="flex items-start justify-between mb-2">
          <span className="inline-block px-2 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded">
            {resource.course_code}
          </span>
          {resource.similarity && (
            <span className="text-xs text-gray-500">
              {Math.round(resource.similarity * 100)}% match
            </span>
          )}
        </div>
        <h3 className="font-semibold mb-2 line-clamp-2">{resource.title}</h3>
        {resource.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mb-3">{resource.description}</p>
        )}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="capitalize">{resource.resource_type.replace('_', ' ')}</span>
          <span>{resource.download_count || 0} downloads</span>
        </div>
      </Card>
    </Link>
  )
}

function UploadModal({ onClose, onUpload }) {
  const [file, setFile] = useState(null)
  const [metadata, setMetadata] = useState({
    title: '',
    description: '',
    course_code: '',
    course_name: '',
    semester: '',
    department: '',
    resource_type: 'notes',
    tags: '',
  })
  const [uploading, setUploading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file) return toast.error('Please select a file')

    setUploading(true)
    await onUpload(file, {
      ...metadata,
      tags: metadata.tags.split(',').map(t => t.trim()).filter(Boolean),
      semester: parseInt(metadata.semester),
    })
    setUploading(false)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Upload Resource</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">File *</label>
              <input
                type="file"
                onChange={e => setFile(e.target.files[0])}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <Input
              label="Title *"
              value={metadata.title}
              onChange={e => setMetadata(prev => ({ ...prev, title: e.target.value }))}
              required
            />

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={metadata.description}
                onChange={e => setMetadata(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Course Code *"
                value={metadata.course_code}
                onChange={e => setMetadata(prev => ({ ...prev, course_code: e.target.value }))}
                required
              />
              <Input
                label="Course Name *"
                value={metadata.course_name}
                onChange={e => setMetadata(prev => ({ ...prev, course_name: e.target.value }))}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Semester *"
                type="number"
                value={metadata.semester}
                onChange={e => setMetadata(prev => ({ ...prev, semester: e.target.value }))}
                required
              />
              <div>
                <label className="block text-sm font-medium mb-1">Department *</label>
                <input
                  type="text"
                  value={metadata.department}
                  onChange={e => setMetadata(prev => ({ ...prev, department: e.target.value }))}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Resource Type</label>
              <select
                value={metadata.resource_type}
                onChange={e => setMetadata(prev => ({ ...prev, resource_type: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="notes">Notes</option>
                <option value="slides">Slides</option>
                <option value="past_paper">Past Paper</option>
                <option value="book">Book</option>
                <option value="video_link">Video Link</option>
                <option value="other">Other</option>
              </select>
            </div>

            <Input
              label="Tags (comma separated)"
              value={metadata.tags}
              onChange={e => setMetadata(prev => ({ ...prev, tags: e.target.value }))}
              placeholder="algorithms, data structures, exam"
            />

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" loading={uploading} className="flex-1">
                Upload
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
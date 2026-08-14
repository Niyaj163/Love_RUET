import { useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { FiArrowLeft, FiDownload, FiEye, FiCpu } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { getResource } from '../services/resourceService'
import { summarizeText } from '../lib/openai'
import LoadingSpinner from '../components/LoadingSpinner'
import Card from '../components/Card'
import Button from '../components/Button'

export default function ResourceDetail() {
  const { id } = useParams()
  const [resource, setResource] = useState(null)
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState('')
  const [summarizing, setSummarizing] = useState(false)

  useEffect(() => {
    loadResource()
  }, [id])

  async function loadResource() {
    try {
      const data = await getResource(id)
      setResource(data)
    } catch (err) {
      toast.error('Failed to load resource')
    } finally {
      setLoading(false)
    }
  }

  async function handleSummarize() {
    if (!resource.description) {
      toast.error('No description available to summarize')
      return
    }
    setSummarizing(true)
    try {
      const result = await summarizeText(resource.description)
      setSummary(result)
      toast.success('Summary generated')
    } catch (err) {
      toast.error('Failed to generate summary')
    } finally {
      setSummarizing(false)
    }
  }

  function handleDownload() {
    window.open(resource.file_url, '_blank')
  }

  if (loading) return <LoadingSpinner />

  if (!resource) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Resource not found</p>
        <Link to="/resources" className="text-primary-600 hover:underline mt-2 inline-block">
          Back to resources
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <Link
        to="/resources"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back to resources
      </Link>

      {/* Resource header */}
      <Card>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <span className="inline-block px-2 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded mb-2">
              {resource.course_code}
            </span>
            <h1 className="text-2xl font-bold">{resource.title}</h1>
          </div>
          <Button onClick={handleDownload}>
            <FiDownload className="w-4 h-4" />
            Download
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Course</p>
            <p className="font-medium">{resource.course_name}</p>
          </div>
          <div>
            <p className="text-gray-500">Department</p>
            <p className="font-medium">{resource.department}</p>
          </div>
          <div>
            <p className="text-gray-500">Semester</p>
            <p className="font-medium">{resource.semester}</p>
          </div>
          <div>
            <p className="text-gray-500">Type</p>
            <p className="font-medium capitalize">{resource.resource_type.replace('_', ' ')}</p>
          </div>
        </div>
      </Card>

      {/* Description */}
      {resource.description && (
        <Card>
          <h2 className="font-bold text-lg mb-3">Description</h2>
          <p className="text-gray-700 whitespace-pre-wrap">{resource.description}</p>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={handleSummarize}
              loading={summarizing}
              disabled={!resource.description}
            >
              <FiCpu className="w-4 h-4" />
              {summarizing ? 'Generating...' : 'AI Summarize'}
            </Button>
          </div>

          {summary && (
            <div className="mt-4 p-4 bg-primary-50 rounded-lg border border-primary-200">
              <p className="text-sm font-semibold text-primary-900 mb-2 flex items-center gap-2">
                <FiCpu className="w-4 h-4" />
                AI Summary
              </p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{summary}</p>
            </div>
          )}
        </Card>
      )}

      {/* Stats */}
      <Card>
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <FiDownload className="w-4 h-4 text-gray-500" />
            <span>{resource.download_count || 0} downloads</span>
          </div>
          <div className="flex items-center gap-2">
            <FiEye className="w-4 h-4 text-gray-500" />
            <span>{resource.view_count || 0} views</span>
          </div>
        </div>
      </Card>

      {/* Uploader info */}
      {resource.uploader && (
        <Card>
          <p className="text-sm text-gray-500 mb-2">Uploaded by</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-semibold">
              {resource.uploader.full_name?.[0]}
            </div>
            <div>
              <p className="font-medium">{resource.uploader.full_name}</p>
              <p className="text-sm text-gray-500">
                {resource.uploader.department?.split('(')[0]} · Semester {resource.uploader.semester}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
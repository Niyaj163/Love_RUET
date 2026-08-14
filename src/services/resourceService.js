import supabase from '../lib/supabase'
import { generateEmbedding } from '../lib/openai'

// ============================================
// GET ALL RESOURCES (with filters)
// ============================================
export async function getResources(filters = {}) {
  let query = supabase
    .from('resources')
    .select(`
      *,
      uploader:profiles!uploaded_by(id, full_name, avatar_url, department, semester)
    `)
    .eq('is_approved', true)
    .order('created_at', { ascending: false })

  if (filters.courseCode) {
    query = query.eq('course_code', filters.courseCode)
  }
  if (filters.department) {
    query = query.eq('department', filters.department)
  }
  if (filters.semester) {
    query = query.eq('semester', filters.semester)
  }
  if (filters.resourceType) {
    query = query.eq('resource_type', filters.resourceType)
  }
  if (filters.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
  }

  const { data, error } = await query
  if (error) throw error
  return data || []
}

// ============================================
// GET SINGLE RESOURCE
// ============================================
export async function getResource(id) {
  const { data, error } = await supabase
    .from('resources')
    .select(`
      *,
      uploader:profiles!uploaded_by(id, full_name, avatar_url, department, semester)
    `)
    .eq('id', id)
    .single()

  if (error) throw error

  // Increment view count
  await supabase.rpc('increment_resource_views', { resource_id: id }).catch(() => {
    // Ignore if RPC doesn't exist
  })

  return data
}

// ============================================
// UPLOAD RESOURCE (file + metadata)
// ============================================
export async function uploadResource({ file, metadata }) {
  // 1. Upload file to Supabase Storage
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
  const filePath = `${metadata.course_code}/${fileName}`

  const { error: uploadError } = await supabase.storage
    .from('resources')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (uploadError) throw uploadError

  // 2. Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('resources')
    .getPublicUrl(filePath)

  // 3. Insert metadata into database
  const { data, error } = await supabase
    .from('resources')
    .insert([{
      ...metadata,
      file_url: publicUrl,
      file_type: fileExt,
      file_size: file.size,
    }])
    .select()
    .single()

  if (error) throw error

  // 4. Generate embedding for semantic search (background)
  if (data && metadata.description) {
    generateAndStoreEmbedding(data.id, metadata.description, metadata.title).catch(err => {
      console.error('Embedding generation failed:', err)
    })
  }

  return data
}

// ============================================
// DELETE RESOURCE
// ============================================
export async function deleteResource(id) {
  // 1. Get file URL to delete from storage
  const { data: resource } = await supabase
    .from('resources')
    .select('file_url')
    .eq('id', id)
    .single()

  if (resource?.file_url) {
    // Extract file path from URL
    const url = new URL(resource.file_url)
    const filePath = url.pathname.split('/storage/v1/object/public/resources/')[1]

    if (filePath) {
      await supabase.storage
        .from('resources')
        .remove([filePath])
    }
  }

  // 2. Delete database record
  const { error } = await supabase
    .from('resources')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// ============================================
// GENERATE & STORE EMBEDDING (for RAG)
// ============================================
async function generateAndStoreEmbedding(resourceId, text, title = '') {
  const fullText = `${title}\n\n${text}`
  const embedding = await generateEmbedding(fullText)

  await supabase
    .from('resource_embeddings')
    .insert([{
      resource_id: resourceId,
      chunk_text: fullText,
      chunk_index: 0,
      embedding,
      metadata: { title },
    }])
}

// ============================================
// SEMANTIC SEARCH (using pgvector)
// ============================================
export async function semanticSearchResources(query, limit = 10) {
  // 1. Generate embedding for the query
  const { generateEmbedding, AI_CONFIG } = await import('../lib/openai')
  const queryEmbedding = await generateEmbedding(query)
  console.log(`Generated ${AI_CONFIG.embeddingDimension}-dim embedding for query: "${query}"`)

  // 2. Search using the database function
  const { data, error } = await supabase
    .rpc('search_resources_by_embedding', {
      query_embedding: queryEmbedding,
      match_threshold: 0.7,
      match_count: limit,
    })

  if (error) throw error

  // 3. Fetch full resource details
  if (data && data.length > 0) {
    const resourceIds = [...new Set(data.map(d => d.resource_id))]
    const { data: resources } = await supabase
      .from('resources')
      .select(`
        *,
        uploader:profiles!uploaded_by(id, full_name, avatar_url)
      `)
      .in('id', resourceIds)

    // Merge similarity scores with resource data
    return resources?.map(resource => ({
      ...resource,
      similarity: data.find(d => d.resource_id === resource.id)?.similarity || 0,
    })) || []
  }

  return []
}

// ============================================
// INCREMENT DOWNLOAD COUNT
// ============================================
export async function incrementDownloadCount(resourceId) {
  await supabase
    .from('resources')
    .update({ download_count: supabase.rpc('increment', { x: 1 }) })
    .eq('id', resourceId)
}

export default {
  getResources,
  getResource,
  uploadResource,
  deleteResource,
  semanticSearchResources,
  incrementDownloadCount,
}
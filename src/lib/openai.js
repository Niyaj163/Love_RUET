import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY
const chatModelName = import.meta.env.VITE_GEMINI_CHAT_MODEL || 'gemini-1.5-flash'
const embeddingModelName = import.meta.env.VITE_GEMINI_EMBEDDING_MODEL || 'embedding-001'

if (!apiKey) {
  console.warn('Missing Gemini API key. AI features will not work.')
}

export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null

export const AI_CONFIG = {
  chatModel: chatModelName,
  embeddingModel: embeddingModelName,
  embeddingDimension: 768, // Gemini embedding-001 dimension
}

// ============================================
// CHAT COMPLETION (for AI Study Buddy)
// ============================================
export async function chatCompletion(messages, options = {}) {
  if (!genAI) {
    throw new Error('Gemini not initialized. Check your API key.')
  }

  const {
    temperature = 0.7,
    maxTokens = 1000,
  } = options

  try {
    const model = genAI.getGenerativeModel({
      model: AI_CONFIG.chatModel,
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
      },
    })

    // Convert OpenAI-style messages to Gemini format
    // Gemini uses { role: 'user' | 'model', parts: [{ text }] }
    // System messages need to be handled separately
    const systemInstruction = messages.find(m => m.role === 'system')?.content
    const conversationMessages = messages.filter(m => m.role !== 'system')

    const chat = model.startChat({
      history: conversationMessages.slice(0, -1).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
    })

    const lastMessage = conversationMessages[conversationMessages.length - 1]
    const result = await chat.sendMessage(lastMessage.content)
    const response = await result.response

    // Return in OpenAI-compatible format so the rest of the app works unchanged
    return {
      choices: [{
        message: {
          role: 'assistant',
          content: response.text(),
        },
      }],
    }
  } catch (error) {
    console.error('Gemini chat error:', error)
    throw error
  }
}

// ============================================
// TEXT EMBEDDING (for semantic search & RAG)
// ============================================
export async function generateEmbedding(text) {
  if (!genAI) {
    throw new Error('Gemini not initialized. Check your API key.')
  }

  try {
    const model = genAI.getGenerativeModel({ model: AI_CONFIG.embeddingModel })
    const result = await model.embedContent(text)
    return result.embedding.values
  } catch (error) {
    console.error('Gemini embedding error:', error)
    throw error
  }
}

// ============================================
// TEXT SUMMARIZATION
// ============================================
export async function summarizeText(text, maxLength = 200) {
  if (!genAI) {
    throw new Error('Gemini not initialized. Check your API key.')
  }

  const messages = [
    {
      role: 'system',
      content: `You are a helpful assistant that summarizes academic content concisely. Keep summaries under ${maxLength} words.`,
    },
    {
      role: 'user',
      content: `Please summarize the following text:\n\n${text}`,
    },
  ]

  try {
    const completion = await chatCompletion(messages, {
      temperature: 0.5,
      maxTokens: maxLength * 2,
    })

    return completion.choices[0].message.content
  } catch (error) {
    console.error('Summarization error:', error)
    throw error
  }
}

// ============================================
// RAG: Answer with context
// ============================================
export async function answerWithContext(question, contextChunks) {
  if (!genAI) {
    throw new Error('Gemini not initialized. Check your API key.')
  }

  const contextText = contextChunks
    .map((chunk, i) => `[${i + 1}] ${chunk.text}`)
    .join('\n\n')

  const messages = [
    {
      role: 'system',
      content: `You are an AI study assistant for RUET students. Answer questions using ONLY the provided context from course materials. If the answer is not in the context, say so clearly. Always cite which source(s) you used by referencing the numbers in brackets.`,
    },
    {
      role: 'user',
      content: `Context:\n${contextText}\n\nQuestion: ${question}\n\nProvide a clear, well-structured answer with citations.`,
    },
  ]

  try {
    const completion = await chatCompletion(messages, {
      temperature: 0.3,
      maxTokens: 800,
    })

    return {
      answer: completion.choices[0].message.content,
      sources: contextChunks,
    }
  } catch (error) {
    console.error('RAG answer error:', error)
    throw error
  }
}

export default {
  genAI,
  chatCompletion,
  generateEmbedding,
  summarizeText,
  answerWithContext,
  AI_CONFIG,
}
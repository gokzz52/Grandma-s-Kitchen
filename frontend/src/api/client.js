import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60s — LLM calls can be slow
  headers: { 'Content-Type': 'application/json' },
})

// ── Interview ──────────────────────────────────────────────────────────────

export const startInterview = (userName, userEmail, initialMessage) =>
  client.post('/interview/start', {
    user_name:       userName,
    user_email:      userEmail || null,
    initial_message: initialMessage || null,
  }).then(r => r.data)

export const sendMessage = (interviewId, userMessage) =>
  client.post(`/interview/${interviewId}/message`, {
    user_message: userMessage,
  }).then(r => r.data)

export const reconstructRecipe = (interviewId) =>
  client.post(`/interview/${interviewId}/reconstruct`).then(r => r.data)

// ── Recipe ─────────────────────────────────────────────────────────────────

export const getRecipe = (recipeId) =>
  client.get(`/recipes/${recipeId}`).then(r => r.data)

export const editRecipe = (recipeId, finalRecipeJson) =>
  client.put(`/recipes/${recipeId}`, { final_recipe_json: finalRecipeJson }).then(r => r.data)

// ── Scent profile ──────────────────────────────────────────────────────────

export const getScentProfile = (scentId) =>
  client.get(`/scent-profiles/${scentId}`).then(r => r.data)

// ── Memories ───────────────────────────────────────────────────────────────

export const saveMemory = (payload) =>
  client.post('/memories', payload).then(r => r.data)

export const listMemories = (userId) =>
  client.get('/memories', { params: userId ? { user_id: userId } : {} }).then(r => r.data)

export const deleteMemory = (memoryId) =>
  client.delete(`/memories/${memoryId}`).then(r => r.data)

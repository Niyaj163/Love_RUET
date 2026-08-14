import supabase from '../lib/supabase'

// ============================================
// SIGN UP
// ============================================
export async function signUp({ email, password, fullName, studentId, department, semester }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        student_id: studentId,
        department,
        semester: parseInt(semester) || null,
        role: 'student',
      },
    },
  })

  if (error) throw error
  return data
}

// ============================================
// SIGN IN
// ============================================
export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error
  return data
}

// ============================================
// SIGN OUT
// ============================================
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// ============================================
// GET CURRENT USER
// ============================================
export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error) throw error
  return user
}

// ============================================
// GET USER PROFILE
// ============================================
export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

// ============================================
// UPDATE PROFILE
// ============================================
export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

// ============================================
// RESET PASSWORD
// ============================================
export async function resetPassword(email) {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })

  if (error) throw error
  return data
}

// ============================================
// LISTEN TO AUTH CHANGES
// ============================================
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session)
  })
}

export default {
  signUp,
  signIn,
  signOut,
  getCurrentUser,
  getUserProfile,
  updateProfile,
  resetPassword,
  onAuthStateChange,
}
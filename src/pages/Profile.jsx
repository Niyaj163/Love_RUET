import { useState } from 'react'
import { FiUser, FiMail, FiBook, FiCalendar } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { updateProfile } from '../services/authService'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    department: profile?.department || '',
    semester: profile?.semester || '',
    bio: profile?.bio || '',
  })
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await updateProfile(user.id, {
        ...formData,
        semester: formData.semester ? parseInt(formData.semester) : null,
      })
      await refreshProfile()
      toast.success('Profile updated!')
      setEditing(false)
    } catch (err) {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">My Profile</h1>

      <Card>
        <div className="flex items-start gap-4 mb-6">
          <div className="w-20 h-20 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-2xl font-bold">
            {profile?.full_name?.[0] || 'U'}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{profile?.full_name}</h2>
            <p className="text-gray-600">{user?.email}</p>
            <span className="inline-block mt-2 px-2 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded capitalize">
              {profile?.role || 'student'}
            </span>
          </div>
          {!editing ? (
            <Button onClick={() => setEditing(true)}>Edit Profile</Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} loading={saving}>
                Save
              </Button>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <InfoField
            icon={FiUser}
            label="Full Name"
            value={editing ? formData.full_name : profile?.full_name}
            editable={editing}
            onChange={v => setFormData(prev => ({ ...prev, full_name: v }))}
          />
          <InfoField
            icon={FiMail}
            label="Email"
            value={user?.email}
            readOnly
          />
          <InfoField
            icon={FiBook}
            label="Department"
            value={editing ? formData.department : profile?.department}
            editable={editing}
            onChange={v => setFormData(prev => ({ ...prev, department: v }))}
          />
          <InfoField
            icon={FiCalendar}
            label="Semester"
            value={editing ? formData.semester : profile?.semester}
            editable={editing}
            onChange={v => setFormData(prev => ({ ...prev, semester: v }))}
          />
        </div>

        {editing && (
          <div className="mt-4">
            <label className="block text-sm font-medium mb-1">Bio</label>
            <textarea
              value={formData.bio}
              onChange={e => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        )}

        {!editing && profile?.bio && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm font-medium mb-1">Bio</p>
            <p className="text-gray-700">{profile.bio}</p>
          </div>
        )}
      </Card>
    </div>
  )
}

function InfoField({ icon: Icon, label, value, editable, onChange, readOnly }) {
  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
        <Icon className="w-4 h-4" />
        {label}
      </label>
      {editable && !readOnly ? (
        <Input
          value={value || ''}
          onChange={e => onChange(e.target.value)}
        />
      ) : (
        <p className="text-gray-900 px-1 py-2">{value || 'Not set'}</p>
      )}
    </div>
  )
}
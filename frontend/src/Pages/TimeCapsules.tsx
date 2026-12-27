
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Clock3,
  Plus,
  LockKeyhole,
  Users,
  Sparkles,
  CalendarDays,
  X,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const API_URL = 'http://127.0.0.1:8000'

type Capsule = {
  id: string
  title: string
  description: string | null
  visibility: 'private' | 'shared'
  unlock_at: string
  created_at: string
  owner_id: string
}

export default function TimeCapsules() {
  const [capsules, setCapsules] = useState<Capsule[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [visibility, setVisibility] = useState<'private' | 'shared'>('private')
  const [unlockAt, setUnlockAt] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCapsules()
  }, [])

  async function fetchCapsules() {
    try {
      const { data } = await supabase.auth.getSession()

      if (!data.session) {
        window.location.href = '/auth'
        return
      }

      const response = await fetch(`${API_URL}/capsules`, {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Could not load your time capsules.')
      }

      const result = await response.json()
      setCapsules(result.capsules || [])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }
  async function createCapsule(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault()
  setError('')

  if (!title.trim()) {
    setError('Please enter a capsule title.')
    return
  }

  if (!unlockAt) {
    setError('Please select an unlock date and time.')
    return
  }

  const unlockDate = new Date(unlockAt)

  if (unlockDate <= new Date()) {
    setError('Please choose a future unlock date and time.')
    return
  }

  setCreating(true)

  try {
    const { data } = await supabase.auth.getSession()

    if (!data.session) {
      throw new Error('Please log in again.')
    }

    const response = await fetch(`${API_URL}/capsules`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${data.session.access_token}`,
      },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim() || null,
        visibility,
        unlock_at: unlockDate.toISOString(),
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.detail || 'Could not create capsule.')
    }

    setCapsules(prev => [result.capsule, ...prev])
    setTitle('')
    setDescription('')
    setVisibility('private')
    setUnlockAt('')
    setShowCreateModal(false)
  } catch (err) {
    setError(
      err instanceof Error ? err.message : 'Something went wrong.'
    )
  } finally {
    setCreating(false)
  }
}

  return (
    <div className="min-h-screen bg-[#10182a] text-[#f6f1e8]">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <Link
          to="/dashboard"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#c6a46a] hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs tracking-[0.35em] text-[#c6a46a]">
              MOMENTS · YOUR MEMORIES
            </p>

            <h1 className="text-4xl md:text-5xl">
              Time Capsules
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#a6afc0]">
              Capture today's feelings, dreams and memories.
              Let your future self discover them when the time is right.
            </p>
          </div>

          <button
  onClick={() => {
    setError('')
    setShowCreateModal(true)
  }}
  className="flex items-center justify-center gap-2 rounded-full bg-[#c6a46a] px-6 py-3 text-sm font-semibold text-[#10182a] transition hover:bg-[#dfc18b]"
>
            <Plus size={17} />
            Create Capsule
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              label: 'Total Capsules',
              value: capsules.length,
              icon: Clock3,
            },
            {
              label: 'Private Capsules',
              value: capsules.filter(c => c.visibility === 'private').length,
              icon: LockKeyhole,
            },
            {
              label: 'Shared Capsules',
              value: capsules.filter(c => c.visibility === 'shared').length,
              icon: Users,
            },
          ].map((stat, index) => {
            const Icon = stat.icon

            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-[#a6afc0]">
                    {stat.label}
                  </span>
                  <Icon size={19} className="text-[#c6a46a]" />
                </div>

                <p className="text-3xl font-semibold">{stat.value}</p>
              </motion.div>
            )
          })}
        </div>

        <div className="mb-6 flex items-center gap-2">
          <Sparkles size={17} className="text-[#c6a46a]" />
          <h2 className="text-2xl">Your Collection</h2>
        </div>

        {loading ? (
          <p className="py-16 text-center text-[#a6afc0]">
            Opening your memories...
          </p>
        ) : capsules.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-16 text-center">
            <Clock3
              size={42}
              className="mx-auto mb-5 text-[#c6a46a]"
            />
            <h3 className="mb-3 text-2xl">
              Your story starts here
            </h3>
            <p className="mx-auto max-w-md text-sm leading-7 text-[#a6afc0]">
              You haven't created a time capsule yet.
              Save a letter, a dream or a memory for your future self.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
  {capsules.map(capsule => (
    <Link
      to={`/capsules/${capsule.id}`}
      key={capsule.id}
      className="block rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-[#c6a46a]/40 hover:bg-white/[0.07] cursor-pointer"
    >
      <div className="mb-5 flex items-center justify-between">
        <span className="rounded-full bg-[#c6a46a]/10 px-3 py-1 text-xs text-[#c6a46a]">
          {capsule.visibility === 'private' ? 'Private' : 'Shared'}
        </span>

        {capsule.visibility === 'private' ? (
          <LockKeyhole size={18} className="text-[#c6a46a]" />
        ) : (
          <Users size={18} className="text-[#c6a46a]" />
        )}
      </div>

      <h3 className="mb-2 text-xl">{capsule.title}</h3>

      <p className="mb-5 text-sm leading-6 text-[#a6afc0]">
        {capsule.description || 'A little piece of your story.'}
      </p>

      <div className="flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#a6afc0]">
        <CalendarDays size={15} />
        Unlocks {new Date(capsule.unlock_at).toLocaleDateString()}
      </div>
    </Link>
  ))}
</div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-xl rounded-3xl border border-white/10 bg-[#172238] p-7 shadow-2xl"
          >
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute right-6 top-6 text-[#a6afc0] transition hover:text-white"
            >
              <X size={20} />
            </button>

            <p className="mb-3 text-xs tracking-[0.3em] text-[#c6a46a]">
              PRESERVE A MOMENT
            </p>

            <h2 className="mb-2 text-3xl">Create a Time Capsule</h2>

            <p className="mb-7 text-sm text-[#a6afc0]">
              Write something today. Let the future discover it.
            </p>

            <form onSubmit={createCapsule} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm text-[#d9dce5]">
                  Capsule Title
                </label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="A letter to my future self..."
                  maxLength={100}
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition focus:border-[#c6a46a]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#d9dce5]">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="What makes this moment special?"
                  maxLength={1000}
                  rows={3}
                  className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition focus:border-[#c6a46a]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#d9dce5]">
                  Capsule Type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibility('private')}
                    className={`rounded-xl border p-4 text-left transition ${
                      visibility === 'private'
                        ? 'border-[#c6a46a] bg-[#c6a46a]/10'
                        : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <LockKeyhole size={19} className="mb-2 text-[#c6a46a]" />
                    <p className="text-sm font-medium">Private</p>
                    <p className="mt-1 text-xs text-[#a6afc0]">
                      Just for you
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVisibility('shared')}
                    className={`rounded-xl border p-4 text-left transition ${
                      visibility === 'shared'
                        ? 'border-[#c6a46a] bg-[#c6a46a]/10'
                        : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <Users size={19} className="mb-2 text-[#c6a46a]" />
                    <p className="text-sm font-medium">Shared</p>
                    <p className="mt-1 text-xs text-[#a6afc0]">
                      Create memories together
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#d9dce5]">
                  Unlock Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={unlockAt}
                  onChange={e => setUnlockAt(e.target.value)}
                  min={(() => {
                    const now = new Date()
                    const local = new Date(
                      now.getTime() - now.getTimezoneOffset() * 60000
                    )
                    return local.toISOString().slice(0, 16)
                  })()}
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition focus:border-[#c6a46a]"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={creating}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c6a46a] px-5 py-3 font-semibold text-[#10182a] transition hover:bg-[#dfc18b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating ? 'Creating Capsule...' : 'Create My Capsule'}
                {!creating && <Sparkles size={17} />}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
    

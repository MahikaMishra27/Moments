import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Users,
  Plus,
  Heart,
  Camera,
  Sparkles,
  CalendarDays,
  X,
  Loader2,
  Mail,
  Check,
  XCircle,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const API_URL = 'http://127.0.0.1:8000'

interface MemorySpace {
  id: string
  title: string
  description: string | null
  created_at: string
}

interface Invitation {
  id: string
  space_id: string
  invitee_email: string
  invited_by: string
  created_at: string
  status: string
}

export default function SharedMemories() {
  const [spaces, setSpaces] = useState<MemorySpace[]>([])
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingInvitations, setLoadingInvitations] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [inviteError, setInviteError] = useState('')
  const [inviteSuccess, setInviteSuccess] = useState('')

  const getToken = async () => {
    const { data } = await supabase.auth.getSession()
    return data.session?.access_token
  }

  const fetchSpaces = async () => {
    try {
      const token = await getToken()
      if (!token) return

      const response = await fetch(`${API_URL}/memory-spaces`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) throw new Error('Could not load memory spaces.')

      const data = await response.json()
      setSpaces(data.spaces || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const fetchInvitations = async () => {
    try {
      const token = await getToken()
      if (!token) return

      const response = await fetch(`${API_URL}/memory-invitations`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error('Could not load invitations.')
      }

      const data = await response.json()
      setInvitations(data.invitations || [])
    } catch (err) {
      setInviteError(
        err instanceof Error ? err.message : 'Could not load invitations.'
      )
    } finally {
      setLoadingInvitations(false)
    }
  }

  useEffect(() => {
    fetchSpaces()
    fetchInvitations()
  }, [])

  const handleInvitation = async (
    invitationId: string,
    action: 'accept' | 'decline'
  ) => {
    setProcessingId(invitationId)
    setInviteError('')
    setInviteSuccess('')

    try {
      const token = await getToken()
      if (!token) throw new Error('Please log in again.')

      const response = await fetch(
        `${API_URL}/memory-invitations/${invitationId}/${action}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Could not process invitation.')
      }

      setInvitations(previous =>
        previous.filter(invitation => invitation.id !== invitationId)
      )

      if (action === 'accept') {
        setInviteSuccess('You joined the shared memory space! ❤️')
        await fetchSpaces()
      } else {
        setInviteSuccess('Invitation declined.')
      }
    } catch (err) {
      setInviteError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setProcessingId(null)
    }
  }

  const createSpace = async () => {
    if (!title.trim()) {
      setError('Please enter a name for your memory space.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const token = await getToken()
      if (!token) throw new Error('Please log in again.')

      const response = await fetch(`${API_URL}/memory-spaces`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Could not create memory space.')
      }

      setSpaces(previous => [data.space, ...previous])
      setTitle('')
      setDescription('')
      setShowModal(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#10182a] text-[#f6f1e8]">
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">

        <Link
          to="/dashboard"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#a6afc0] transition hover:text-[#c6a46a]"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="mb-4 flex items-center gap-2 text-xs tracking-[0.3em] text-[#c6a46a]">
              <Sparkles size={15} />
              MOMENTS TOGETHER
            </div>

            <h1 className="mb-4 text-4xl md:text-5xl">
              Shared Memories
            </h1>

            <p className="max-w-xl text-sm leading-7 text-[#a6afc0]">
              Every friendship has a thousand little stories.
              Give yours a place to live forever.
            </p>
          </div>

          <button
            onClick={() => {
              setError('')
              setShowModal(true)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c6a46a] px-6 py-3 text-sm font-semibold text-[#10182a] transition hover:bg-[#d8bb86]"
          >
            <Plus size={18} />
            Create memory space
          </button>
        </div>

        {/* Pending invitations */}
        {!loadingInvitations && invitations.length > 0 && (
          <div className="mb-10">
            <div className="mb-5 flex items-center gap-3">
              <Mail size={20} className="text-[#c6a46a]" />
              <h2 className="text-2xl">Your invitations</h2>
              <span className="rounded-full bg-[#c6a46a]/15 px-3 py-1 text-xs text-[#c6a46a]">
                {invitations.length} pending
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {invitations.map(invitation => (
                <motion.div
                  key={invitation.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-[#c6a46a]/20 bg-[#c6a46a]/[0.05] p-6"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#c6a46a]/15">
                      <Heart size={21} className="text-[#c6a46a]" />
                    </div>

                    <div>
                      <h3 className="text-lg">You're invited!</h3>
                      <p className="text-xs text-[#a6afc0]">
                        A shared memory space awaits you.
                      </p>
                    </div>
                  </div>

                  <p className="mb-5 text-xs text-[#778197]">
                    Invitation received{' '}
                    {new Date(invitation.created_at).toLocaleDateString()}
                  </p>

                  <div className="flex gap-3">
                    <button
                      onClick={() =>
                        handleInvitation(invitation.id, 'accept')
                      }
                      disabled={processingId === invitation.id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#c6a46a] py-3 text-sm font-semibold text-[#10182a] transition hover:bg-[#d8bb86] disabled:opacity-50"
                    >
                      {processingId === invitation.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Check size={16} />
                      )}
                      Accept
                    </button>

                    <button
                      onClick={() =>
                        handleInvitation(invitation.id, 'decline')
                      }
                      disabled={processingId === invitation.id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm text-[#a6afc0] transition hover:bg-white/5 disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Decline
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {loadingInvitations && (
          <div className="mb-8 flex items-center gap-2 text-sm text-[#a6afc0]">
            <Loader2 size={16} className="animate-spin" />
            Checking invitations...
          </div>
        )}

        {inviteError && (
          <p className="mb-5 text-sm text-red-300">{inviteError}</p>
        )}

        {inviteSuccess && (
          <p className="mb-5 text-sm text-emerald-300">{inviteSuccess}</p>
        )}

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Memory spaces', value: spaces.length, icon: Users },
            { label: 'Made together', value: '∞', icon: Heart },
            { label: 'Moments saved', value: '∞', icon: Camera },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-[#a6afc0]">{stat.label}</span>
                <stat.icon size={18} className="text-[#c6a46a]" />
              </div>
              <p className="text-3xl font-semibold">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="animate-spin text-[#c6a46a]" size={28} />
          </div>
        ) : spaces.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-20 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#c6a46a]/10">
              <Heart size={28} className="text-[#c6a46a]" />
            </div>
            <h2 className="mb-3 text-2xl">Your stories start here.</h2>
            <p className="mx-auto mb-7 max-w-md text-sm leading-7 text-[#a6afc0]">
              Create your first shared space and start collecting
              the little moments that mean everything.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="rounded-xl bg-[#c6a46a] px-6 py-3 text-sm font-semibold text-[#10182a]"
            >
              Create your first space
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {spaces.map((space, index) => (
              <motion.div
                key={space.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
              >
                <Link
                  to={`/memory-spaces/${space.id}`}
                  className="group block rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-[#c6a46a]/40 hover:bg-white/[0.07]"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#c6a46a]/10">
                      <Heart size={22} className="text-[#c6a46a]" />
                    </div>
                    <Users size={18} className="text-[#a6afc0]" />
                  </div>

                  <h3 className="mb-2 text-xl transition group-hover:text-[#c6a46a]">
                    {space.title}
                  </h3>

                  <p className="mb-6 min-h-12 text-sm leading-6 text-[#a6afc0]">
                    {space.description || 'A little space for your favourite moments.'}
                  </p>

                  <div className="flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#a6afc0]">
                    <CalendarDays size={14} />
                    Created {new Date(space.created_at).toLocaleDateString()}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#172238] p-7 shadow-2xl"
          >
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p className="mb-2 text-xs tracking-[0.25em] text-[#c6a46a]">
                  A SPACE OF YOUR OWN
                </p>
                <h2 className="text-2xl">Create a memory space</h2>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-[#a6afc0] hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-sm text-[#d9d2c5]">
                Space name
              </label>
              <input
                value={title}
                onChange={event => setTitle(event.target.value)}
                placeholder="e.g. Our Little World"
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#778197] focus:border-[#c6a46a]/60"
              />
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-sm text-[#d9d2c5]">
                Description
              </label>
              <textarea
                value={description}
                onChange={event => setDescription(event.target.value)}
                rows={3}
                placeholder="What makes this space special?"
                className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#778197] focus:border-[#c6a46a]/60"
              />
            </div>

            {error && (
              <p className="mb-4 text-sm text-red-300">{error}</p>
            )}

            <button
              onClick={createSpace}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c6a46a] py-3.5 text-sm font-semibold text-[#10182a] transition hover:bg-[#d8bb86] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}
              {saving ? 'Creating...' : 'Create memory space'}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  )
}
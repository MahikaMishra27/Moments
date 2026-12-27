
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Heart,
  Plus,
  Send,
  Sparkles,
  Clock,
  X,
  Loader2,
  MessageCircle,
  UserPlus,
  Mail,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const API_URL = 'http://127.0.0.1:8000'

interface Memory {
  id: string
  memory_type: string
  title: string | null
  caption: string | null
  content: string | null
  created_by: string
  created_at: string
}
interface SpaceMember {
  user_id: string
  name: string
  email: string
  role: string
  joined_at: string
}

export default function MemorySpaceDetails() {
  const { id } = useParams()
  const [memories, setMemories] = useState<Memory[]>([])
  const [members, setMembers] = useState<SpaceMember[]>([])
  const [membersLoading, setMembersLoading] = useState(true)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [caption, setCaption] = useState('')
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviting, setInviting] = useState(false)
  const [inviteMessage, setInviteMessage] = useState('')
  const [reactions, setReactions] = useState<Record<string, string>>({})
  const [reactionCounts, setReactionCounts] = useState<
  Record<string, Record<string, number>>
>({})

  const getToken = async () => {
    const { data } = await supabase.auth.getSession()
    return data.session?.access_token
  }

  const fetchMemories = async () => {
    try {
      const token = await getToken()
      if (!token) return

      const response = await fetch(
        `${API_URL}/memory-spaces/${id}/memories`,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Could not load memories.')
      }

      const loadedMemories = data.memories || data || []
setMemories(loadedMemories)
if (token) {
  const countResults = await Promise.all(
    loadedMemories.map(async (memory: Memory) => {
      const response = await fetch(
        `${API_URL}/memories/${memory.id}/reactions`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      if (!response.ok) return [memory.id, {}] as const

      const result = await response.json()
      return [memory.id, result.counts || {}] as const
    })
  )

  setReactionCounts(Object.fromEntries(countResults))
}
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }
  const fetchMembers = async () => {
  try {
    const token = await getToken()
    if (!token) return

    const response = await fetch(
      `${API_URL}/memory-spaces/${id}/members`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Could not load members.')
    }

    setMembers(data.members || [])
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Could not load members.')
  } finally {
    setMembersLoading(false)
  }
}

  useEffect(() => {
  fetchMemories()
  fetchMembers()
}, [id])

  const addMemory = async () => {
    if (!content.trim()) {
      setError('Please write something to remember.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const token = await getToken()
      if (!token) throw new Error('Please log in again.')

      const response = await fetch(
        `${API_URL}/memory-spaces/${id}/memories`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            memory_type: 'text',
            title: title.trim() || 'A little memory',
            caption: caption.trim() || null,
            content: content.trim(),
          }),
        }
      )

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Could not save memory.')
      }

      await fetchMemories()
      setTitle('')
      setCaption('')
      setContent('')
      setShowModal(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  const addReaction = async (memoryId: string, reaction: string) => {
    try {
      const token = await getToken()
      if (!token) throw new Error('Please log in again.')

      const response = await fetch(
        `${API_URL}/memories/${memoryId}/reactions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reaction }),
        }
      )

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Could not save reaction.')
      }

      setReactions(previous => ({
        ...previous,
        [memoryId]: reaction,
      }))
      const countResponse = await fetch(
  `${API_URL}/memories/${memoryId}/reactions`,
  {
    headers: { Authorization: `Bearer ${token}` },
  }
)

if (countResponse.ok) {
  const result = await countResponse.json()

  setReactionCounts(previous => ({
    ...previous,
    [memoryId]: result.counts || {},
  }))
}
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save reaction.')
    }
  }
  const sendInvite = async () => {
  if (!inviteEmail.trim()) {
    setInviteMessage('Please enter an email address.')
    return
  }

  setInviting(true)
  setInviteMessage('')

  try {
    const token = await getToken()
    if (!token) throw new Error('Please log in again.')

    const response = await fetch(
      `${API_URL}/memory-spaces/${id}/invite`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          invitee_email: inviteEmail.trim(),
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Could not send invitation.')
    }

    setInviteMessage('Invitation created successfully! ❤️')
    setInviteEmail('')
  } catch (err) {
    setInviteMessage(
      err instanceof Error ? err.message : 'Something went wrong.'
    )
  } finally {
    setInviting(false)
  }
}

  return (
    <div className="min-h-screen bg-[#10182a] text-[#f6f1e8]">
      <div className="mx-auto max-w-5xl px-6 py-10 lg:px-10">

        <Link
          to="/shared-memories"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#a6afc0] transition hover:text-[#c6a46a]"
        >
          <ArrowLeft size={16} />
          All memory spaces
        </Link>

        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 flex items-center gap-2 text-xs tracking-[0.3em] text-[#c6a46a]">
              <Sparkles size={15} />
              OUR SHARED STORY
            </div>

            <h1 className="mb-4 text-4xl md:text-5xl">
              Little Moments, Forever.
            </h1>

            <p className="max-w-xl text-sm leading-7 text-[#a6afc0]">
              A timeline of the people, places and moments
              that make your story special.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
  <button
    onClick={() => {
      setInviteMessage('')
      setInviteEmail('')
      setShowInviteModal(true)
    }}
    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#c6a46a]/40 bg-[#c6a46a]/10 px-5 py-3 text-sm font-semibold text-[#c6a46a] transition hover:bg-[#c6a46a]/20"
  >
    <UserPlus size={18} />
    Invite people
  </button>

  <button
    onClick={() => {
      setError('')
      setShowModal(true)
    }}
    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c6a46a] px-6 py-3 text-sm font-semibold text-[#10182a] transition hover:bg-[#d8bb86]"
  >
    <Plus size={18} />
    Add a memory
  </button>
</div>
        </div>
                {/* Members panel */}
        <div className="mb-10 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs tracking-[0.2em] text-[#c6a46a]">
                <UserPlus size={15} />
                YOUR LITTLE CIRCLE
              </div>
              <h2 className="text-2xl">Space members</h2>
            </div>

            <span className="rounded-full border border-[#c6a46a]/30 bg-[#c6a46a]/10 px-4 py-2 text-sm text-[#c6a46a]">
              {members.length} {members.length === 1 ? 'member' : 'members'}
            </span>
          </div>

          {membersLoading ? (
            <div className="flex items-center gap-2 py-5 text-sm text-[#a6afc0]">
              <Loader2 size={18} className="animate-spin text-[#c6a46a]" />
              Loading members...
            </div>
          ) : members.length === 0 ? (
            <p className="py-4 text-sm text-[#a6afc0]">
              No members found.
            </p>
          ) : (
            <div className="space-y-3">
              {members.map(member => (
                <div
                  key={member.user_id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#c6a46a]/15 text-lg font-semibold text-[#c6a46a]">
                      {member.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-[#f6f1e8]">
                        {member.name}
                      </h3>
                      <p className="text-xs text-[#a6afc0]">
                        {member.email}
                      </p>
                      <p className="mt-1 text-xs text-[#778197]">
                        Joined {new Date(member.joined_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <span className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    member.role === 'owner'
                      ? 'bg-[#c6a46a]/15 text-[#c6a46a]'
                      : 'bg-white/10 text-[#c4c9d4]'
                  }`}>
                    {member.role === 'owner' ? '✦ Owner' : 'Member'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        {error && (
          <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 size={28} className="animate-spin text-[#c6a46a]" />
          </div>
        ) : memories.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-20 text-center">
            <Heart size={32} className="mx-auto mb-5 text-[#c6a46a]" />
            <h2 className="mb-3 text-2xl">Every story starts somewhere.</h2>
            <p className="mb-7 text-sm text-[#a6afc0]">
              Save your first little moment together.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="rounded-xl bg-[#c6a46a] px-6 py-3 text-sm font-semibold text-[#10182a]"
            >
              Add your first memory
            </button>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute bottom-0 left-5 top-0 w-px bg-gradient-to-b from-[#c6a46a]/60 via-white/10 to-transparent md:left-7" />

            <div className="space-y-8">
              {memories.map((memory, index) => (
                <motion.div
                  key={memory.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="relative pl-14 md:pl-20"
                >
                  <div className="absolute left-[13px] top-6 z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#c6a46a] bg-[#10182a] md:left-[21px]">
                    <div className="h-1.5 w-1.5 rounded-full bg-[#c6a46a]" />
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-[#c6a46a]/30">
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-xs text-[#c6a46a]">
                        <Clock size={14} />
                        {new Date(memory.created_at).toLocaleDateString(
                          undefined,
                          { day: 'numeric', month: 'long', year: 'numeric' }
                        )}
                      </span>

                      <span className="rounded-full bg-[#c6a46a]/10 px-3 py-1 text-xs text-[#c6a46a]">
                        {memory.memory_type === 'text' ? 'Written memory' : memory.memory_type}
                      </span>
                    </div>

                    <h3 className="mb-3 text-xl">
                      {memory.title || 'A little memory'}
                    </h3>

                    {memory.caption && (
                      <p className="mb-3 text-sm italic text-[#c6a46a]">
                        {memory.caption}
                      </p>
                    )}

                    <p className="whitespace-pre-wrap text-sm leading-8 text-[#d5d7df]">
                      {memory.content}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <div className="flex items-center gap-2 text-xs text-[#a6afc0]">
                        <MessageCircle size={15} />
                        A moment worth keeping
                      </div>

                      <div className="flex items-center gap-2">
                        {['❤️', '🥹', '😂', '🎉', '😍'].map(reaction => (
  <button
    key={reaction}
    onClick={() => addReaction(memory.id, reaction)}
    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-white/10 ${
      reactions[memory.id] === reaction
        ? 'bg-[#c6a46a]/20'
        : ''
    }`}
  >
    <span className="text-lg">{reaction}</span>
    <span className="text-xs text-[#a6afc0]">
      {reactionCounts[memory.id]?.[reaction] || 0}
    </span>
  </button>
))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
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
                  PRESERVE THIS MOMENT
                </p>
                <h2 className="text-2xl">Add a memory</h2>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-[#a6afc0] hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-sm text-[#d9d2c5]">
                Memory title
              </label>
              <input
                value={title}
                onChange={event => setTitle(event.target.value)}
                placeholder="A day to remember..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none placeholder:text-[#778197] focus:border-[#c6a46a]/60"
              />
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-sm text-[#d9d2c5]">
                Short caption
              </label>
              <input
                value={caption}
                onChange={event => setCaption(event.target.value)}
                placeholder="A little detail about this moment..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none placeholder:text-[#778197] focus:border-[#c6a46a]/60"
              />
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-sm text-[#d9d2c5]">
                Your memory
              </label>
              <textarea
                value={content}
                onChange={event => setContent(event.target.value)}
                rows={5}
                placeholder="Write down everything you want to remember..."
                className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm leading-7 text-white outline-none placeholder:text-[#778197] focus:border-[#c6a46a]/60"
              />
            </div>

            {error && (
              <p className="mb-4 text-sm text-red-300">{error}</p>
            )}

            <button
              onClick={addMemory}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c6a46a] py-3.5 text-sm font-semibold text-[#10182a] transition hover:bg-[#d8bb86] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
              {saving ? 'Saving...' : 'Save this memory'}
            </button>
          </motion.div>
        </div>
      )}

      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#172238] p-7 shadow-2xl"
          >
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p className="mb-2 text-xs tracking-[0.25em] text-[#c6a46a]">
                  MAKE IT A SHARED STORY
                </p>
                <h2 className="text-2xl">Invite someone</h2>
              </div>

              <button
                onClick={() => setShowInviteModal(false)}
                className="rounded-lg p-2 text-[#a6afc0] transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mb-6 text-sm leading-7 text-[#a6afc0]">
              Invite someone special to contribute their own memories
              to this little space.
            </p>

            <label className="mb-2 block text-sm text-[#d9d2c5]">
              Their email address
            </label>

            <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-4">
              <Mail size={18} className="text-[#c6a46a]" />
              <input
                type="email"
                value={inviteEmail}
                onChange={event => setInviteEmail(event.target.value)}
                placeholder="friend@example.com"
                className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-[#778197]"
              />
            </div>

            {inviteMessage && (
              <p className={`mb-5 text-sm ${
                inviteMessage.includes('successfully')
                  ? 'text-emerald-300'
                  : 'text-red-300'
              }`}>
                {inviteMessage}
              </p>
            )}

            <button
              onClick={sendInvite}
              disabled={inviting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c6a46a] py-3.5 text-sm font-semibold text-[#10182a] transition hover:bg-[#d8bb86] disabled:opacity-60"
            >
              {inviting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
              {inviting ? 'Sending invitation...' : 'Send invitation'}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  )
}

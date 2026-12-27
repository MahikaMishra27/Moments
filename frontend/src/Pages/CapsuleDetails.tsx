import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Clock3,
  LockKeyhole,
  Users,
  CalendarDays,
  Sparkles,
  Plus,
  X,
  Send,
  Mail,
  FileText,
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
type CapsuleItem = {
  id: string
  capsule_id: string
  created_by: string
  item_type: 'letter' | 'photo' | 'video' | 'voice_note' | 'goal' | 'prediction'
  title: string | null
  content: string | null
  created_at: string
}
export default function CapsuleDetails() {
  const { id } = useParams<{ id: string }>()

  const [capsule, setCapsule] = useState<Capsule | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [timeLeft, setTimeLeft] = useState({
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
})
  const [contentsLoaded, setContentsLoaded] = useState(false)
  const [showLetterEditor, setShowLetterEditor] = useState(false)
  const [letterTitle, setLetterTitle] = useState('')
  const [letterContent, setLetterContent] = useState('')
  const [savingLetter, setSavingLetter] = useState(false)
  const [letterError, setLetterError] = useState('')
  const [items, setItems] = useState<CapsuleItem[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const [selectedLetter, setSelectedLetter] = useState<CapsuleItem | null>(null)

  useEffect(() => {
    async function fetchCapsule() {
      try {
        const { data } = await supabase.auth.getSession()

        if (!data.session) {
          throw new Error('Please log in again.')
        }

        const response = await fetch(`${API_URL}/capsules`, {
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
          },
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.detail || 'Could not load capsule.')
        }

        const selectedCapsule = (result.capsules || []).find(
          (item: Capsule) => item.id === id
        )

        if (!selectedCapsule) {
          throw new Error('Time capsule not found or you do not have access.')
        }

        setCapsule(selectedCapsule)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchCapsule()
  }, [id])
    useEffect(() => {
    if (!capsule) return

    function updateCountdown() {
      const difference =
        new Date(capsule!.unlock_at).getTime() - Date.now()

      const remaining = Math.max(0, difference)

      setTimeLeft({
        days: Math.floor(remaining / (1000 * 60 * 60 * 24)),
        hours: Math.floor((remaining / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((remaining / (1000 * 60)) % 60),
        seconds: Math.floor((remaining / 1000) % 60),
      })
    }

    updateCountdown()

    const timer = window.setInterval(updateCountdown, 1000)

    return () => window.clearInterval(timer)
  }, [capsule])
  useEffect(() => {
  if (!capsule || contentsLoaded) return

  const unlockTime = new Date(capsule.unlock_at).getTime()

  if (Date.now() >= unlockTime) {
    fetchCapsuleItems()
  }
}, [capsule, timeLeft, contentsLoaded])
    async function fetchCapsuleItems() {
    if (!id || !capsule) return

    setItemsLoading(true)

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError || !data.session) {
        throw new Error('Please log in again.')
      }

      const response = await fetch(
        `${API_URL}/capsules/${id}/contents`,
        {
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
          },
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Could not load memories.')
      }

      setItems(result.items || [])
      setContentsLoaded(true)
    } catch (err) {
      setLetterError(
        err instanceof Error ? err.message : 'Could not load memories.'
      )
    } finally {
      setItemsLoading(false)
    }
  }
    
    async function saveLetter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
      

    if (!letterTitle.trim() || !letterContent.trim()) {
      setLetterError('Please enter both a title and your letter.')
      return
    }

    setSavingLetter(true)
    setLetterError('')

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError || !data.session) {
        throw new Error('Please log in again.')
      }

      const response = await fetch(
        `${API_URL}/capsules/${id}/items`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${data.session.access_token}`,
          },
          body: JSON.stringify({
            item_type: 'letter',
            title: letterTitle.trim(),
            content: letterContent.trim(),
          }),
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Could not save your letter.')
      }

            setLetterTitle('')
      setLetterContent('')
      setShowLetterEditor(false)

      if (
        capsule &&
        new Date(capsule.unlock_at).getTime() <= Date.now()
      ) {
        await fetchCapsuleItems()
      }
    } catch (err) {
      setLetterError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setSavingLetter(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#10182a] flex items-center justify-center text-[#c6a46a]">
        Opening your time capsule...
      </div>
    )
  }

  if (error || !capsule) {
    return (
      <div className="min-h-screen bg-[#10182a] text-white p-10">
        <p className="text-red-300">{error || 'Capsule not found.'}</p>
        <Link to="/time-capsules" className="mt-5 inline-block text-[#c6a46a]">
          Back to Time Capsules
        </Link>
      </div>
    )
  }

  const isLocked = new Date(capsule.unlock_at) > new Date()

  return (
    <div className="min-h-screen bg-[#10182a] text-[#f6f1e8]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Link
          to="/time-capsules"
          className="mb-12 inline-flex items-center gap-2 text-sm text-[#c6a46a] hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Time Capsules
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 md:p-12"
        >
          <div className="mb-8 flex items-center justify-between">
            <span className="rounded-full bg-[#c6a46a]/10 px-4 py-2 text-xs text-[#c6a46a]">
              {capsule.visibility === 'private' ? 'PRIVATE CAPSULE' : 'SHARED CAPSULE'}
            </span>

            {capsule.visibility === 'private' ? (
              <LockKeyhole className="text-[#c6a46a]" size={24} />
            ) : (
              <Users className="text-[#c6a46a]" size={24} />
            )}
          </div>

          <p className="mb-4 text-xs tracking-[0.3em] text-[#c6a46a]">
            MOMENTS · PRESERVED IN TIME
          </p>

          <h1 className="mb-5 text-4xl md:text-5xl">
            {capsule.title}
          </h1>

          <p className="max-w-2xl text-sm leading-8 text-[#a6afc0]">
            {capsule.description || 'A little piece of your story, saved for the future.'}
          </p>

          <div className="my-10 h-px bg-white/10" />

          <div className="grid gap-6 sm:grid-cols-2">

            <div className="rounded-2xl bg-white/[0.04] p-6">
              <CalendarDays className="mb-4 text-[#c6a46a]" size={22} />
              <p className="mb-2 text-xs text-[#a6afc0]">CREATED ON</p>
              <p className="text-lg">
                {new Date(capsule.created_at).toLocaleDateString()}
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.04] p-6">
              <Clock3 className="mb-4 text-[#c6a46a]" size={22} />
              <p className="mb-2 text-xs text-[#a6afc0]">UNLOCK DATE</p>
              <p className="text-lg">
                {new Date(capsule.unlock_at).toLocaleString()}
              </p>
            </div>

          </div>
          <div className="mb-8 flex justify-end">
  <button
    onClick={() => {
      setLetterError('')
      setShowLetterEditor(true)
    }}
    className="inline-flex items-center gap-2 rounded-xl bg-[#c6a46a] px-5 py-3 text-sm font-medium text-[#10182a] transition hover:bg-[#d8b77d]"
  >
    <Plus size={17} />
    Add a Memory
  </button>
</div>

          <div className="mt-10 rounded-2xl border border-[#c6a46a]/20 bg-[#c6a46a]/[0.06] p-7 text-center">

            {isLocked ? (
              <>
                <LockKeyhole
                  size={36}
                  className="mx-auto mb-5 text-[#c6a46a]"
                />
                <div className="mb-6">
  <p className="mb-4 text-xs tracking-[0.25em] text-[#c6a46a]">
    YOUR MEMORIES WILL UNLOCK IN
  </p>

  <div className="mx-auto grid max-w-md grid-cols-4 gap-3">
    {[
      { value: timeLeft.days, label: 'DAYS' },
      { value: timeLeft.hours, label: 'HOURS' },
      { value: timeLeft.minutes, label: 'MINS' },
      { value: timeLeft.seconds, label: 'SECS' },
    ].map((unit) => (
      <div
        key={unit.label}
        className="rounded-xl border border-white/10 bg-white/[0.04] p-3"
      >
        <p className="text-2xl font-semibold tabular-nums text-[#c6a46a] md:text-3xl">
          {String(unit.value).padStart(2, '0')}
        </p>

        <p className="mt-2 text-[10px] tracking-widest text-[#a6afc0]">
          {unit.label}
        </p>
      </div>
    ))}
  </div>
</div>

                <h2 className="mb-3 text-2xl">
                  Your memories are waiting.
                </h2>

                <p className="text-sm leading-7 text-[#a6afc0]">
                  This capsule is locked until its special day.
                  Come back when the time is right.
                </p>
              </>
            ) : (
  <motion.div
    initial={{ opacity: 0, scale: 0.85, y: 25 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    transition={{ duration: 0.9, ease: 'easeOut' }}
  >
    <motion.div
      initial={{ rotate: -20, scale: 0.5 }}
      animate={{ rotate: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.3 }}
    >
      <Sparkles
        size={42}
        className="mx-auto mb-5 text-[#c6a46a]"
      />
    </motion.div>

    <h2 className="mb-3 text-3xl">
      Your memories are finally here!
    </h2>

    <p className="text-sm leading-7 text-[#a6afc0]">
      Time has passed, but these moments have waited for you.
      Every letter, every dream, every little piece of your story
      is ready to be rediscovered.
    </p>

    <p className="mt-5 text-xs tracking-[0.2em] text-[#c6a46a]">
      ✨ THE WAIT WAS WORTH IT ✨
    </p>
  </motion.div>
                )}

          </div>
        </motion.div>
        {!isLocked && (
  <div className="mt-10">
    <div className="mb-6 flex items-center gap-3">
      <div className="rounded-xl bg-[#c6a46a]/10 p-3">
        <FileText className="text-[#c6a46a]" size={22} />
      </div>

      <div>
        <h2 className="text-2xl">Your Preserved Memories</h2>
        <p className="mt-1 text-xs text-[#a6afc0]">
          Everything you saved for this moment.
        </p>
      </div>
    </div>

    {itemsLoading ? (
      <p className="text-sm text-[#a6afc0]">Opening your memories...</p>
    ) : items.length === 0 ? (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <Mail className="mx-auto mb-3 text-[#c6a46a]" size={30} />
        <p className="text-[#a6afc0]">
          No memories have been added yet.
        </p>
      </div>
    ) : (
      <div className="grid gap-4">
        {items.map(item => (
          <motion.button
  type="button"
  key={item.id}
  onClick={() => setSelectedLetter(item)}
  whileHover={{ y: -4, scale: 1.01 }}
  whileTap={{ scale: 0.98 }}
  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-left transition hover:border-[#c6a46a]/40 hover:bg-white/[0.07]"
>
            <div className="mb-4 flex items-center gap-2 text-[#c6a46a]">
              <Mail size={17} />
              <span className="text-xs uppercase tracking-widest">
                {item.item_type}
              </span>
            </div>

            <h3 className="mb-3 text-xl">
              {item.title || 'Untitled Memory'}
            </h3>

            <p className="whitespace-pre-wrap font-['Caveat'] text-2xl leading-[2.2]">
              {item.content}
            </p>

            <p className="mt-5 text-xs text-[#7f8ba1]">
              Saved on {new Date(item.created_at).toLocaleDateString()}
            </p>
          </motion.button>
        ))}
      </div>
    )}
  </div>
)}
        {showLetterEditor && (
  <div className="mt-10 rounded-2xl border border-white/10 bg-[#151f34] p-6 md:p-8">
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#c6a46a]/10 p-3">
          <Mail className="text-[#c6a46a]" size={22} />
        </div>

        <div>
          <h2 className="text-xl">A Letter to the Future</h2>
          <p className="mt-1 text-xs text-[#a6afc0]">
            Write something worth remembering.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowLetterEditor(false)}
        className="rounded-lg p-2 text-[#a6afc0] hover:bg-white/10 hover:text-white"
      >
        <X size={20} />
      </button>
    </div>

    <form onSubmit={saveLetter} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm text-[#c6a46a]">
          Letter Title
        </label>

        <input
          type="text"
          value={letterTitle}
          onChange={e => setLetterTitle(e.target.value)}
          placeholder="Dear future me..."
          maxLength={150}
          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none transition focus:border-[#c6a46a]/60"
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-[#c6a46a]">
          Your Letter
        </label>

        <textarea
          value={letterContent}
          onChange={e => setLetterContent(e.target.value)}
          placeholder="Write about your dreams, your memories, your hopes..."
          rows={8}
          maxLength={10000}
          className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] px-4 py-4 text-sm leading-7 text-white outline-none transition focus:border-[#c6a46a]/60"
          required
        />

        <p className="mt-2 text-right text-xs text-[#7f8ba1]">
          {letterContent.length}/10000 characters
        </p>
      </div>

      {letterError && (
        <p className="rounded-lg bg-red-400/10 p-3 text-sm text-red-300">
          {letterError}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => setShowLetterEditor(false)}
          className="rounded-xl border border-white/10 px-5 py-3 text-sm text-[#a6afc0] hover:bg-white/5"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={savingLetter}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c6a46a] px-6 py-3 text-sm font-medium text-[#10182a] transition hover:bg-[#d8b77d] disabled:opacity-50"
        >
          <Send size={16} />
          {savingLetter ? 'Saving...' : 'Save Letter'}
        </button>
      </div>
    </form>
  </div>
)}
            </div>

      {selectedLetter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#f4ead7] p-8 text-[#3b3026] shadow-2xl md:p-12"
          >
            <button
              type="button"
              onClick={() => setSelectedLetter(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-[#786b5c] transition hover:bg-black/10"
            >
              <X size={20} />
            </button>

            <p className="mb-6 text-center text-xs tracking-[0.3em] text-[#a18457]">
              A LETTER FROM YOUR PAST
            </p>

            <h2 className="mb-6 text-center text-3xl">
              {selectedLetter.title || 'A Little Memory'}
            </h2>

            <div className="mb-8 h-px bg-[#c6a46a]/50" />

            <p className="whitespace-pre-wrap text-base leading-9">
              {selectedLetter.content}
            </p>

            <div className="mt-10 h-px bg-[#c6a46a]/50" />

            <p className="mt-5 text-center text-xs tracking-widest text-[#a18457]">
              WRITTEN WITH LOVE · MOMENTS
            </p>

            <p className="mt-3 text-center text-xs text-[#8b7b68]">
              Saved on {new Date(selectedLetter.created_at).toLocaleDateString()}
            </p>
          </motion.div>
        </div>
      )}

    </div>
  )
}
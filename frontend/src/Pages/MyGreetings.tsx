
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Mail,
  Plus,
  Copy,
  Check,
  Heart,
  Calendar,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const API_URL = 'http://127.0.0.1:8000'

type Greeting = {
  id: string
  recipient: string
  occasion: string
  message: string
  sender: string
  theme: string
  created_at: string
}
type GreetingAnalytics = {
  total_views: number
  total_replies: number
}
function MyGreetings() {
  const navigate = useNavigate()

  const [greetings, setGreetings] = useState<Greeting[]>([])
  const [analytics, setAnalytics] = useState<Record<string, GreetingAnalytics>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    async function loadGreetings() {
      try {
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession()

        if (sessionError || !sessionData.session) {
          navigate('/auth')
          return
        }

        const response = await fetch(`${API_URL}/my-greetings`, {
          headers: {
            Authorization: `Bearer ${sessionData.session.access_token}`,
          },
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.detail || 'Could not load greetings.')
        }

        setGreetings(result.greetings || [])
        const greetingList: Greeting[] = result.greetings || []

const analyticsResults = await Promise.all(
  greetingList.map(async (greeting) => {
    const analyticsResponse = await fetch(
      `${API_URL}/greetings/${greeting.id}/analytics`,
      {
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
      }
    )

    if (!analyticsResponse.ok) {
      throw new Error('Could not load greeting analytics.')
    }

    const analyticsData = await analyticsResponse.json()

    return {
      id: greeting.id,
      data: analyticsData,
    }
  })
)

const analyticsMap: Record<string, GreetingAnalytics> = {}

analyticsResults.forEach((item) => {
  analyticsMap[item.id] = item.data
})

setAnalytics(analyticsMap)
      } catch (err) {
        console.error('My greetings error:', err)
        setError(
          err instanceof Error ? err.message : 'Something went wrong.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadGreetings()
  }, [navigate])

  async function copyGreetingLink(id: string) {
    const link = `${window.location.origin}/greeting/${id}`

    try {
      await navigator.clipboard.writeText(link)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(null), 2000)
    } catch {
      setError('Could not copy the link. Please copy it from the address bar.')
    }
  }
  async function deleteGreeting(id: string) {
  const confirmed = window.confirm(
    'Are you sure you want to delete this greeting? This action cannot be undone.'
  )

  if (!confirmed) return

  try {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession()

    if (sessionError || !sessionData.session) {
      navigate('/auth')
      return
    }

    const response = await fetch(`${API_URL}/greetings/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${sessionData.session.access_token}`,
      },
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.detail || 'Could not delete greeting.')
    }

    setGreetings((previous) =>
      previous.filter((greeting) => greeting.id !== id)
    )

    setAnalytics((previous) => {
      const updated = { ...previous }
      delete updated[id]
      return updated
    })

  } catch (err) {
    console.error('Delete greeting error:', err)
    setError(
      err instanceof Error ? err.message : 'Could not delete greeting.'
    )
  }
}

  return (
    <main className="min-h-screen bg-[#10182a] px-6 py-8 text-[#f6f1e8] md:px-12">
      <header className="mx-auto flex max-w-7xl items-center justify-between">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-sm text-white/60 transition hover:text-[#d9b77e]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-2 font-serif text-xl tracking-widest">
          <Sparkles className="text-[#d9b77e]" size={19} />
          MOMENTS
        </div>
      </header>

      <section className="mx-auto max-w-7xl py-16">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.3em] text-[#d9b77e]">
              YOUR PERSONAL COLLECTION
            </p>

            <h1 className="mt-4 font-serif text-4xl md:text-6xl">
              My <span className="italic text-[#d9b77e]">Greetings.</span>
            </h1>

            <p className="mt-4 text-sm text-white/50">
              Every message you've created, all in one place.
            </p>
          </div>

          <Link
            to="/create-greeting"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c6a46a] px-6 py-3 text-sm font-semibold text-[#10182a] transition hover:bg-[#e0c18a]"
          >
            <Plus size={17} />
            Create Greeting
          </Link>
        </div>

        {loading ? (
          <div className="py-24 text-center text-[#d9b77e]">
            Loading your greetings...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-8 text-center text-red-300">
            {error}
          </div>
        ) : greetings.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#172238] px-6 py-20 text-center">
            <Mail className="mx-auto mb-6 text-[#d9b77e]" size={42} />
            <h2 className="font-serif text-3xl">
              Your collection starts here.
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/45">
              You haven't created any greetings yet. Make someone's day
              with a beautiful message.
            </p>
            <Link
              to="/create-greeting"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#c6a46a] px-6 py-3 text-sm font-semibold text-[#10182a]"
            >
              <Plus size={17} />
              Create your first greeting
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-white/45">
                {greetings.length} greeting{greetings.length !== 1 ? 's' : ''} created
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {greetings.map((greeting, index) => (
                <motion.article
                  key={greeting.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="flex flex-col rounded-2xl border border-white/10 bg-[#172238] p-6 transition hover:border-[#d9b77e]/40"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#d9b77e]/10 text-[#d9b77e]">
                      <Mail size={21} />
                    </div>

                    <Heart size={18} className="text-[#d9b77e]/60" />
                  </div>

                  <p className="mt-6 text-xs tracking-[0.2em] text-[#d9b77e]">
                    {greeting.occasion.toUpperCase()}
                  </p>

                  <h2 className="mt-3 font-serif text-2xl">
                    For {greeting.recipient}
                  </h2>

                  <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-6 text-white/50">
                    {greeting.message}
                  </p>

                  <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-white/40">
                    <Calendar size={14} />
                    {new Date(greeting.created_at).toLocaleDateString()}
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3">
  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
    <p className="text-xs text-white/40">Total Views</p>
    <p className="mt-1 text-2xl font-semibold text-[#d9b77e]">
      {analytics[greeting.id]?.total_views ?? 0}
    </p>
  </div>

  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
    <p className="text-xs text-white/40">Replies Received</p>
    <p className="mt-1 text-2xl font-semibold text-[#d9b77e]">
      {analytics[greeting.id]?.total_replies ?? 0}
    </p>
  </div>
</div>

                  <div className="mt-6 flex gap-3">
                    <Link
                      to={`/greeting/${greeting.id}`}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-3 text-xs transition hover:border-[#d9b77e] hover:text-[#d9b77e]"
                    >
                      View Greeting
                    </Link>

                    <button
                      type="button"
                      onClick={() => copyGreetingLink(greeting.id)}
                      className="flex items-center justify-center gap-2 rounded-full bg-[#c6a46a] px-4 py-3 text-xs font-semibold text-[#10182a] transition hover:bg-[#e0c18a]"
                    >
                      {copiedId === greeting.id ? (
                        <>
                          <Check size={15} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={15} />
                          Share
                        </>
                      )}
                    </button>
                    <button
  type="button"
  onClick={() => deleteGreeting(greeting.id)}
  title="Delete greeting"
  className="flex items-center justify-center rounded-full border border-red-400/20 px-4 py-3 text-red-300 transition hover:bg-red-400/10"
>
  <Trash2 size={16} />
</button>
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export default MyGreetings

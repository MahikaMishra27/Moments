
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Mail,
  Clock3,
  Users,
  Sparkles,
  Plus,
  LogOut,
  Heart,
  ArrowUpRight,
  LockKeyhole,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My Greetings', icon: Mail },
  { name: 'Time Capsules', icon: Clock3 },
  { name: 'Shared Memories', icon: Users },
  { name: 'AI Studio', icon: Sparkles },
]

function Dashboard() {
  const API_URL = 'http://127.0.0.1:8000'

type DashboardSummary = {
  total_greetings: number
  total_views: number
  total_replies: number
  recent_greetings: {
    id: string
    recipient: string
    occasion: string
    sender: string
    theme: string
    created_at: string
  }[]
}
  const navigate = useNavigate()
  const [userName, setUserName] = useState('Creator')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [summaryError, setSummaryError] = useState('') 

  useEffect(() => {
  async function loadUser() {
    try {
      const { data, error } = await supabase.auth.getUser()

      if (error || !data.user) {
        navigate('/auth')
        return
      }

      setEmail(data.user.email || '')
      setUserName(
        data.user.user_metadata?.full_name ||
        data.user.email?.split('@')[0] ||
        'Creator'
      )

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError || !sessionData.session) {
        throw new Error('Please log in again.')
      }

      const response = await fetch(`${API_URL}/dashboard/summary`, {
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Could not load dashboard data.')
      }

      setSummary(result)
    } catch (err) {
      console.error('Dashboard loading failed:', err)
      setSummaryError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  loadUser()
}, [navigate])

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/auth')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#10182a] flex items-center justify-center text-[#d6b77c]">
        Loading your Moments...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#10182a] text-[#f6f1e8] flex">
      <aside className="hidden md:flex w-64 min-h-screen border-r border-white/10 p-7 flex-col bg-[#111b30]">
        <Link to="/" className="text-2xl tracking-[0.25em] text-[#d6b77c] font-serif">
          MOMENTS
        </Link>

        <p className="text-xs text-gray-500 mt-2 mb-12 tracking-widest">
          YOUR PERSONAL SPACE
        </p>

        <p className="text-[10px] tracking-[0.25em] text-gray-500 mb-5">
          WORKSPACE
        </p>

        <nav className="space-y-2">
          {navigation.map((item, index) => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                onClick={() => {
  if (index === 0) navigate('/dashboard')
  if (index === 1) navigate('/my-greetings')
  if (index === 2) navigate('/time-capsules')
  if (index === 3) navigate('/shared-memories')
}}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                  index === 0
                    ? 'bg-[#d6b77c]/15 text-[#e6c98f]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={18} />
                {item.name}
                {index === 4 && (
                  <span className="ml-auto text-[9px] text-[#d6b77c]">SOON</span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-white/10 pt-6">
          <div className="mb-5">
            <p className="text-sm font-medium">{userName}</p>
            <p className="text-xs text-gray-500 mt-1 truncate">{email}</p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-sm text-gray-400 hover:text-red-300 transition"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10 lg:p-14 overflow-hidden">
        <header className="flex justify-between items-center mb-12">
          <div>
            <p className="text-xs tracking-[0.25em] text-[#d6b77c] mb-2">
              YOUR CREATIVE SPACE
            </p>
            <h1 className="text-3xl md:text-4xl font-serif">
              Welcome back, {userName}.
            </h1>
          </div>

          <button
            onClick={handleLogout}
            className="md:hidden p-3 rounded-xl border border-white/10 text-gray-300"
            aria-label="Sign out"
          >
            <LogOut size={19} />
          </button>
        </header>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-[#d6b77c]/20 bg-gradient-to-br from-[#24334b] via-[#19263d] to-[#182034] p-8 md:p-12 mb-10"
        >
          <div className="absolute -right-12 -top-20 w-72 h-72 rounded-full bg-[#d6b77c]/10 blur-3xl" />

          <div className="relative max-w-xl">
            <span className="text-[#d6b77c] text-xs tracking-[0.25em]">
              EVERY MOMENT MATTERS
            </span>

            <h2 className="text-3xl md:text-5xl font-serif leading-tight mt-5">
              Make memories
              <br />
              worth keeping.
            </h2>

            <p className="text-gray-300/70 mt-5 leading-7">
              Create something meaningful, send a little happiness,
              and preserve the moments you never want to forget.
            </p>

            <Link
              to="/create-greeting"
              className="inline-flex items-center gap-3 mt-8 bg-[#d6b77c] text-[#10182a] px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#ead3a5] transition"
            >
              <Plus size={17} />
              Create a greeting
            </Link>
          </div>

          <Heart className="absolute right-12 bottom-10 text-[#d6b77c]/20 w-28 h-28 hidden md:block" />
        </motion.section>

        <section className="grid gap-5 sm:grid-cols-3 mb-10">
  {[
    {
      title: 'Greetings Created',
      value: summary?.total_greetings ?? '—',
      icon: Mail,
    },
    {
      title: 'Total Views',
      value: summary?.total_views ?? '—',
      icon: Heart,
    },
    {
      title: 'Replies Received',
      value: summary?.total_replies ?? '—',
      icon: Users,
    },
  ].map((stat) => {
    const Icon = stat.icon

    return (
      <div
        key={stat.title}
        className="rounded-2xl border border-white/10 bg-[#172238] p-6"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-400">{stat.title}</p>
          <Icon size={19} className="text-[#d6b77c]" />
        </div>

        <p className="mt-4 text-3xl font-serif text-[#f6f1e8]">
          {stat.value}
        </p>
      </div>
    )
  })}
</section>

{summaryError && (
  <p className="mb-6 text-sm text-red-300">
    Statistics could not be loaded: {summaryError}
  </p>
)}

        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-xs tracking-[0.2em] text-gray-500">YOUR WORKSPACE</p>
            <h2 className="text-2xl font-serif mt-2">Your Moments</h2>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[
            {
              title: 'My Greetings',
              description: 'Create and share beautiful personalized greetings.',
              icon: Mail,
              action: 'Create greeting',
              path: '/create-greeting',
            },
            {
              title: 'Time Capsules',
              description: 'Write messages for your future self and loved ones.',
              icon: Clock3,
              action: 'Coming soon',
              path: null,
            },
            {
              title: 'Shared Memories',
              description: 'Build a beautiful collection of memories together.',
              icon: Users,
              action: 'Coming soon',
              path: null,
            },
            {
              title: 'AI Studio',
              description: 'Turn your thoughts into something extraordinary.',
              icon: Sparkles,
              action: 'Coming soon',
              path: null,
            },
          ].map((item, index) => {
            const Icon = item.icon

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl border border-white/10 bg-[#172238] p-6 hover:border-[#d6b77c]/40 transition"
              >
                <div className="w-11 h-11 rounded-xl bg-[#d6b77c]/10 flex items-center justify-center text-[#d6b77c]">
                  <Icon size={21} />
                </div>

                <h3 className="text-xl font-serif mt-6">{item.title}</h3>

                <p className="text-sm text-gray-400 leading-6 mt-3 min-h-[72px]">
                  {item.description}
                </p>

                {item.path ? (
                  <Link
                    to={item.path}
                    className="flex items-center gap-2 text-sm text-[#d6b77c] mt-5"
                  >
                    {item.action}
                    <ArrowUpRight size={16} />
                  </Link>
                ) : (
                  <span className="flex items-center gap-2 text-sm text-gray-500 mt-5">
                    <LockKeyhole size={14} />
                    {item.action}
                  </span>
                )}
              </motion.div>
            )
          })}
        </div>
                <section className="mt-12">
          <div className="mb-6">
            <p className="text-xs tracking-[0.2em] text-gray-500">
              YOUR COLLECTION
            </p>
            <h2 className="mt-2 text-2xl font-serif">
              Recent Greetings
            </h2>
          </div>

          <div className="space-y-3">
            {!summary?.recent_greetings.length ? (
              <div className="rounded-2xl border border-white/10 bg-[#172238] p-8 text-center">
                <Mail className="mx-auto mb-4 text-[#d6b77c]" size={28} />
                <p className="font-serif text-xl">Your story starts here.</p>
                <p className="mt-2 text-sm text-gray-400">
                  Your created greetings will appear here.
                </p>
              </div>
            ) : (
              summary.recent_greetings.map((greeting) => (
                <Link
                  key={greeting.id}
                  to={`/greeting/${greeting.id}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#172238] p-5 transition hover:border-[#d6b77c]/40"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#d6b77c]/10 text-[#d6b77c]">
                      <Mail size={20} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-serif text-lg truncate">
                        {greeting.occasion} for {greeting.recipient}
                      </h3>
                      <p className="mt-1 text-xs text-gray-400">
                        From {greeting.sender}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 text-xs text-[#d6b77c]">
                    View <ArrowUpRight size={16} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <footer className="mt-16 pt-7 border-t border-white/10 text-center">
          <p className="text-[10px] tracking-[0.3em] text-gray-500">
            MADE WITH LOVE · MOMENTS 2027
          </p>
        </footer>
      </main>
    </div>
  )
}

export default Dashboard

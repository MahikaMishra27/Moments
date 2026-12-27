
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Sparkles, Heart, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'

const API_URL = 'http://127.0.0.1:8000'

const themes = {
  midnight: {
    background: 'linear-gradient(145deg, #26334f, #111a2c)',
    accent: '#d9b77e',
    name: 'Midnight Gold',
  },
  lavender: {
    background: 'linear-gradient(145deg, #55466d, #29233e)',
    accent: '#e0c8ef',
    name: 'Dreamy Lavender',
  },
  forest: {
    background: 'linear-gradient(145deg, #294c43, #142c29)',
    accent: '#c5d9b9',
    name: 'Forest Green',
  },
}

export type Greeting = {
  id: string
  recipient: string
  occasion: string
  message: string
  sender: string
  theme: keyof typeof themes
}

function GreetingStudio() {
  const navigate = useNavigate()

  const [recipient, setRecipient] = useState('')
  const [occasion, setOccasion] = useState('Birthday')
  const [message, setMessage] = useState('')
  const [sender, setSender] = useState('')
  const [theme, setTheme] = useState<keyof typeof themes>('midnight')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const selectedTheme = themes[theme]

  async function createGreeting() {
    if (!recipient.trim() || !message.trim() || !sender.trim()) {
      setError('Please complete all fields before creating your greeting.')
      return
    }

    setError('')
    setIsSaving(true)

    const greeting = {
      recipient: recipient.trim(),
      occasion,
      message: message.trim(),
      sender: sender.trim(),
      theme,
    }

    try {
      const { data: sessionData, error: sessionError } =
  await supabase.auth.getSession()

if (sessionError || !sessionData.session) {
  throw new Error('Please log in before creating a greeting.')
}

const response = await fetch(`${API_URL}/greetings`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${sessionData.session.access_token}`,
  },
  body: JSON.stringify(greeting),
})
      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'We could not save your greeting.'
        )
      }

      if (!data.id) {
        throw new Error('Greeting was saved, but no ID was returned.')
      }

      navigate(`/greeting/${data.id}`)
    } catch (err) {
      console.error('Greeting creation failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#10182a] px-6 py-8 text-[#f6f1e8] md:px-12">
      <header className="mx-auto flex max-w-7xl items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 text-sm text-white/60 hover:text-[#d9b77e]">
          <ArrowLeft size={17} />
          Back to Moments
        </Link>

        <div className="flex items-center gap-2 font-serif text-xl tracking-widest">
          <Sparkles className="text-[#d9b77e]" size={19} />
          MOMENTS
        </div>
      </header>

      <section className="mx-auto max-w-7xl py-16">
        <div className="mb-12">
          <p className="text-xs tracking-[0.3em] text-[#d9b77e]">
            CREATE SOMETHING BEAUTIFUL
          </p>
          <h1 className="mt-4 font-serif text-4xl md:text-6xl">
            Greeting <span className="italic text-[#d9b77e]">Studio.</span>
          </h1>
          <p className="mt-4 text-sm text-white/50">
            A few words can make someone's entire day.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-7 md:p-9">
            <h2 className="font-serif text-2xl">Your greeting</h2>
            <p className="mt-2 text-sm text-white/40">
              Make it personal. Make it memorable.
            </p>

            <div className="mt-8 space-y-6">
              <div>
                <label className="mb-2 block text-sm text-white/65">Who is this for?</label>
                <input
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Enter their name..."
                  className="w-full rounded-xl border border-white/10 bg-[#182238] px-4 py-3 text-white outline-none focus:border-[#d9b77e]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/65">Occasion</label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#182238] px-4 py-3 text-white outline-none focus:border-[#d9b77e]"
                >
                  <option>Birthday</option>
                  <option>New Year</option>
                  <option>Anniversary</option>
                  <option>Thank You</option>
                  <option>Just Because</option>
                  <option>Congratulations</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/65">Your message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write something from your heart..."
                  rows={5}
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#182238] px-4 py-3 text-white outline-none focus:border-[#d9b77e]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/65">From</label>
                <input
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="Your name..."
                  className="w-full rounded-xl border border-white/10 bg-[#182238] px-4 py-3 text-white outline-none focus:border-[#d9b77e]"
                />
              </div>

              <div>
                <label className="mb-3 block text-sm text-white/65">Choose your theme</label>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(themes).map(([key, value]) => (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setTheme(key as keyof typeof themes)}
                      className={`rounded-xl border p-3 text-xs transition ${
                        theme === key
                          ? 'border-[#d9b77e] text-[#d9b77e]'
                          : 'border-white/10 text-white/50'
                      }`}
                    >
                      <span
                        className="mb-2 block h-8 rounded-lg"
                        style={{ background: value.background }}
                      />
                      {value.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-10 lg:self-start">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-2xl">Live Preview</h2>
              <span className="text-xs tracking-widest text-[#d9b77e]">YOUR CREATION</span>
            </div>

            <div
              className="flex min-h-[470px] flex-col justify-between rounded-2xl border border-[#d9b77e]/25 p-8 shadow-2xl md:p-12"
              style={{ background: selectedTheme.background }}
            >
              <div className="flex justify-between">
                <Sparkles style={{ color: selectedTheme.accent }} />
                <span className="text-[10px] tracking-[0.25em] text-white/40">
                  A MOMENTS CREATION
                </span>
              </div>

              <div className="py-12 text-center">
                <Heart
                  className="mx-auto mb-7"
                  size={30}
                  style={{ color: selectedTheme.accent }}
                  strokeWidth={1}
                />

                <p className="text-xs tracking-[0.3em] text-white/50">
                  {occasion.toUpperCase()}
                </p>

                <h3
                  className="mt-5 font-serif text-4xl italic md:text-5xl"
                  style={{ color: selectedTheme.accent }}
                >
                  Dear {recipient.trim() || 'you'},
                </h3>

                <p className="mx-auto mt-7 max-w-sm whitespace-pre-wrap text-sm leading-8 text-white/75">
                  {message || 'Your beautiful message will appear here...'}
                </p>
              </div>

              <div className="flex items-end justify-between border-t border-white/15 pt-6">
                <div>
                  <p className="font-serif italic" style={{ color: selectedTheme.accent }}>
                    With love,
                  </p>
                  <p className="mt-1 text-sm text-white/60">{sender || 'Your name'}</p>
                </div>
                <Sparkles style={{ color: selectedTheme.accent }} />
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 text-center text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={createGreeting}
              disabled={isSaving}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-[#c6a46a] px-6 py-4 font-semibold text-[#10182a] transition hover:bg-[#e0c18a] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={17} />
              {isSaving ? 'Creating your greeting...' : 'Create My Greeting'}
            </button>

            <p className="mt-4 text-center text-xs text-white/35">
              Create your greeting and get its unique link.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default GreetingStudio

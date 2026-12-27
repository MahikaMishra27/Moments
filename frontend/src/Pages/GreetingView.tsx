
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Sparkles,
  Heart,
  Copy,
  Check,
  Send,
  MessageCircle,
} from 'lucide-react'
import type { Greeting } from './GreetingStudio'

const API_URL = 'http://127.0.0.1:8000'

const themes = {
  midnight: {
    background: 'linear-gradient(145deg, #26334f, #111a2c)',
    accent: '#d9b77e',
  },
  lavender: {
    background: 'linear-gradient(145deg, #55466d, #29233e)',
    accent: '#e0c8ef',
  },
  forest: {
    background: 'linear-gradient(145deg, #294c43, #142c29)',
    accent: '#c5d9b9',
  },
}

type GreetingReply = {
  id: string
  greeting_id: string
  sender_name: string
  message: string
  reaction: string | null
  created_at: string
}

const reactions = ['❤️', '🥹', '🎉', '😊', '💌']

function GreetingView() {
  const { id } = useParams()

  const [greeting, setGreeting] = useState<Greeting | null>(null)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [replies, setReplies] = useState<GreetingReply[]>([])
  const [replyName, setReplyName] = useState('')
  const [replyMessage, setReplyMessage] = useState('')
  const [selectedReaction, setSelectedReaction] = useState('❤️')
  const [replyLoading, setReplyLoading] = useState(false)
  const [replyError, setReplyError] = useState('')
  const [replySuccess, setReplySuccess] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchGreeting() {
      setLoading(true)
      setError('')
      setGreeting(null)

      try {
        const response = await fetch(
          `${API_URL}/greetings/${id}`,
          { signal: controller.signal }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Could not find this greeting.')
        }

        setGreeting(data as Greeting)
        // Record this greeting view
fetch(`${API_URL}/greetings/${id}/views`, {
  method: 'POST',
}).catch((error) => {
  console.error('Could not record greeting view:', error)
})
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while loading this greeting.'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    if (id) {
      fetchGreeting()
    } else {
      setError('Invalid greeting link.')
      setLoading(false)
    }

    return () => controller.abort()
  }, [id])

  async function fetchReplies() {
    if (!id) return

    try {
      const response = await fetch(
        `${API_URL}/greetings/${id}/replies`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Could not load replies.')
      }

      setReplies(data as GreetingReply[])
    } catch (err) {
      console.error('Could not load replies:', err)
    }
  }

  useEffect(() => {
    fetchReplies()
  }, [id])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      alert('Unable to copy automatically. Please copy the URL from your browser.')
    }
  }

  async function submitReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!id || !replyName.trim() || !replyMessage.trim()) {
      setReplyError('Please enter your name and a message.')
      return
    }

    setReplyLoading(true)
    setReplyError('')
    setReplySuccess(false)

    try {
      const response = await fetch(
        `${API_URL}/greetings/${id}/replies`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sender_name: replyName.trim(),
            message: replyMessage.trim(),
            reaction: selectedReaction,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Could not send your reply.')
      }

      setReplyName('')
      setReplyMessage('')
      setSelectedReaction('❤️')
      setReplySuccess(true)

      await fetchReplies()
    } catch (err) {
      setReplyError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setReplyLoading(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#10182a] px-6 text-center text-[#f6f1e8]">
        <Sparkles size={35} className="mb-5 animate-pulse text-[#d9b77e]" />
        <h1 className="font-serif text-3xl">Opening your moment...</h1>
        <p className="mt-4 text-sm text-white/50">
          Something beautiful is on its way.
        </p>
      </main>
    )
  }

  if (!greeting) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#10182a] px-6 text-center text-[#f6f1e8]">
        <Sparkles size={35} className="mb-5 text-[#d9b77e]" />
        <h1 className="font-serif text-4xl">
          {error.includes('not found') ? 'Greeting not found' : 'Something went wrong'}
        </h1>
        <p className="mt-4 max-w-md text-white/50">{error}</p>
        <Link to="/" className="mt-8 text-[#d9b77e]">
          Back to Moments
        </Link>
      </main>
    )
  }

  const selectedTheme = themes[greeting.theme] || themes.midnight

  return (
    <main className="flex min-h-screen flex-col items-center bg-[#10182a] px-6 py-12 text-[#f6f1e8]">

      <Link
        to="/"
        className="mb-10 flex items-center gap-2 text-sm text-white/55 hover:text-[#d9b77e]"
      >
        <ArrowLeft size={17} />
        Moments
      </Link>

      {/* GREETING CARD */}

      <div
        className="flex min-h-[470px] w-full max-w-xl flex-col justify-between rounded-2xl border border-[#d9b77e]/25 p-8 shadow-2xl md:p-12"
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
            {greeting.occasion.toUpperCase()}
          </p>

          <h1
            className="mt-5 font-serif text-4xl italic md:text-5xl"
            style={{ color: selectedTheme.accent }}
          >
            Dear {greeting.recipient},
          </h1>

          <p className="mx-auto mt-7 max-w-sm whitespace-pre-wrap text-sm leading-8 text-white/75">
            {greeting.message}
          </p>
        </div>

        <div className="flex items-end justify-between border-t border-white/15 pt-6">
          <div>
            <p
              className="font-serif italic"
              style={{ color: selectedTheme.accent }}
            >
              With love,
            </p>
            <p className="mt-1 text-sm text-white/60">
              {greeting.sender}
            </p>
          </div>
          <Sparkles style={{ color: selectedTheme.accent }} />
        </div>
      </div>

      {/* COPY LINK */}

      <button
        onClick={copyLink}
        className="mt-8 flex items-center gap-3 rounded-full bg-[#c6a46a] px-7 py-3 font-semibold text-[#10182a] transition hover:bg-[#e0c18a]"
      >
        {copied ? <Check size={17} /> : <Copy size={17} />}
        {copied ? 'Link Copied!' : 'Copy Greeting Link'}
      </button>

      {/* REPLY SECTION */}

      <section className="mt-16 w-full max-w-xl">

        <div className="mb-8 text-center">
          <Heart className="mx-auto mb-4 text-[#d9b77e]" size={25} />
          <h2 className="font-serif text-3xl">
            Send some love back
          </h2>
          <p className="mt-3 text-sm text-white/45">
            Every beautiful message deserves a reply.
          </p>
        </div>

        <form
          onSubmit={submitReply}
          className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-xl md:p-8"
        >

          <label className="mb-2 block text-sm text-white/65">
            Your reaction
          </label>

          <div className="mb-7 flex flex-wrap gap-3">
            {reactions.map((reaction) => (
              <button
                key={reaction}
                type="button"
                onClick={() => setSelectedReaction(reaction)}
                className={`flex h-12 w-12 items-center justify-center rounded-xl border text-xl transition ${
                  selectedReaction === reaction
                    ? 'border-[#d9b77e] bg-[#d9b77e]/15 scale-110'
                    : 'border-white/10 bg-white/5 hover:border-white/30'
                }`}
              >
                {reaction}
              </button>
            ))}
          </div>

          <label className="mb-2 block text-sm text-white/65">
            Your name
          </label>

          <input
            type="text"
            value={replyName}
            onChange={(e) => setReplyName(e.target.value)}
            placeholder="Enter your name"
            maxLength={100}
            className="mb-5 w-full rounded-xl border border-white/10 bg-[#10182a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#d9b77e]/60"
          />

          <label className="mb-2 block text-sm text-white/65">
            Your message
          </label>

          <textarea
            value={replyMessage}
            onChange={(e) => setReplyMessage(e.target.value)}
            placeholder="Write something beautiful..."
            rows={4}
            maxLength={2000}
            className="w-full resize-none rounded-xl border border-white/10 bg-[#10182a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#d9b77e]/60"
          />

          {replyError && (
            <p className="mt-4 text-sm text-red-400">
              {replyError}
            </p>
          )}

          {replySuccess && (
            <p className="mt-4 text-sm text-emerald-300">
              Your reply has been sent. Made someone's day! ❤️
            </p>
          )}

          <button
            type="submit"
            disabled={replyLoading}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-[#c6a46a] px-6 py-3.5 font-semibold text-[#10182a] transition hover:bg-[#e0c18a] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send size={17} />
            {replyLoading ? 'Sending your love...' : 'Send Reply'}
          </button>

        </form>
      </section>

      {/* PREVIOUS REPLIES */}

      <section className="mt-14 w-full max-w-xl">

        <div className="mb-7 flex items-center gap-3">
          <MessageCircle className="text-[#d9b77e]" size={22} />
          <h2 className="font-serif text-2xl">
            Little notes of love
          </h2>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/60">
            {replies.length}
          </span>
        </div>

        {replies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center">
            <Heart className="mx-auto mb-4 text-white/25" size={25} />
            <p className="text-sm text-white/50">
              No replies yet. Be the first to leave a little love.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {replies.map((reply) => (
              <div
                key={reply.id}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-[#e4c28e]">
                      {reply.sender_name}
                    </p>
                    <p className="mt-1 text-xs text-white/35">
                      {new Date(reply.created_at).toLocaleString()}
                    </p>
                  </div>

                  <span className="text-2xl">
                    {reply.reaction || '💌'}
                  </span>
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-white/70">
                  {reply.message}
                </p>
              </div>
            ))}
          </div>
        )}

      </section>

      <p className="mt-14 text-center text-xs text-white/35">
        A little moment, made just for you.
      </p>

    </main>
  )
}

export default GreetingView

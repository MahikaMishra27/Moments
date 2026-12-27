
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'

function Auth() {
  const navigate = useNavigate()

  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (error) throw error

        navigate('/dashboard')
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name.trim(),
            },
          },
        })

        if (error) throw error

        if (data.session) {
          navigate('/dashboard')
        } else {
          setSuccess('Account created! Please check your email to verify your account.')
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#10182a] px-6 py-12 text-[#f6f1e8]">

      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[#182238] shadow-2xl md:grid-cols-2">

        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#33415f] to-[#151d31] p-12 md:flex">
          <Link to="/" className="flex items-center gap-3">
            <Sparkles className="text-[#d9b77e]" />
            <span className="text-xl font-semibold tracking-[0.2em]">
              MOMENTS
            </span>
          </Link>

          <div>
            <Sparkles className="mb-6 text-[#d9b77e]" size={32} />
            <h1 className="font-serif text-5xl leading-tight">
              Every moment deserves to be remembered.
            </h1>
            <p className="mt-6 text-sm leading-7 text-white/55">
              Create something beautiful. Preserve the little things.
              Revisit the memories that matter.
            </p>
          </div>

          <p className="text-xs tracking-widest text-white/30">
            MADE WITH LOVE · MOMENTS 2027
          </p>
        </div>

        <div className="flex flex-col justify-center p-8 md:p-14">

          <Link to="/" className="mb-10 flex items-center gap-2 text-sm text-white/50 md:hidden">
            <Sparkles size={18} className="text-[#d9b77e]" />
            MOMENTS
          </Link>

          <motion.div
            key={isLogin ? 'login' : 'signup'}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >

            <p className="text-xs tracking-[0.25em] text-[#d9b77e]">
              YOUR PERSONAL SPACE
            </p>

            <h2 className="mt-4 font-serif text-4xl">
              {isLogin ? 'Welcome back.' : 'Create your account.'}
            </h2>

            <p className="mt-3 text-sm text-white/45">
              {isLogin
                ? 'Your memories are waiting for you.'
                : 'Start creating moments worth keeping.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">

              {!isLogin && (
                <div>
                  <label className="mb-2 block text-sm text-white/65">
                    Your name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={100}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-white/10 bg-[#10182a] px-4 py-3.5 text-sm outline-none transition focus:border-[#d9b77e]/60"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm text-white/65">
                  Email address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#10182a] px-4 py-3.5 text-sm outline-none transition focus:border-[#d9b77e]/60"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/65">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-white/10 bg-[#10182a] px-4 py-3.5 pr-12 text-sm outline-none transition focus:border-[#d9b77e]/60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-400">{error}</p>
              )}

              {success && (
                <p className="text-sm text-emerald-300">{success}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#c6a46a] px-6 py-4 font-semibold text-[#10182a] transition hover:bg-[#e0c18a] disabled:opacity-60"
              >
                {loading
                  ? 'Please wait...'
                  : isLogin
                    ? 'Sign In'
                    : 'Create Account'}
                <ArrowRight size={18} />
              </button>

            </form>

            <div className="mt-8 text-center text-sm text-white/45">
              {isLogin
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                onClick={() => {
                  setIsLogin(!isLogin)
                  setError('')
                  setSuccess('')
                }}
                className="ml-2 font-semibold text-[#d9b77e] hover:text-[#e8c994]"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </div>

          </motion.div>
        </div>
      </div>
    </main>
  )
}

export default Auth

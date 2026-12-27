
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Sparkles,
  Clock,
  Heart,
  Stars,
  Mail,
  Gift,
  Camera,
} from 'lucide-react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import GreetingStudio from './Pages/GreetingStudio'
import GreetingView from './Pages/GreetingView'
import Auth from './Pages/Auth'
import Dashboard from './Pages/Dashboard'
import MyGreetings from './Pages/MyGreetings'
import TimeCapsules from './Pages/TimeCapsules'
import CapsuleDetails from './Pages/CapsuleDetails'
import SharedMemories from './Pages/SharedMemories'
import MemorySpaceDetails from './Pages/MemorySpaceDetails'

const features = [
  {
    icon: Mail,
    number: '01',
    title: 'Greetings',
    description:
      'Turn your feelings into beautiful little surprises. Create and share greetings that make someone smile.',
    color: '#d9b77e',
  },
  {
    icon: Clock,
    number: '02',
    title: 'Time Capsules',
    description:
      'Write letters to your future self. Save memories today and unlock them on a day worth remembering.',
    color: '#b7a4d8',
  },
  {
    icon: Camera,
    number: '03',
    title: 'Shared Memories',
    description:
      'Bring your favourite people together and create a collection of moments you never want to lose.',
    color: '#9bb9a7',
  },
]

function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#10182a] text-[#f6f1e8]">

      {/* NAVBAR */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-7 md:px-12">
        <a href="#" className="flex items-center gap-2">
          <Sparkles className="text-[#c6a46a]" size={22} />
          <span className="font-serif text-2xl tracking-[0.18em]">
            MOMENTS
          </span>
        </a>

        <div className="hidden items-center gap-10 text-sm text-white/60 md:flex">
          <a href="#home" className="transition hover:text-[#c6a46a]">Home</a>
          <a href="#features" className="transition hover:text-[#c6a46a]">Explore</a>
          <a href="#about" className="transition hover:text-[#c6a46a]">Our Story</a>
        </div>

        <a
          href="/create-greeting"
          className="rounded-full border border-[#c6a46a]/50 px-5 py-2.5 text-xs tracking-wider text-[#e5c58f] transition hover:bg-[#c6a46a] hover:text-[#10182a]"
        >
          EXPLORE MOMENTS
        </a>
      </nav>

      {/* HERO */}
      <section
        id="home"
        className="relative mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:px-12"
      >
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#8c72ad]/10 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 top-20 h-96 w-96 rounded-full bg-[#c6a46a]/10 blur-[120px]" />

        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-8 flex items-center gap-3"
          >
            <span className="h-px w-10 bg-[#c6a46a]" />
            <span className="text-xs uppercase tracking-[0.3em] text-[#c6a46a]">
              A little space for everything that matters
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="max-w-2xl font-serif text-5xl leading-[1.16] md:text-7xl"
          >
            Every moment
            <br />
            deserves to be
            <br />
            <span className="italic text-[#d4b77e]">remembered.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-8 max-w-lg text-base leading-8 text-white/55"
          >
            Some moments become memories. Some words become keepsakes.
            And some feelings deserve a place of their own.
            Welcome to yours.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-10 flex flex-wrap items-center gap-6"
          >
            <a
              href="/create-greeting"
              className="group flex items-center gap-3 rounded-full bg-[#c6a46a] px-7 py-4 text-sm font-semibold text-[#10182a] transition hover:bg-[#e0c18a]"
            >
              Discover Moments
              <ArrowRight size={17} className="transition group-hover:translate-x-1" />
            </a>

            <span className="text-sm text-white/40">
              Made for memories that last.
            </span>
          </motion.div>
        </div>

        {/* FLOATING ENVELOPE */}
        <div className="relative flex min-h-[420px] items-center justify-center">
          <motion.div
            animate={{ y: [0, -16, 0], rotate: [-2, 2, -2] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="relative w-full max-w-sm"
          >
            <div className="absolute -inset-8 rounded-full bg-[#c6a46a]/10 blur-3xl" />

            <div className="relative rotate-[-4deg] rounded-2xl border border-[#d4b77e]/30 bg-gradient-to-br from-[#26324a] to-[#182238] p-8 shadow-2xl shadow-black/30">
              <div className="mb-12 flex items-center justify-between">
                <Stars className="text-[#d4b77e]" size={22} />
                <span className="text-[10px] tracking-[0.3em] text-white/40">
                  A LETTER FOR YOU
                </span>
              </div>

              <div className="border-y border-[#d4b77e]/20 py-12 text-center">
                <Heart
                  size={30}
                  className="mx-auto mb-5 text-[#d4b77e]"
                  strokeWidth={1}
                />
                <h2 className="font-serif text-4xl italic text-[#e6d4b2]">
                  Dear you,
                </h2>
                <p className="mt-4 text-sm leading-7 text-white/55">
                  Here's to all the little things
                  <br />
                  that make life beautiful.
                </p>
              </div>

              <div className="mt-7 flex items-center justify-between">
                <span className="font-serif italic text-[#d4b77e]">
                  With love,
                </span>
                <Sparkles size={18} className="text-[#d4b77e]" />
              </div>
            </div>

            <motion.div
              animate={{ rotate: [0, 12, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -right-7 -top-7 rounded-full border border-[#d4b77e]/30 bg-[#202b41] p-4"
            >
              <Gift size={25} className="text-[#d4b77e]" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative px-6 py-28 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <span className="text-xs tracking-[0.35em] text-[#c6a46a]">
              YOUR WORLD OF MEMORIES
            </span>

            <h2 className="mt-5 font-serif text-4xl md:text-5xl">
              Little things. <span className="italic text-[#d4b77e]">Big feelings.</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/45">
              A space to express, preserve and celebrate the moments
              that make your story yours.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon

              return (
                <motion.div
                  key={feature.number}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: index * 0.15 }}
                  whileHover={{ y: -8 }}
                  className="group rounded-2xl border border-white/10 bg-white/[0.035] p-8 transition hover:border-[#c6a46a]/40 hover:bg-white/[0.06]"
                >
                  <div className="flex items-center justify-between">
                    <Icon size={28} style={{ color: feature.color }} strokeWidth={1.5} />
                    <span className="text-xs tracking-widest text-white/25">
                      {feature.number}
                    </span>
                  </div>

                  <h3 className="mt-12 font-serif text-3xl">
                    {feature.title}
                  </h3>

                  <p className="mt-5 min-h-24 text-sm leading-7 text-white/45">
                    {feature.description}
                  </p>

                  <div className="mt-8 flex items-center gap-2 text-xs tracking-wider text-[#d4b77e]">
                    DISCOVER
                    <ArrowRight size={14} className="transition group-hover:translate-x-2" />
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CLOSING SECTION */}
      <section id="about" className="px-6 py-24 text-center">
        <Sparkles className="mx-auto text-[#c6a46a]" size={28} />

        <h2 className="mx-auto mt-7 max-w-3xl font-serif text-4xl leading-tight md:text-6xl">
          Because life is made of moments.
          <span className="block mt-2 italic text-[#d4b77e]">
            Let's keep them close.
          </span>
        </h2>

        <a
          href="#home"
          className="mt-10 inline-flex items-center gap-3 rounded-full border border-[#c6a46a]/50 px-7 py-4 text-sm text-[#d4b77e] transition hover:bg-[#c6a46a] hover:text-[#10182a]"
        >
          Back to the beginning
          <ArrowRight size={16} />
        </a>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-8 text-center">
        <p className="font-serif text-lg tracking-[0.2em] text-[#d4b77e]">
          MOMENTS
        </p>
        <p className="mt-3 text-[10px] tracking-[0.3em] text-white/30">
          MADE WITH LOVE · MOMENTS 2027
        </p>
      </footer>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/create-greeting" element={<GreetingStudio />} />
        <Route path="/greeting/:id" element={<GreetingView />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/my-greetings" element={<MyGreetings />} />
        <Route path="/time-capsules" element={<TimeCapsules />} />
        <Route path="/capsules/:id" element={<CapsuleDetails />} />
        <Route path="/shared-memories" element={<SharedMemories />} />
        <Route path="/memory-spaces/:id" element={<MemorySpaceDetails />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App


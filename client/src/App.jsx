import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { marked } from 'marked'

/* =========================================================================
   CONTENT ENGINE DEFINITIONS – field configs & prompt builders
   ========================================================================= */
const CONTENT_ENGINES = {
  blog: {
    label: 'Blog Outliner',
    icon: 'fa-solid fa-feather-pointed',
    description: 'Structure comprehensive content plans with headings & bullet outlines.',
    fields: [
      { id: 'topic',    label: 'Blog Topic',      type: 'text',   placeholder: 'e.g. 10 Remote Work Productivity Habits', required: true },
      { id: 'tone',     label: 'Tone of Voice',   type: 'select', options: ['Professional','Informal/Casual','Inspirational','Humorous','Educational','Technical'], required: true },
      { id: 'keywords', label: 'Target Keywords', type: 'text',   placeholder: 'e.g. remote work, home office tips', required: false },
      { id: 'audience', label: 'Target Audience', type: 'text',   placeholder: 'e.g. freelance copywriters', required: true },
      { id: 'depth',    label: 'Outline Depth',   type: 'select', options: ['Brief (Intro + 3 Main Sections)','Standard (Intro + 5 Sections + Summary)','Detailed (Granular multi-level layout)'], required: true },
    ],
  },
  social: {
    label: 'Social Captions',
    icon: 'fa-brands fa-instagram-square',
    description: 'Craft click-worthy copy for Instagram, LinkedIn, X, and Threads.',
    fields: [
      { id: 'platform',     label: 'Target Platform',    type: 'select',   options: ['Instagram','LinkedIn','X (formerly Twitter)','Threads'], required: true },
      { id: 'topic',        label: 'Caption Topic/Hook', type: 'textarea', placeholder: 'e.g. What I learned building an open-source app in 24 hrs…', required: true },
      { id: 'tone',         label: 'Vibe / Tone',        type: 'select',   options: ['Excited & Energetic','Thoughtful & Professional','Contrarian & Bold','Short & Punchy','Direct & Informative'], required: true },
      { id: 'callToAction', label: 'Call to Action',     type: 'text',     placeholder: 'e.g. Click link in bio', required: false },
      { id: 'emojis',       label: 'Emoji Usage',        type: 'select',   options: ['Moderate Emojis','No Emojis','Heavy Emoji Accentuation'], required: true },
    ],
  },
  email: {
    label: 'Email Newsletter',
    icon: 'fa-solid fa-paper-plane',
    description: 'Write high-converting newsletters subscribers love to open.',
    fields: [
      { id: 'subject',  label: 'Newsletter Goal/Topic',      type: 'text',     placeholder: 'e.g. Announcing summer product release', required: true },
      { id: 'points',   label: 'Key Points (one per line)',  type: 'textarea', placeholder: '- Launched templates\n- 20% discount code', required: true },
      { id: 'tone',     label: 'Editorial Tone',             type: 'select',   options: ['Friendly & Warm','Corporate & Authoritative','Intimate Storyteller','Urgent/Promo-driven'], required: true },
      { id: 'audience', label: 'Subscriber Profile',         type: 'text',     placeholder: 'e.g. SaaS subscribers, design students', required: true },
      { id: 'length',   label: 'Length Target',              type: 'select',   options: ['Short & Crisp (~150 words)','Medium (~300 words)','Deep-dive (~500 words)'], required: true },
    ],
  },
  seo: {
    label: 'SEO Optimizer',
    icon: 'fa-solid fa-magnifying-glass-chart',
    description: 'Generate optimised page titles, meta descriptions & H1/H2 maps.',
    fields: [
      { id: 'pageTopic',        label: 'Page Topic / Product',   type: 'text',   placeholder: 'e.g. Premium ergonomic office chairs', required: true },
      { id: 'keywords',         label: 'Primary Keywords',       type: 'text',   placeholder: 'e.g. ergonomic desk chairs, lumbar support', required: true },
      { id: 'valueProp',        label: 'Unique Value Prop',      type: 'text',   placeholder: 'e.g. Free shipping, 15-year warranty', required: true },
      { id: 'lengthConstraint', label: 'Meta Desc Max Length',   type: 'select', options: ['Standard Strict (Under 155 chars)','Extended SEO (Up to 160 chars)'], required: true },
    ],
  },
}

/* =========================================================================
   UTILITIES
   ========================================================================= */
function cls(...args) { return args.filter(Boolean).join(' ') }

/* =========================================================================
   TOAST HOOK + COMPONENT
   ========================================================================= */
function useToast() {
  const [toasts, setToasts] = useState([])
  const add = useCallback((message, type = 'info') => {
    const id = Date.now()
    setToasts(p => [...p, { id, message, type }])
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000)
  }, [])
  const remove = useCallback(id => setToasts(p => p.filter(t => t.id !== id)), [])
  return { toasts, add, remove }
}

function Toast({ toasts, remove }) {
  const styles = {
    success: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300',
    error:   'bg-rose-500/10   border-rose-500/20   text-rose-800   dark:text-rose-300',
    warning: 'bg-amber-500/10  border-amber-500/20  text-amber-800  dark:text-amber-300',
    info:    'bg-brand-500/10  border-brand-500/20  text-brand-800  dark:text-brand-300',
  }
  const icons = {
    success: 'fa-solid fa-circle-check text-emerald-500',
    error:   'fa-solid fa-circle-exclamation text-rose-500',
    warning: 'fa-solid fa-triangle-exclamation text-amber-500',
    info:    'fa-solid fa-circle-info text-brand-500',
  }
  return (
    <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className={cls('flex items-center gap-3 px-4 py-3 rounded-xl border text-xs font-semibold shadow-xl pointer-events-auto max-w-sm animate-fade-in', styles[t.type])}>
          <i className={cls(icons[t.type], 'text-base shrink-0')} />
          <span className="flex-1">{t.message}</span>
          <button onClick={() => remove(t.id)} className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
      ))}
    </div>
  )
}

/* =========================================================================
   NAVBAR – no API key UI, just branding + theme toggle
   ========================================================================= */
function Navbar({ theme, toggleTheme, onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-950/70 glass-panel transition-colors duration-300">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* Branding */}
        <div className="flex items-center space-x-3">
          <button onClick={onToggleSidebar} className="md:hidden p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">
            <i className="fa-solid fa-bars text-xl" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-500 via-brand-300 to-accent-100 flex items-center justify-center shadow-glow-indigo">
            <i className="fa-solid fa-wand-magic-sparkles text-slate-900 text-lg" />
          </div>
          <div>
            <span className="font-heading font-extrabold text-xl tracking-tight bg-gradient-to-r from-brand-500 via-brand-400 to-accent-400 bg-clip-text text-transparent">
              AuraWrite
            </span>
            <span className="hidden sm:inline-block ml-2 px-1.5 py-0.5 rounded bg-brand-100 dark:bg-brand-950 text-[10px] font-bold text-brand-700 dark:text-brand-300 uppercase tracking-widest">
              MERN
            </span>
          </div>
        </div>

        {/* Controls – theme toggle only */}
        <div className="flex items-center space-x-3">
          {/* Live status badge */}
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Gemini 2.5 Flash Active
          </span>

          {/* Dark / Light toggle */}
          <button onClick={toggleTheme} title="Toggle theme"
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-all duration-300">
            <i className={theme === 'dark' ? 'fa-solid fa-sun text-amber-400' : 'fa-solid fa-moon'} />
          </button>
        </div>
      </div>
    </header>
  )
}

/* =========================================================================
   SIDEBAR – navigation tabs + history
   ========================================================================= */
function Sidebar({ activeTab, onSwitch, history, onLoadHistory, onClearHistory, open }) {
  const ICON_MAP = {
    blog:   'fa-solid fa-feather-pointed',
    social: 'fa-brands fa-instagram-square',
    email:  'fa-solid fa-paper-plane',
    seo:    'fa-solid fa-magnifying-glass-chart',
  }

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm md:hidden" />}
      <aside className={cls(
        'fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 transition-transform duration-300 flex flex-col justify-between pt-16 md:pt-0',
        open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      )}>
        <div className="flex-1 py-6 px-4 space-y-8 overflow-y-auto">

          {/* Engine tabs */}
          <div className="space-y-2">
            <span className="px-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Content Engines</span>
            <nav className="space-y-1 mt-2">
              {Object.entries(CONTENT_ENGINES).map(([key, cfg]) => {
                const active = activeTab === key
                return (
                  <button key={key} onClick={() => onSwitch(key)} className={cls(
                    'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group duration-300 border',
                    active
                      ? 'bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 border-brand-100/50 dark:border-brand-900/30'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 border-transparent'
                  )}>
                    <div className="flex items-center space-x-3">
                      <span className={cls(
                        'w-8 h-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-105',
                        active
                          ? 'bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400'
                          : 'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                      )}>
                        <i className={cfg.icon} />
                      </span>
                      <span className="font-heading">{cfg.label}</span>
                    </div>
                    <i className={cls('fa-solid fa-chevron-right text-xs transition-opacity', active ? 'opacity-60' : 'opacity-0 group-hover:opacity-60')} />
                  </button>
                )
              })}
            </nav>
          </div>

          {/* History */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-3">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Recent Captures</span>
              {history.length > 0 && (
                <button onClick={onClearHistory} className="text-[10px] font-semibold text-red-500 hover:underline uppercase tracking-wider">Clear</button>
              )}
            </div>
            <div className="space-y-2">
              {history.length === 0
                ? (
                  <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-xs italic">
                    <i className="fa-regular fa-folder-open mb-1 text-lg block" />
                    No history yet
                  </div>
                )
                : history.map(item => {
                  const summary = item.inputs?.topic || item.inputs?.subject || item.inputs?.pageTopic || 'Untitled'
                  const time = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  return (
                    <button key={item._id} onClick={() => onLoadHistory(item)}
                      className="w-full text-left p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 transition-all duration-300 space-y-1 group">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wide flex items-center gap-1.5">
                          <i className={ICON_MAP[item.tabId]} />
                          {CONTENT_ENGINES[item.tabId]?.label.split(' ')[0]}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">{time}</span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{summary}</p>
                    </button>
                  )
                })
              }
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-400 dark:text-slate-500">
          <div className="flex justify-between items-center mb-1">
            <span className="font-medium text-slate-500 dark:text-slate-400">College Project</span>
            <span className="font-mono text-[10px]">MERN Stack</span>
          </div>
          <p>MongoDB · Express · React · Node + Gemini 2.5 Flash</p>
        </div>
      </aside>
    </>
  )
}

/* =========================================================================
   DYNAMIC FORM COMPONENT
   ========================================================================= */
function FormSection({ tabId, inputs, onChange, onSubmit, isGenerating }) {
  const cfg = CONTENT_ENGINES[tabId]
  const fieldCls = 'w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all'

  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-sm">
      <h3 className="font-heading font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-5">
        <i className="fa-solid fa-sliders text-brand-500" /> Generation Parameters
      </h3>
      <form onSubmit={onSubmit} className="space-y-4">
        {cfg.fields.map(field => (
          <div key={field.id} className="space-y-1">
            <label htmlFor={field.id} className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
              {field.label} {field.required && <span className="text-rose-500">*</span>}
            </label>

            {field.type === 'text' && (
              <input id={field.id} type="text" required={field.required}
                placeholder={field.placeholder}
                value={inputs[field.id] || ''}
                onChange={e => onChange(field.id, e.target.value)}
                className={fieldCls} />
            )}
            {field.type === 'textarea' && (
              <textarea id={field.id} required={field.required}
                placeholder={field.placeholder}
                value={inputs[field.id] || ''}
                onChange={e => onChange(field.id, e.target.value)}
                className={cls(fieldCls, 'h-24 resize-none')} />
            )}
            {field.type === 'select' && (
              <select id={field.id} required={field.required}
                value={inputs[field.id] || field.options[0]}
                onChange={e => onChange(field.id, e.target.value)}
                className={cls(fieldCls, 'cursor-pointer')}>
                {field.options.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            )}
          </div>
        ))}

        <button type="submit" disabled={isGenerating}
          className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-brand-500 via-brand-300 to-accent-300 hover:from-brand-600 hover:via-brand-400 hover:to-accent-400 text-slate-950 font-semibold rounded-xl shadow-glow-indigo transition-all duration-300 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed">
          <span>{isGenerating ? 'Generating…' : 'Generate Content'}</span>
          <i className={isGenerating
            ? 'fa-solid fa-spinner animate-spin text-xs'
            : 'fa-solid fa-arrow-right text-xs group-hover:translate-x-1 transition-transform'} />
        </button>
      </form>
    </div>
  )
}

/* =========================================================================
   OUTPUT SECTION COMPONENT
   ========================================================================= */
function OutputSection({ isGenerating, markdown, statusDot, statusText }) {
  const dotColors = {
    idle:    'bg-slate-300 dark:bg-slate-700',
    loading: 'bg-indigo-500 animate-pulse',
    success: 'bg-emerald-500',
    error:   'bg-rose-500',
  }

  const copyToClipboard = async () => {
    try { await navigator.clipboard.writeText(markdown) } catch {}
  }

  const downloadFile = (format) => {
    let content = markdown
    const filename = `AuraWrite_${Date.now()}.${format}`
    if (format === 'txt') {
      content = markdown
        .replace(/[#*`_~]/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/^\s*-\s+/gm, '• ')
        .trim()
    }
    const blob = new Blob([content], { type: format === 'md' ? 'text/markdown' : 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-sm flex flex-col min-h-[500px]">

      {/* Header bar */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 px-5 py-4 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/30">
        <div className="flex items-center space-x-2">
          <span className={cls('w-2.5 h-2.5 rounded-full', dotColors[statusDot])} />
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{statusText}</span>
        </div>
        {markdown && (
          <div className="flex items-center space-x-1.5">
            <button onClick={copyToClipboard} title="Copy to Clipboard"
              className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200/60 dark:border-slate-700/50">
              <i className="fa-regular fa-copy" />
            </button>
            <button onClick={() => downloadFile('md')} title="Download as Markdown"
              className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200/60 dark:border-slate-700/50">
              <i className="fa-solid fa-file-code" />
            </button>
            <button onClick={() => downloadFile('txt')} title="Download as Plain Text"
              className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200/60 dark:border-slate-700/50">
              <i className="fa-solid fa-file-lines" />
            </button>
          </div>
        )}
      </div>

      {/* Content area */}
      <div className="flex-1 p-6 relative flex flex-col">

        {/* Loading shimmer */}
        {isGenerating && (
          <div className="absolute inset-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm z-10 flex flex-col justify-center p-8 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center text-brand-500">
                <i className="fa-solid fa-spinner animate-spin text-lg" />
              </div>
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 animate-pulse">
                Consulting Gemini 2.5 Flash…
              </span>
            </div>
            <div className="shimmer h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="shimmer h-4 w-5/6 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="shimmer h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="shimmer h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
        )}

        {/* Empty state */}
        {!isGenerating && !markdown && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500">
              <i className="fa-solid fa-keyboard text-2xl" />
            </div>
            <div>
              <h4 className="font-heading font-bold text-slate-700 dark:text-slate-300">Awaiting Your Configuration</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-[280px]">
                Fill in the parameters and tap <strong>Generate</strong> to create content.
              </p>
            </div>
          </div>
        )}

        {/* Markdown output */}
        {!isGenerating && markdown && (
          <article
            className="markdown-body flex-1 select-text animate-fade-in"
            dangerouslySetInnerHTML={{ __html: marked.parse(markdown) }}
          />
        )}
      </div>
    </div>
  )
}

/* =========================================================================
   ROOT APP – no API key state at all; server handles it via .env
   ========================================================================= */
export default function App() {

  /* ── Theme ── */
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark')
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  /* ── Sidebar (mobile) ── */
  const [sidebarOpen, setSidebarOpen] = useState(false)

  /* ── Active tab & inputs ── */
  const [activeTab, setActiveTab] = useState('blog')
  const [inputs, setInputs]       = useState({})

  const resetOutput = () => {
    setMarkdown('')
    setStatusDot('idle')
    setStatusText('Drafting Engine Ready')
  }

  const handleSwitchTab = (tab) => {
    setActiveTab(tab)
    setInputs({})
    resetOutput()
    setSidebarOpen(false)
  }

  const handleChange = (id, val) => setInputs(p => ({ ...p, [id]: val }))

  /* ── Generation state ── */
  const [isGenerating, setIsGenerating] = useState(false)
  const [markdown, setMarkdown]         = useState('')
  const [statusDot, setStatusDot]       = useState('idle')
  const [statusText, setStatusText]     = useState('Drafting Engine Ready')

  /* ── History (MongoDB via Express) ── */
  const [history, setHistory] = useState([])
  const fetchHistory = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/history')
      setHistory(data)
    } catch (e) { console.error('History fetch error:', e) }
  }, [])
  useEffect(() => { fetchHistory() }, [fetchHistory])

  /* ── Toast ── */
  const { toasts, add: toast, remove: removeToast } = useToast()

  /* ── Generate – NO API key sent; server uses its own .env key ── */
  const handleGenerate = async (e) => {
    e.preventDefault()
    if (isGenerating) return

    // Validate required fields
    for (const f of CONTENT_ENGINES[activeTab].fields) {
      if (f.required && !inputs[f.id]?.trim()) {
        toast(`"${f.label}" is required.`, 'error')
        return
      }
    }

    setIsGenerating(true)
    setMarkdown('')
    setStatusDot('loading')
    setStatusText('Contacting Gemini Core API…')

    try {
      // No x-api-key header – server uses GEMINI_API_KEY from .env
      const { data } = await axios.post('/api/generate', { tabId: activeTab, inputs })
      setMarkdown(data.output)
      setStatusDot('success')
      setStatusText('Generation Successful')
      toast('Content generated successfully!', 'success')
      fetchHistory()
    } catch (err) {
      const msg = err.response?.data?.error || err.message
      toast(msg, 'error')
      setStatusDot('error')
      setStatusText('Request Failed')
    } finally {
      setIsGenerating(false)
    }
  }

  /* ── Load history item ── */
  const handleLoadHistory = (item) => {
    handleSwitchTab(item.tabId)
    setTimeout(() => {
      const restored = {}
      if (item.inputs instanceof Map) item.inputs.forEach((v, k) => { restored[k] = v })
      else Object.entries(item.inputs).forEach(([k, v]) => { restored[k] = v })
      setInputs(restored)
      setMarkdown(item.output)
      setStatusDot('success')
      setStatusText('Loaded from History')
      toast('History item restored!', 'success')
    }, 50)
  }

  /* ── Clear history ── */
  const handleClearHistory = async () => {
    if (!window.confirm('Delete all generation history? This is permanent.')) return
    try {
      await axios.delete('/api/history')
      setHistory([])
      toast('History cleared.', 'info')
    } catch { toast('Failed to clear history.', 'error') }
  }

  /* ── Render ── */
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 antialiased">
      <Toast toasts={toasts} remove={removeToast} />

      <Navbar
        theme={theme}
        toggleTheme={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
        onToggleSidebar={() => setSidebarOpen(o => !o)}
      />

      <div className="flex-1 max-w-[1600px] w-full mx-auto flex relative">
        <Sidebar
          activeTab={activeTab}
          onSwitch={handleSwitchTab}
          history={history}
          onLoadHistory={handleLoadHistory}
          onClearHistory={handleClearHistory}
          open={sidebarOpen}
        />

        <main className="flex-1 min-w-0 md:pl-72">
          <div className="max-w-[1200px] w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">

            {/* Page header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div>
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                  {CONTENT_ENGINES[activeTab].label}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {CONTENT_ENGINES[activeTab].description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 border border-brand-200/30 dark:border-brand-800/50">
                <i className="fa-solid fa-database text-brand-500" /> MongoDB · Express · React · Node
              </span>
            </div>

            {/* Two-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <FormSection
                  tabId={activeTab}
                  inputs={inputs}
                  onChange={handleChange}
                  onSubmit={handleGenerate}
                  isGenerating={isGenerating}
                />
              </div>
              <div className="lg:col-span-7">
                <OutputSection
                  isGenerating={isGenerating}
                  markdown={markdown}
                  statusDot={statusDot}
                  statusText={statusText}
                />
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  )
}

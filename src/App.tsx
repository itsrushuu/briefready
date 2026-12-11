import { useMemo, useState } from 'react'
import BriefResults from './components/BriefResults'
import type { BriefResponse } from './types'

const SAMPLE_REQUEST = 'We need an online shop for our small ceramics studio. Visitors should browse pieces, see dimensions and care details, and place orders. It should feel warm and simple. We have about 40 products and want to launch before the holiday season.'
const MIN_LENGTH = 20
const MAX_LENGTH = 12_000

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 42 42" role="img" aria-label="BriefReady folded-page mark">
      <rect x="1" y="1" width="40" height="40" rx="12" fill="currentColor" />
      <path d="M13 9h11l7 7v17H13z" fill="#F1E6D4" />
      <path d="M24 9v8h7" fill="none" stroke="#C69A45" strokeWidth="1.7" />
      <path d="M17 22h10M17 27h10" stroke="#753C2D" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

export default function App() {
  const [request, setRequest] = useState('')
  const [brief, setBrief] = useState<BriefResponse | null>(null)
  const [error, setError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const remaining = MAX_LENGTH - request.length
  const validation = useMemo(() => {
    if (!request.trim()) return ''
    if (request.length < MIN_LENGTH) return `A little more context, please — at least ${MIN_LENGTH} characters.`
    if (request.length > MAX_LENGTH) return `The maximum is ${MAX_LENGTH.toLocaleString()} characters.`
    return ''
  }, [request])

  const handleGenerate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setBrief(null)
    if (!request.trim()) {
      setError('Start by adding the client’s request in your own words.')
      return
    }
    if (validation) {
      setError(validation)
      return
    }
    setIsGenerating(true)
    try {
      const response = await fetch('/api/v1/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_text: request }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.detail || 'We couldn’t build that brief. Please try again.')
      setBrief(payload as BriefResponse)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const loadSample = () => {
    setRequest(SAMPLE_REQUEST)
    setBrief(null)
    setError('')
  }
  const reset = () => {
    setRequest('')
    setBrief(null)
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="BriefReady home">
          <BrandMark />
          <span>Brief<span className="brand-weight">Ready</span></span>
        </a>
        <div className="topbar-note"><span className="status-dot" /> A clearer first brief</div>
        <a className="topbar-link" href="#how-it-works">How it works <ArrowIcon /></a>
      </header>

      <main id="top">
        <section className="intro" aria-labelledby="page-title">
          <div className="intro-copy">
            <p className="eyebrow"><span className="eyebrow-rule" /> THE CLIENT NOTEBOOK · 01</p>
            <h1 id="page-title">Make the first<br /><em>brief count.</em></h1>
            <p className="intro-lede">Start with what they said. Find what’s clear, what isn’t, and what to ask next.</p>
          </div>
          <aside className="intro-aside" aria-label="BriefReady principle">
            <span className="aside-mark">“</span>
            <p>Confirmed means<br />there’s a quote.</p>
            <span className="aside-caption">Evidence before assumption.</span>
          </aside>
        </section>

        <section className="workbench" aria-label="Project brief builder">
          <section className="request-panel" aria-labelledby="request-title">
            <div className="panel-heading">
              <div className="section-index">01</div>
              <div>
                <p className="eyebrow">THE SOURCE</p>
                <h2 id="request-title">Start with the request</h2>
              </div>
            </div>
            <p className="panel-intro">Paste the client’s note or write it from your conversation. We’ll keep their words intact.</p>
            <form onSubmit={handleGenerate} noValidate>
              <label className="sr-only" htmlFor="client-request">Client project request</label>
              <textarea
                id="client-request"
                className="request-input"
                value={request}
                onChange={(event) => { setRequest(event.target.value); setError(''); setBrief(null) }}
                placeholder="“We’re looking for a simple website for our…”"
                maxLength={MAX_LENGTH + 200}
                aria-describedby="request-help request-count"
                aria-invalid={Boolean(error || validation)}
                disabled={isGenerating}
              />
              <div className="input-meta" id="request-help">
                <span>Keep their wording — even the rough edges.</span>
                <span id="request-count" className={remaining < 200 ? 'count count-warn' : 'count'} aria-live="polite">{request.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}</span>
              </div>
              {validation && <p className="field-note" role="status">{validation}</p>}
              {error && <p className="error-note" role="alert">{error}</p>}
              <button className="primary-button" type="submit" disabled={isGenerating || Boolean(validation)}>
                <span>{isGenerating ? 'Reading between the lines…' : 'Build the brief'}</span>
                {isGenerating ? <span className="button-spinner" aria-hidden="true" /> : <ArrowIcon />}
              </button>
            </form>
            <div className="or-divider"><span /> <span>OR</span> <span /></div>
            <button className="sample-button" type="button" onClick={loadSample} disabled={isGenerating}>Try a sample request <ArrowIcon /></button>
            <div className="privacy-note"><span className="lock-icon" aria-hidden="true">⌑</span><span>Your request is processed to create this brief. We don’t save it.</span></div>
          </section>

          <section className={`results-panel${brief ? ' has-result' : ''}`} aria-labelledby="results-title" aria-live="polite" aria-busy={isGenerating}>
            {brief ? <BriefResults brief={brief} onReset={reset} /> : (
              <div className="empty-state">
                <div className="empty-sheet" aria-hidden="true">
                  <div className="sheet-topline"><span>BRIEF NOTE</span><span>— / —</span></div>
                  <div className="sheet-skeleton title-line" />
                  <div className="sheet-skeleton wide-line" />
                  <div className="sheet-skeleton medium-line" />
                  <div className="sheet-label"><span /> CONFIRMED FROM SOURCE</div>
                  <div className="sheet-skeleton wide-line short-gap" />
                  <div className="sheet-skeleton short-line" />
                  <div className="sheet-quote">“Evidence, not assumptions.”</div>
                </div>
                <p className="eyebrow results-kicker">THE WORKING BRIEF</p>
                <h2 id="results-title">A thoughtful start,<br /><em>not a final answer.</em></h2>
                <p className="empty-copy">Your brief will take shape here — with the request, evidence, open decisions, and next questions all in one place.</p>
                <div className="value-pills"><span>Source-aware</span><span>Assumptions separated</span><span>Ready to discuss</span></div>
              </div>
            )}
          </section>
        </section>

        <section id="how-it-works" className="bottom-note">
          <div className="note-flower" aria-hidden="true">✳</div>
          <p><strong>Careful by design.</strong> BriefReady keeps what was said separate from what still needs to be decided.</p>
          <span className="bottom-credit">Made for better beginnings</span>
        </section>
      </main>
      <footer className="site-footer"><span>© 2026 BriefReady</span><span>Good work starts with good questions.</span></footer>
    </div>
  )
}

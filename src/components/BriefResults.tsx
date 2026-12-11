import { useState } from 'react'
import type { BriefResponse, Priority } from '../types'

interface Props { brief: BriefResponse; onReset: () => void }

function formatBrief(brief: BriefResponse) {
  const parts = [brief.project_title, brief.project_summary, `Original request:\n${brief.original_request}`]
  if (brief.confirmed_requirements.length) parts.push(`Confirmed requirements:\n${brief.confirmed_requirements.map((x) => `• ${x.requirement}\n  Source: “${x.source_quote}”`).join('\n')}`)
  if (brief.unclear_items.length) parts.push(`Needs clarification:\n${brief.unclear_items.map((x) => `• ${x.phrase}: ${x.clarification_needed}`).join('\n')}`)
  if (brief.missing_decisions.length) parts.push(`Open decisions:\n${brief.missing_decisions.map((x) => `• ${x.decision}${x.suggested_options.length ? ` — options: ${x.suggested_options.join(', ')}` : ''}`).join('\n')}`)
  if (brief.deliverables.length) parts.push(`Deliverables:\n${brief.deliverables.map((x) => `• [${x.classification}] ${x.item} — ${x.basis}`).join('\n')}`)
  if (brief.client_questions.length) parts.push(`Questions for the client:\n${brief.client_questions.map((x) => `• [${x.priority}] ${x.question}`).join('\n')}`)
  if (brief.caution_notes.length) parts.push(`Scope notes:\n${brief.caution_notes.map((x) => `• ${x}`).join('\n')}`)
  return parts.join('\n\n')
}

function SectionTitle({ number, title, count }: { number: string; title: string; count?: number }) {
  return <div className="result-section-title"><span className="result-number">{number}</span><h3>{title}</h3>{count !== undefined && <span className="item-count">{count}</span>}</div>
}

function priorityLabel(priority: Priority) { return priority.charAt(0).toUpperCase() + priority.slice(1) }

export default function BriefResults({ brief, onReset }: Props) {
  const [copied, setCopied] = useState(false)
  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(formatBrief(brief))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <article className="brief-document">
      <header className="brief-head">
        <div className="brief-topline"><span>THE WORKING BRIEF</span><span>READY TO REVIEW</span></div>
        <div className="brief-title-row"><div><p className="eyebrow">DRAFT · PROJECT 01</p><h2 id="results-title">{brief.project_title}</h2></div><span className="brief-stamp" aria-label="Evidence led">B<span>R</span></span></div>
        <p className="brief-summary">{brief.project_summary}</p>
        <div className="brief-actions"><button type="button" className="text-button" onClick={copyBrief}>{copied ? 'Copied to clipboard' : 'Copy brief'} <span aria-hidden="true">{copied ? '✓' : '↗'}</span></button><button type="button" className="text-button quiet" onClick={onReset}>Start over <span aria-hidden="true">↺</span></button></div>
        <div className="brief-metrics" aria-label="Brief overview"><span><b>{brief.confirmed_requirements.length}</b> confirmed</span><span><b>{brief.unclear_items.length + brief.missing_decisions.length}</b> open items</span><span><b>{brief.client_questions.length}</b> questions</span></div>
      </header>

      <section className="brief-section" aria-labelledby="source-heading">
        <SectionTitle number="01" title="The original request" />
        <blockquote className="source-quote" id="source-heading">{brief.original_request}</blockquote>
      </section>

      <section className="brief-section" aria-labelledby="confirmed-heading">
        <SectionTitle number="02" title="Confirmed requirements" count={brief.confirmed_requirements.length} />
        {brief.confirmed_requirements.length ? <ul className="evidence-list">{brief.confirmed_requirements.map((item, index) => <li key={`${item.source_quote}-${index}`} className="evidence-item"><span className="checkmark" aria-hidden="true">✓</span><div><p>{item.requirement}</p><blockquote>“{item.source_quote}”</blockquote></div></li>)}</ul> : <p className="empty-list">No requirements were explicit enough to confirm yet. Use the questions below to clarify the brief.</p>}
      </section>

      <section className="brief-section" aria-labelledby="unclear-heading">
        <SectionTitle number="03" title="Needs clarification" count={brief.unclear_items.length} />
        {brief.unclear_items.length ? <div className="insight-list">{brief.unclear_items.map((item, index) => <article className="insight-card" key={`${item.phrase}-${index}`}><h4>“{item.phrase}”</h4><p>{item.why_unclear}</p><div className="callout-line"><span>To clarify</span>{item.clarification_needed}</div></article>)}</div> : <p className="empty-list">No ambiguous wording surfaced in this request.</p>}
      </section>

      <section className="brief-section" aria-labelledby="decisions-heading">
        <SectionTitle number="04" title="Open decisions" count={brief.missing_decisions.length} />
        {brief.missing_decisions.length ? <div className="decision-list">{brief.missing_decisions.map((item, index) => <article className="decision-item" key={`${item.decision}-${index}`}><div><h4>{item.decision}</h4><p>{item.why_it_matters}</p></div>{item.suggested_options.length > 0 && <div className="option-row" aria-label="Neutral options">{item.suggested_options.map((option) => <span key={option}>{option}</span>)}</div>}</article>)}</div> : <p className="empty-list">No additional decisions were flagged.</p>}
      </section>

      <section className="brief-section" aria-labelledby="deliverables-heading">
        <SectionTitle number="05" title="Possible deliverables" count={brief.deliverables.length} />
        {brief.deliverables.length ? <div className="deliverable-list">{brief.deliverables.map((item, index) => <article className="deliverable-item" key={`${item.item}-${index}`}><div className="deliverable-title"><span className={`deliverable-tag ${item.classification}`}>{item.classification}</span><h4>{item.item}</h4></div><p>{item.basis}</p></article>)}</div> : <p className="empty-list">No deliverables were proposed. The request may need more detail first.</p>}
      </section>

      <section className="brief-section" aria-labelledby="questions-heading">
        <SectionTitle number="06" title="Questions for the client" count={brief.client_questions.length} />
        {brief.client_questions.length ? <ol className="question-list">{brief.client_questions.map((item, index) => <li className="question-item" key={`${item.question}-${index}`}><div className="question-marker">{String(index + 1).padStart(2, '0')}</div><div className="question-copy"><p>{item.question}</p><span>For: {item.related_gap}</span></div><span className={`priority-badge ${item.priority}`}>{priorityLabel(item.priority)}</span></li>)}</ol> : <p className="empty-list">No follow-up questions were generated.</p>}
      </section>

      {brief.caution_notes.length > 0 && <section className="brief-section caution-section" aria-labelledby="caution-heading"><SectionTitle number="07" title="Scope notes" count={brief.caution_notes.length} /><ul className="caution-list">{brief.caution_notes.map((note, index) => <li key={`${note}-${index}`}>{note}</li>)}</ul></section>}
      <footer className="document-footer"><span>BRIEFREADY · SOURCE-AWARE BY DESIGN</span><span>Review with your client before scope is final.</span></footer>
    </article>
  )
}

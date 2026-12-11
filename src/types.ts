export type Priority = 'high' | 'medium' | 'low'
export type DeliverableClass = 'explicit' | 'proposed'

export interface BriefResponse {
  project_title: string
  project_summary: string
  original_request: string
  confirmed_requirements: { requirement: string; source_quote: string }[]
  unclear_items: { phrase: string; why_unclear: string; clarification_needed: string }[]
  missing_decisions: { decision: string; why_it_matters: string; suggested_options: string[] }[]
  deliverables: { item: string; classification: DeliverableClass; basis: string }[]
  client_questions: { question: string; related_gap: string; priority: Priority }[]
  caution_notes: string[]
}

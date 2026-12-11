export const MIN_REQUEST_LENGTH = 20
export const MAX_REQUEST_LENGTH = 12_000

const hasText = (value) => typeof value === 'string' && value.trim().length > 0
const isTextArray = (value) => Array.isArray(value) && value.every(hasText)

export function validateRequestText(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return 'Add the client’s project request before building a brief.'
  }
  if (value.length < MIN_REQUEST_LENGTH) {
    return `Add a little more context. The minimum is ${MIN_REQUEST_LENGTH} characters.`
  }
  if (value.length > MAX_REQUEST_LENGTH) {
    return `This request is too long. Keep it under ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`
  }
  return null
}

function requireString(object, key, context) {
  if (!hasText(object?.[key])) throw new Error(`Invalid brief: ${context}.${key} is missing.`)
}

export function normalizeAndValidateBrief(candidate, requestText) {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    throw new Error('Invalid brief: response must be an object.')
  }

  for (const field of ['project_title', 'project_summary']) requireString(candidate, field, 'root')

  const listFields = [
    'confirmed_requirements',
    'unclear_items',
    'missing_decisions',
    'deliverables',
    'client_questions',
    'caution_notes',
  ]
  for (const field of listFields) {
    if (!Array.isArray(candidate[field])) throw new Error(`Invalid brief: ${field} must be a list.`)
  }

  candidate.confirmed_requirements.forEach((item, index) => {
    requireString(item, 'requirement', `confirmed_requirements[${index}]`)
    requireString(item, 'source_quote', `confirmed_requirements[${index}]`)
    if (!requestText.includes(item.source_quote)) {
      throw new Error('The generated brief included an unsupported source quote.')
    }
  })
  candidate.unclear_items.forEach((item, index) => {
    for (const field of ['phrase', 'why_unclear', 'clarification_needed']) {
      requireString(item, field, `unclear_items[${index}]`)
    }
    if (!requestText.includes(item.phrase)) {
      throw new Error('The generated brief included an unclear phrase not found in the request.')
    }
  })
  candidate.missing_decisions.forEach((item, index) => {
    for (const field of ['decision', 'why_it_matters']) requireString(item, field, `missing_decisions[${index}]`)
    if (item.suggested_options !== undefined && !isTextArray(item.suggested_options)) {
      throw new Error(`Invalid brief: missing_decisions[${index}].suggested_options must be a list of text.`)
    }
    item.suggested_options ??= []
  })
  candidate.deliverables.forEach((item, index) => {
    for (const field of ['item', 'basis']) requireString(item, field, `deliverables[${index}]`)
    if (!['explicit', 'proposed'].includes(item.classification)) {
      throw new Error(`Invalid brief: deliverables[${index}].classification is invalid.`)
    }
    if (item.classification === 'explicit' && !requestText.includes(item.basis)) {
      throw new Error('An explicit deliverable must be supported by an exact quote from the request.')
    }
  })
  candidate.client_questions.forEach((item, index) => {
    for (const field of ['question', 'related_gap']) requireString(item, field, `client_questions[${index}]`)
    if (!['high', 'medium', 'low'].includes(item.priority)) {
      throw new Error(`Invalid brief: client_questions[${index}].priority is invalid.`)
    }
  })
  if (!isTextArray(candidate.caution_notes)) throw new Error('Invalid brief: caution_notes must be a list of text.')

  return {
    project_title: candidate.project_title,
    project_summary: candidate.project_summary,
    original_request: requestText,
    confirmed_requirements: candidate.confirmed_requirements,
    unclear_items: candidate.unclear_items,
    missing_decisions: candidate.missing_decisions,
    deliverables: candidate.deliverables,
    client_questions: candidate.client_questions,
    caution_notes: candidate.caution_notes,
  }
}

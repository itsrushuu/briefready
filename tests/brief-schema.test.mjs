import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeAndValidateBrief, validateRequestText } from '../server/brief-schema.mjs'

const requestText = 'Build a simple booking site for our local ceramics studio.'
const validBrief = () => ({
  project_title: 'Studio booking site',
  project_summary: 'A booking site for a ceramics studio.',
  original_request: 'This will be replaced by the original text.',
  confirmed_requirements: [{ requirement: 'The site supports booking.', source_quote: 'booking site' }],
  unclear_items: [{ phrase: 'simple', why_unclear: 'The term could mean different interactions.', clarification_needed: 'Which pages and actions are needed?' }],
  missing_decisions: [{ decision: 'Booking length', why_it_matters: 'It affects available appointment times.', suggested_options: ['30 minutes', '60 minutes'] }],
  deliverables: [{ item: 'Booking page', classification: 'explicit', basis: 'booking site' }],
  client_questions: [{ question: 'How long is each booking?', related_gap: 'Booking length', priority: 'high' }],
  caution_notes: [],
})

test('rejects blank, short, and overlong requests', () => {
  assert.match(validateRequestText('   '), /Add the client/)
  assert.match(validateRequestText('too short'), /minimum is 20/)
  assert.match(validateRequestText('a'.repeat(12_001)), /Keep it under 12,000/)
  assert.equal(validateRequestText('12345678901234567890'), null)
})

test('preserves the exact source and validates quote evidence', () => {
  const original = '  Build a simple booking site for our local ceramics studio.  '
  const result = normalizeAndValidateBrief(validBrief(), original)
  assert.equal(result.original_request, original)
  assert.equal(result.confirmed_requirements[0].source_quote, 'booking site')
})

test('rejects fabricated requirement quotes', () => {
  const output = validBrief()
  output.confirmed_requirements[0].source_quote = 'online payments'
  assert.throws(() => normalizeAndValidateBrief(output, requestText), /unsupported source quote/)
})

test('requires explicit deliverable bases to be literal source text', () => {
  const output = validBrief()
  output.deliverables[0].basis = 'The client also asked for automated reminders.'
  assert.throws(() => normalizeAndValidateBrief(output, requestText), /exact quote/)
})

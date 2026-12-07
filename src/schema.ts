import { parseCompositionValue, type CompositionSpec } from './ui-schema.js'
export { compositionSchema, type CompositionSpec, type UiNode } from './ui-schema.js'

type Shape = {
  type?: 'object' | 'array' | 'string' | 'number' | 'boolean'
  const?: string | number
  enum?: readonly string[]
  oneOf?: readonly Shape[]
  properties?: Record<string, Shape>
  required?: string[]
  additionalProperties?: false
  items?: Shape
  minItems?: number
  maxItems?: number
  minLength?: number
  maxLength?: number
  pattern?: string
  minimum?: number
  maximum?: number
}

const text = (maxLength: number): Shape => ({ type: 'string', minLength: 1, maxLength })
const label = text(100)
const id: Shape = { ...text(40), pattern: '^[A-Za-z][A-Za-z0-9_-]*(?![\\s\\S])' }
const array = (items: Shape, maxItems: number, minItems = 1): Shape => ({ type: 'array', items, minItems, maxItems })
const object = (properties: Record<string, Shape>, required = Object.keys(properties)): Shape =>
  ({ type: 'object', properties, required, additionalProperties: false })
const variant = (...values: string[]): Shape => ({ enum: values })
const component = (type: string, props: Record<string, Shape>, required = Object.keys(props)) =>
  object({ type: { const: type }, ...props }, ['type', ...required])
const identifiedLabel = object({ id, label })

export const MAX_SPEC_BYTES = 16_384
export const catalog = {
  Text: component('Text', { text: text(1600), variant: variant('body', 'muted') }, ['text']),
  Metrics: component('Metrics', { items: array(object({ label, value: text(80) }), 8) }),
  Plan: component('Plan', { steps: array(object({ label, status: variant('pending', 'active', 'done') }), 12) }),
  Chart: component('Chart', {
    label,
    variant: variant('bar', 'line'),
    points: array(object({ label, value: { type: 'number', minimum: 0, maximum: 1_000_000 } }), 24),
  }),
  Choice: component('Choice', { id, label, options: array(identifiedLabel, 8), submitLabel: label }, ['id', 'label', 'options']),
  Form: component('Form', {
    id, label, fields: array(object({ id, label, required: { type: 'boolean' } }, ['id', 'label']), 5),
    submitLabel: label,
  }, ['id', 'label', 'fields']),
} as const

const card = component('Card', {
  title: label,
  content: array({ oneOf: [catalog.Text, catalog.Metrics, catalog.Plan, catalog.Chart] }, 12, 0),
  action: { oneOf: [catalog.Choice, catalog.Form] },
}, ['title', 'content'])

export const componentCatalog = Object.freeze({ Card: card, ...catalog })

export const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'mini-ui v1',
  ...object({ version: { const: 1 }, card }),
}

function freeze(value: object) {
  Object.values(value).forEach((entry) => {
    if (entry && typeof entry === 'object' && !Object.isFrozen(entry)) freeze(entry)
  })
  Object.freeze(value)
}
freeze(catalog)
freeze(schema)

export type TextSpec = { type: 'Text'; text: string; variant?: 'body' | 'muted' }
export type MetricsSpec = { type: 'Metrics'; items: { label: string; value: string }[] }
export type PlanSpec = { type: 'Plan'; steps: { label: string; status: 'pending' | 'active' | 'done' }[] }
export type ChartSpec = { type: 'Chart'; label: string; variant: 'bar' | 'line'; points: { label: string; value: number }[] }
export type ChoiceSpec = { type: 'Choice'; id: string; label: string; options: { id: string; label: string; disabled?: boolean }[]; submitLabel?: string }
export type FormSpec = { type: 'Form'; id: string; label: string; fields: { id: string; label: string; required?: boolean }[]; submitLabel?: string }
export type ContentSpec = TextSpec | MetricsSpec | PlanSpec | ChartSpec
export type CardSpec = { type: 'Card'; title: string; content: ContentSpec[]; action?: ChoiceSpec | FormSpec }
export type Spec = { version: 1; card: CardSpec }
export type ParseResult = { ok: true; spec: Spec | CompositionSpec } | { ok: false; reason: 'size' | 'json' | 'schema' | 'duplicate-id' }

function matches(shape: Shape, value: unknown): boolean {
  if (shape.const !== undefined) return value === shape.const
  if (shape.enum) return typeof value === 'string' && shape.enum.includes(value)
  if (shape.oneOf) return shape.oneOf.filter((entry) => matches(entry, value)).length === 1
  switch (shape.type) {
    case 'object': {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false
      const entries = Object.entries(value)
      const properties = shape.properties!
      return shape.required!.every((key) => Object.hasOwn(value, key)) &&
        entries.every(([key, data]) => Object.hasOwn(properties, key) && matches(properties[key], data))
    }
    case 'array':
      return Array.isArray(value) && value.length >= shape.minItems! && value.length <= shape.maxItems! &&
        value.every((entry) => matches(shape.items!, entry))
    case 'string': {
      if (typeof value !== 'string') return false
      const length = [...value].length
      return length >= shape.minLength! && length <= shape.maxLength! &&
        (!shape.pattern || new RegExp(shape.pattern, 'u').test(value))
    }
    case 'number':
      return typeof value === 'number' && Number.isFinite(value) && value >= shape.minimum! && value <= shape.maximum!
    case 'boolean':
      return typeof value === 'boolean'
    default:
      return false
  }
}

export function parseSpec(source: string): ParseResult {
  if (typeof source !== 'string') return { ok: false, reason: 'json' }
  if (source.length > MAX_SPEC_BYTES || new TextEncoder().encode(source).length > MAX_SPEC_BYTES) {
    return { ok: false, reason: 'size' }
  }
  let value: unknown
  try { value = JSON.parse(source) } catch { return { ok: false, reason: 'json' } }
  if (value && typeof value === 'object' && 'version' in value && value.version === 2) {
    const composition = parseCompositionValue(value)
    return composition ? { ok: true, spec: composition } : { ok: false, reason: 'schema' }
  }
  if (!matches(schema, value)) return { ok: false, reason: 'schema' }
  const spec = value as Spec
  const action = spec.card.action
  if (action) {
    const ids = (action.type === 'Choice' ? action.options : action.fields).map((entry) => entry.id)
    if (new Set([action.id, ...ids]).size !== ids.length + 1) return { ok: false, reason: 'duplicate-id' }
  }
  return { ok: true, spec }
}

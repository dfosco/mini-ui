import { z } from 'zod'

const text = z.string().min(1).max(1600)
const value = z.string().max(240)
const id = z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,39}$/u)
const label = text.max(100)
const variant = z.enum(['primary', 'secondary', 'invisible']).optional()
const size = z.enum(['small', 'medium']).optional()
const header = z.enum(['inside', 'outside']).optional()
const option = z.strictObject({ id, label, disabled: z.boolean().optional() })
const options = z.array(option).min(1).max(12)
const input = { id, label, disabled: z.boolean().optional() }
const icon = z.enum(['plus', 'search', 'settings', 'check', 'x', 'arrow-right', 'info', 'calendar', 'download', 'external-link'])
const href = z.string().max(2048).regex(/^https:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::[0-9]{1,5})?(?:[/?#][^\s\\]*)?$/iu)
const avatar = z.strictObject({ label, shape: z.enum(['round', 'square', 'hexagon']).optional(), size: z.union([z.literal(24), z.literal(32)]).optional(), id: id.optional() })

const leaves = [
  z.strictObject({ type: z.literal('Text'), text, variant: z.enum(['body', 'muted']).optional() }),
  z.strictObject({ type: z.literal('Typography'), text, as: z.enum(['h1', 'h2', 'h3', 'h4', 'p', 'strong', 'em']).optional(),
    size: z.enum(['small', 'medium', 'large']).optional(), muted: z.boolean().optional() }),
  z.strictObject({ type: z.literal('Metrics'), items: z.array(z.strictObject({ label, value })).min(1).max(8) }),
  z.strictObject({ type: z.literal('Plan'), steps: z.array(z.strictObject({ label, status: z.enum(['pending', 'active', 'done']) })).min(1).max(12) }),
  z.strictObject({ type: z.literal('Chart'), label, variant: z.enum(['bar', 'line']),
    points: z.array(z.strictObject({ label, value: z.number().min(0).max(1_000_000) })).min(1).max(24) }),
  z.strictObject({ type: z.literal('Choice'), id, label, options, submitLabel: label.optional() }),
  z.strictObject({ type: z.literal('Form'), id, label, submitLabel: label.optional(),
    fields: z.array(z.strictObject({ id, label, required: z.boolean().optional() })).min(1).max(5) }),
  z.strictObject({ type: z.literal('ListItem'), title: label, description: text.optional(),
    metadata: z.array(z.strictObject({ label, value })).max(8).optional() }),
  z.strictObject({ type: z.literal('Button'), id, label, variant, size, disabled: z.boolean().optional(), icon: icon.optional() }),
  z.strictObject({ type: z.literal('IconButton'), id, label, variant, size, disabled: z.boolean().optional(), icon }),
  z.strictObject({ type: z.literal('Icon'), icon }),
  z.strictObject({ type: z.literal('Link'), label, href, underline: z.enum(['always', 'hover']).optional() }),
  z.strictObject({ type: z.literal('Dropdown'), id, label, options }),
  z.strictObject({ type: z.literal('SegmentedControl'), id, label, options, defaultValue: id.optional() }),
  z.strictObject({ type: z.literal('TextInput'), ...input, defaultValue: value.optional(), placeholder: value.optional() }),
  z.strictObject({ type: z.literal('Textarea'), ...input, defaultValue: value.optional(), placeholder: value.optional(), rows: z.number().int().min(1).max(8).optional() }),
  z.strictObject({ type: z.literal('Slider'), ...input, min: z.number().min(-10000).max(10000), max: z.number().min(-10000).max(10000),
    step: z.number().positive().max(10000).optional(), defaultValue: z.number().min(-10000).max(10000).optional() }),
  z.strictObject({ type: z.literal('Toggle'), ...input, defaultChecked: z.boolean().optional() }),
  z.strictObject({ type: z.literal('Checkbox'), ...input, defaultChecked: z.boolean().optional() }),
  z.strictObject({ type: z.literal('RadioInput'), label, disabled: z.boolean().optional(), name: id, value: id, defaultChecked: z.boolean().optional() }),
  avatar.extend({ type: z.literal('Avatar') }),
  z.strictObject({ type: z.literal('AvatarStack'), label, avatars: z.array(avatar).min(1).max(12) }),
  z.strictObject({ type: z.literal('Image'), src: href, alt: z.string().max(240),
    ratio: z.enum(['square', 'landscape', 'portrait']).optional(), fit: z.enum(['cover', 'contain']).optional() }),
] as const

type Children = { children: UiNode[] }
export type UiNode = z.infer<(typeof leaves)[number]>
  | ({ type: 'Row' | 'Col' } & Children)
  | ({ type: 'Card'; title?: string; header?: 'inside' | 'outside' } & Children)
  | ({ type: 'Popover'; label: string; title: string } & Children)
  | { type: 'List'; label?: string; children: Extract<UiNode, { type: 'ListItem' }>[] }
  | ({ type: 'ButtonGroup'; label: string } & { children: Extract<UiNode, { type: 'Button' | 'IconButton' }>[] })
  | { type: 'GridCard'; title?: string; header?: 'inside' | 'outside'; rows: UiNode[][] }
  | { type: 'Tabs'; label: string; defaultValue?: string; items: (z.infer<typeof option> & Children)[] }
  | { type: 'Table'; caption: string; columns: { id: string; label: string }[]; rows: { id: string; cells: string[] }[] }

const node: z.ZodType<UiNode> = z.lazy(() => z.discriminatedUnion('type', [
  ...leaves,
  z.strictObject({ type: z.literal('Row'), children }),
  z.strictObject({ type: z.literal('Col'), children }),
  z.strictObject({ type: z.literal('Card'), title: label.optional(), header, children }),
  z.strictObject({ type: z.literal('Popover'), label, title: label, children }),
  z.strictObject({ type: z.literal('List'), label: label.optional(), children: z.array(leaves[7]).max(12) }),
  z.strictObject({ type: z.literal('ButtonGroup'), label, children: z.array(z.union([leaves[8], leaves[9]])).min(1).max(12) }),
  z.strictObject({ type: z.literal('GridCard'), title: label.optional(), header, rows: z.array(z.array(node).min(1).max(6)).min(1).max(12) }),
  z.strictObject({ type: z.literal('Tabs'), label, defaultValue: id.optional(), items: z.array(option.extend({ children })).min(1).max(8) }),
  z.strictObject({ type: z.literal('Table'), caption: label, columns: z.array(z.strictObject({ id, label })).min(1).max(8),
    rows: z.array(z.strictObject({ id, cells: z.array(value).max(8) })).max(24) }),
]))
const children = z.array(node).max(12)
const spec = z.strictObject({ version: z.literal(2), root: node })
export const compositionSchema = z.toJSONSchema(spec, { reused: 'ref' })
export type CompositionSpec = z.infer<typeof spec>

export function parseCompositionValue(value: unknown): CompositionSpec | null {
  const pending: [unknown, number][] = [[value, 0]]
  let count = 0
  while (pending.length) {
    const [entry, depth] = pending.pop()!
    if (++count > 2048 || depth > 24) return null
    if (entry && typeof entry === 'object') {
      for (const child of Object.values(entry)) pending.push([child, depth + 1])
    }
  }
  const result = spec.safeParse(value)
  if (!result.success) return null
  const controlIds = new Set<string>()
  const radios = new Map<string, { values: Set<string>; checked: boolean }>()
  function valid(item: UiNode): boolean {
    if ('id' in item && item.id !== undefined) {
      if (controlIds.has(item.id)) return false
      controlIds.add(item.id)
    }
    if (item.type === 'AvatarStack') {
      for (const avatar of item.avatars) {
        if (!avatar.id) continue
        if (controlIds.has(avatar.id)) return false
        controlIds.add(avatar.id)
      }
    }
    if ('options' in item && new Set(item.options.map(o => o.id)).size !== item.options.length) return false
    if (item.type === 'Choice' && item.options.some(option => option.id === item.id)) return false
    if (item.type === 'RadioInput') {
      const group = radios.get(item.name) ?? { values: new Set<string>(), checked: false }
      if (group.values.has(item.value) || (group.checked && item.defaultChecked)) return false
      group.values.add(item.value)
      group.checked ||= Boolean(item.defaultChecked)
      radios.set(item.name, group)
    }
    if ('defaultValue' in item && typeof item.defaultValue === 'string' &&
      item.type === 'SegmentedControl' && !item.options.some(o => o.id === item.defaultValue && !o.disabled)) return false
    if (item.type === 'Slider' && (item.max <= item.min ||
      (item.defaultValue !== undefined && (item.defaultValue < item.min || item.defaultValue > item.max)))) return false
    if (item.type === 'Form' && (item.fields.some(field => field.id === item.id) ||
      new Set(item.fields.map(field => field.id)).size !== item.fields.length)) return false
    if (item.type === 'Table') return new Set(item.columns.map(col => col.id)).size === item.columns.length &&
      new Set(item.rows.map(row => row.id)).size === item.rows.length && item.rows.every(row => row.cells.length === item.columns.length)
    if (item.type === 'Tabs') return new Set(item.items.map(tab => tab.id)).size === item.items.length &&
      (item.defaultValue === undefined || item.items.some(tab => tab.id === item.defaultValue && !tab.disabled)) &&
      item.items.every(tab => tab.children.every(valid))
    if (item.type === 'GridCard') return item.rows.every(row => row.every(valid))
    return !('children' in item) || item.children.every(valid)
  }
  return valid(result.data.root) && [...radios.keys()].every(name => !controlIds.has(name)) ? result.data : null
}

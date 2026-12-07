import { useState, type FormEvent, type ReactNode } from 'react'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Input } from '@base-ui/react/input'
import { twMerge } from 'tailwind-merge'
import { Composition, type ActionResult } from './composition.js'
import {
  parseSpec, type TextSpec, type MetricsSpec, type PlanSpec, type ChartSpec,
  type ChoiceSpec, type FormSpec, type ContentSpec,
} from './schema.js'

export * from './schema.js'
export * from './controls.js'

type Slots<S extends string> = { className?: string; classNames?: Partial<Record<'root' | S, string>> }
type Props<T, S extends string = never> = Omit<T, 'type'> & Slots<S>
type ChoiceResult = { type: 'Choice'; id: string; optionId: string }
type FormResult = { type: 'Form'; id: string; values: Record<string, string> }
export type SubmitResult = ChoiceResult | FormResult | ActionResult

function slot<S extends string>(props: Slots<S>, name: 'root' | S) {
  return {
    'data-slot': name,
    className: twMerge(props.classNames?.[name], name === 'root' ? props.className : undefined),
  }
}

type LayoutProps = Slots<never> & { children?: ReactNode }

export function Image({ src, alt, ratio = 'square', fit = 'cover', ...props }: Props<Extract<
  import('./ui-schema.js').UiNode, { type: 'Image' }
>>) {
  return <img {...slot(props, 'root')} data-mini-ui="Image" data-ratio={ratio} data-fit={fit}
    src={src} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
}

type AvatarProps = Slots<never> & {
  label: string
  src?: string
  shape?: 'round' | 'square' | 'hexagon'
  size?: 24 | 32
  selected?: boolean
  onClick?: () => void
}

export function Avatar({ label, src, shape = 'round', size = 32, selected, onClick, ...props }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const initials = label.trim().split(/\s+/u).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase()
  const attributes = { 'data-mini-ui': 'Avatar', 'data-shape': shape, 'data-size': size, 'aria-label': label, ...slot(props, 'root') }
  const content = <span aria-hidden="true">
      {src && src !== failedSrc ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailedSrc(src)} /> : initials || '?'}
  </span>
  return onClick
    ? <button {...attributes} type="button" aria-pressed={selected} onClick={onClick}>{content}</button>
    : <span {...attributes} role="img">{content}</span>
}

export function AvatarStack({ label, avatars, ...props }: Slots<never> & {
  label: string
  avatars: readonly AvatarProps[]
}) {
  return <div data-mini-ui="AvatarStack" role="group" aria-label={label} {...slot(props, 'root')}>
    {avatars.map((avatar, index) => <Avatar key={index} {...avatar} />)}
  </div>
}

export function Row(props: LayoutProps) {
  return <div data-mini-ui="Row" {...slot(props, 'root')}>{props.children}</div>
}

export function Col(props: LayoutProps) {
  return <div data-mini-ui="Col" {...slot(props, 'root')}>{props.children}</div>
}

type CardProps = Slots<'title' | 'body'> & { title?: string; header?: 'inside' | 'outside' }

function CardFrame(props: CardProps & { children?: ReactNode; grid?: boolean }) {
  const Container = props.title ? 'section' : 'div'
  return <Container data-mini-ui="Card" data-layout={props.grid ? 'grid' : undefined}
    data-header={props.title ? props.header ?? 'inside' : undefined} {...slot(props, 'root')}>
    {props.title && <h2 {...slot(props, 'title')}>{props.title}</h2>}
    <div {...slot(props, 'body')}>{props.children}</div>
  </Container>
}

export function Card(props: CardProps & { children?: ReactNode }) {
  return <CardFrame {...props} />
}

export function GridCard({ rows, ...props }: CardProps & { rows: readonly (readonly ReactNode[])[] }) {
  const columns = Math.max(1, ...rows.map(row => row.length))
  const gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`
  return <CardFrame {...props} grid>
    {rows.filter(row => row.length > 0).map((row, i) =>
      <div key={i} data-slot="grid-row" style={{ gridTemplateColumns }}>
        {Array.from({ length: columns }, (_, j) => <div key={j} data-slot="grid-cell">{row[j]}</div>)}
      </div>,
    )}
  </CardFrame>
}

export function Table({ caption, columns, rows, ...props }: Slots<never> & {
  caption: string
  columns: readonly { id: string; label: string }[]
  rows: readonly { id: string; cells: Readonly<Record<string, ReactNode>> }[]
}) {
  return <div data-mini-ui="Table" {...slot(props, 'root')}>
    <table>
      <caption>{caption}</caption>
      <thead><tr>{columns.map(({ id, label }) => <th key={id} scope="col">{label}</th>)}</tr></thead>
      <tbody>{rows.map(row =>
        <tr key={row.id}>{columns.map(({ id }) => <td key={id}>{row.cells[id]}</td>)}</tr>,
      )}</tbody>
    </table>
  </div>
}

export function List(props: Slots<never> & { children?: ReactNode; label?: string }) {
  return <ul data-mini-ui="List" role="list" aria-label={props.label} {...slot(props, 'root')}>{props.children}</ul>
}

export function ListItem({ title, description, metadata, ...props }: Slots<never> & {
  title: ReactNode
  description?: ReactNode
  metadata?: readonly { label: string; value: ReactNode }[]
}) {
  return <li data-mini-ui="ListItem" {...slot(props, 'root')}>
    <strong>{title}</strong>
    {description != null && <p>{description}</p>}
    {metadata && metadata.length > 0 && <dl>
      {metadata.map(({ label, value }, i) => <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>}
  </li>
}

export function Text(props: Props<TextSpec>) {
  return <p data-mini-ui="Text" data-variant={props.variant ?? 'body'} {...slot(props, 'root')}>{props.text}</p>
}

export function Metrics(props: Props<MetricsSpec, 'item' | 'label' | 'value'>) {
  return <dl data-mini-ui="Metrics" {...slot(props, 'root')}>{props.items.map(({ label, value }, i) =>
    <div key={i} {...slot(props, 'item')}><dt {...slot(props, 'label')}>{label}</dt><dd {...slot(props, 'value')}>{value}</dd></div>,
  )}</dl>
}

export function Plan(props: Props<PlanSpec, 'step' | 'status'>) {
  return <ol data-mini-ui="Plan" {...slot(props, 'root')}>{props.steps.map(({ label, status }, i) =>
    <li key={i} {...slot(props, 'step')}>{label} <span {...slot(props, 'status')}>{status}</span></li>,
  )}</ol>
}

export function Chart(props: Props<ChartSpec, 'label' | 'plot' | 'summary'>) {
  const maximum = Math.max(1, ...props.points.map(({ value }) => value))
  const width = 240 / Math.max(1, props.points.length)
  const height = (value: number) => value / maximum * 76
  const coordinates = props.points.map(({ value }, i) => [width * (i + 0.5), 84 - height(value)] as const)
  return <figure data-mini-ui="Chart" {...slot(props, 'root')}>
    <figcaption {...slot(props, 'label')}>{props.label}</figcaption>
    <svg viewBox="0 0 240 88" aria-hidden="true" {...slot(props, 'plot')}>
      {props.variant === 'bar' ? coordinates.map(([x, y], i) =>
        <rect key={i} x={x - width / 3} y={y} width={width * 2 / 3} height={84 - y} rx={2} fill="currentColor" />,
      ) : <><polyline fill="none" stroke="currentColor" strokeWidth="2" points={coordinates.map((point) => point.join(',')).join(' ')} />
        {coordinates.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} fill="currentColor" />)}
      </>}
    </svg>
    <ul {...slot(props, 'summary')}>{props.points.map(({ label, value }, i) => <li key={i}>{label}: {value}</li>)}</ul>
  </figure>
}

export function Choice(props: Props<ChoiceSpec, 'group' | 'option' | 'indicator' | 'submit'> & { onSubmit?: (result: ChoiceResult) => void }) {
  const [selected, setSelected] = useState('')
  const valid = props.options.some(({ id, disabled }) => id === selected && !disabled)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (valid) props.onSubmit?.({ type: 'Choice', id: props.id, optionId: selected })
  }
  return <form data-mini-ui="Choice" {...slot(props, 'root')} onSubmit={submit}>
    <RadioGroup aria-label={props.label} value={selected} onValueChange={(value) => setSelected(String(value))} {...slot(props, 'group')}>
      <p>{props.label}</p>
      {props.options.map(({ id, label, disabled }) => <label key={id} {...slot(props, 'option')}>
        <Radio.Root value={id} disabled={disabled} {...slot(props, 'indicator')}><Radio.Indicator aria-hidden="true" data-slot="radio-dot" /></Radio.Root>
        {label}
      </label>)}
    </RadioGroup>
    <button type="submit" disabled={!valid} {...slot(props, 'submit')}>{props.submitLabel ?? 'Submit'}</button>
  </form>
}

export const MAX_FIELD_LENGTH = 240

export function Form(props: Props<FormSpec, 'group' | 'label' | 'input' | 'submit'> & { onSubmit?: (result: FormResult) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const entries = props.fields.map(({ id }) => [id, String(data.get(id) ?? '')] as const)
    if (entries.some(([, value], i) => value.length > MAX_FIELD_LENGTH || (props.fields[i].required && !value.trim()))) return
    props.onSubmit?.({ type: 'Form', id: props.id, values: Object.fromEntries(entries) })
  }
  return <form data-mini-ui="Form" {...slot(props, 'root')} onSubmit={submit}>
    <fieldset {...slot(props, 'group')}>
      <legend>{props.label}</legend>
      {props.fields.map(({ id, label, required }) => <label key={id} {...slot(props, 'label')}>{label}
        <Input type="text" name={id} required={required} pattern={required ? String.raw`.*\S.*` : undefined}
          maxLength={MAX_FIELD_LENGTH} {...slot(props, 'input')} />
      </label>)}
    </fieldset>
    <button type="submit" {...slot(props, 'submit')}>{props.submitLabel ?? 'Submit'}</button>
  </form>
}

export const registry = Object.freeze({ Card, Text, Metrics, Plan, Chart, Choice, Form })

function content(item: ContentSpec, key: number) {
  switch (item.type) {
    case 'Text': return <registry.Text key={key} {...item} />
    case 'Metrics': return <registry.Metrics key={key} {...item} />
    case 'Plan': return <registry.Plan key={key} {...item} />
    case 'Chart': return <registry.Chart key={key} {...item} />
  }
}

export function SpecRenderer({ source, onSubmit, fallback = null }: {
  source: string
  onSubmit?: (result: SubmitResult) => void
  fallback?: ReactNode
}) {
  const result = parseSpec(source)
  if (!result.ok) return <>{fallback}</>
  if (result.spec.version === 2) return <Composition key={source} root={result.spec.root} onSubmit={onSubmit} />
  const { title, content: items, action } = result.spec.card
  return <registry.Card title={title} key={source}>
    {items.map(content)}
    {action?.type === 'Choice' && <registry.Choice {...action} onSubmit={onSubmit} />}
    {action?.type === 'Form' && <registry.Form {...action} onSubmit={onSubmit} />}
  </registry.Card>
}

import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { Plus, Search, Settings, Check, X, ArrowRight, Info, Calendar, Download, ExternalLink } from 'lucide-react'
import {
  Avatar, AvatarStack, Image, Card, Row, Col, GridCard, Table, List, ListItem, Text, Metrics, Plan, Chart, Choice, Form,
  type SubmitResult,
} from './index.js'
import {
  Button, IconButton, ButtonGroup, Dropdown, Popover, SegmentedControl, Typography, Link,
  Tabs, TextInput, Textarea, Slider, Toggle, Checkbox, RadioInput,
} from './controls.js'
import type { UiNode } from './ui-schema.js'

const icons = { plus: Plus, search: Search, settings: Settings, check: Check, x: X, 'arrow-right': ArrowRight,
  info: Info, calendar: Calendar, download: Download, 'external-link': ExternalLink }
type Value = string | number | boolean
export type ActionResult = { type: 'Action'; id: string; values: Record<string, Value> }

export function Composition({ root, onSubmit }: { root: UiNode; onSubmit?: (result: SubmitResult) => void }) {
  const instance = useId()
  const [values, setValues] = useState<Record<string, Value>>({})
  const change = (id: string, value: Value) => setValues(previous => ({ ...previous, [id]: value }))
  const read = (id: string) => Object.hasOwn(values, id) ? values[id] : undefined
  const send = (id: string) => onSubmit?.({ type: 'Action', id, values })
  const selectableAvatar = ({ id, ...avatar }: { id?: string } & Omit<ComponentProps<typeof Avatar>, 'onClick' | 'selected'>) =>
    id ? { ...avatar, selected: read(id) === true, onClick: () => change(id, read(id) !== true) } : avatar
  const many = (nodes: UiNode[]) => nodes.map(render)
  const glyph = (name: keyof typeof icons) => {
    const Icon = icons[name]
    return <Icon size={16} aria-hidden="true" />
  }

  function render(node: UiNode, key = 0): ReactNode {
    switch (node.type) {
      case 'Image': return <Image key={key} src={node.src} alt={node.alt} ratio={node.ratio} fit={node.fit} />
      case 'Avatar': return <Avatar key={key} {...selectableAvatar({ id: node.id, label: node.label, shape: node.shape, size: node.size })} />
      case 'AvatarStack': return <AvatarStack key={key} label={node.label} avatars={node.avatars.map(selectableAvatar)} />
      case 'Row': return <Row key={key}>{many(node.children)}</Row>
      case 'Col': return <Col key={key}>{many(node.children)}</Col>
      case 'Card': return <Card key={key} title={node.title} header={node.header}>{many(node.children)}</Card>
      case 'GridCard': return <GridCard key={key} title={node.title} header={node.header} rows={node.rows.map(many)} />
      case 'Table': return <Table key={key} caption={node.caption} columns={node.columns} rows={node.rows.map(row => ({
        id: row.id, cells: Object.fromEntries(node.columns.map((col, i) => [col.id, row.cells[i]])),
      }))} />
      case 'List': return <List key={key} label={node.label}>{many(node.children)}</List>
      case 'ListItem': return <ListItem key={key} title={node.title} description={node.description} metadata={node.metadata} />
      case 'Typography': return <Typography key={key} as={node.as} size={node.size} muted={node.muted}>{node.text}</Typography>
      case 'Text': return <Text key={key} text={node.text} variant={node.variant} />
      case 'Metrics': return <Metrics key={key} items={node.items} />
      case 'Plan': return <Plan key={key} steps={node.steps} />
      case 'Chart': return <Chart key={key} label={node.label} variant={node.variant} points={node.points} />
      case 'Choice': return <Choice key={key} id={node.id} label={node.label} options={node.options} submitLabel={node.submitLabel} onSubmit={onSubmit} />
      case 'Form': return <Form key={key} id={node.id} label={node.label} fields={node.fields} submitLabel={node.submitLabel} onSubmit={onSubmit} />
      case 'Button': return <Button key={key} variant={node.variant} size={node.size} disabled={node.disabled || !onSubmit}
        onClick={() => send(node.id)}>{node.icon && glyph(node.icon)}{node.label}</Button>
      case 'IconButton': return <IconButton key={key} label={node.label} variant={node.variant} size={node.size}
        disabled={node.disabled || !onSubmit} onClick={() => send(node.id)}>{glyph(node.icon)}</IconButton>
      case 'Icon': return <span key={key}>{glyph(node.icon)}</span>
      case 'ButtonGroup': return <ButtonGroup key={key} label={node.label}>{many(node.children)}</ButtonGroup>
      case 'Link': return <Link key={key} href={node.href} underline={node.underline} target="_blank" rel="noopener noreferrer">{node.label}</Link>
      case 'Dropdown': return <Dropdown key={key} label={node.label} options={node.options} onSelect={id => change(node.id, id)} />
      case 'Popover': return <Popover key={key} label={node.label} title={node.title}>{many(node.children)}</Popover>
      case 'Tabs': return <Tabs key={key} label={node.label} defaultValue={node.defaultValue} items={node.items.map(item => ({
        id: item.id, label: item.label, disabled: item.disabled, content: many(item.children),
      }))} />
      case 'SegmentedControl': return <SegmentedControl key={key} label={node.label} options={node.options}
        value={String(read(node.id) ?? node.defaultValue ?? node.options.find(option => !option.disabled)?.id ?? '')}
        onValueChange={value => change(node.id, value)} />
      case 'TextInput':
      case 'Textarea': {
        const Input = node.type === 'TextInput' ? TextInput : Textarea
        return <Input key={key} label={node.label} disabled={node.disabled}
          placeholder={node.placeholder} value={String(read(node.id) ?? node.defaultValue ?? '')} maxLength={240}
          {...(node.type === 'Textarea' ? { rows: node.rows } : {})} onChange={event => change(node.id, event.currentTarget.value)} />
      }
      case 'Slider': return <Slider key={key} label={node.label} disabled={node.disabled} min={node.min} max={node.max}
        step={node.step} value={Number(read(node.id) ?? node.defaultValue ?? (node.min + node.max) / 2)}
        onChange={event => change(node.id, event.currentTarget.valueAsNumber)} />
      case 'Toggle':
      case 'Checkbox': {
        const Input = node.type === 'Toggle' ? Toggle : Checkbox
        return <Input key={key} label={node.label} disabled={node.disabled}
          checked={Boolean(read(node.id) ?? node.defaultChecked)} onChange={event => change(node.id, event.currentTarget.checked)} />
      }
      case 'RadioInput': return <RadioInput key={key} label={node.label} name={`${instance}-${node.name}`} value={node.value}
        disabled={node.disabled}
        checked={read(node.name) === undefined ? Boolean(node.defaultChecked) : read(node.name) === node.value}
        onChange={() => change(node.name, node.value)} />
    }
  }
  return <>{render(root)}</>
}

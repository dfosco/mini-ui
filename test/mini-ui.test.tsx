import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Card, MAX_SPEC_BYTES, parseSpec, SpecRenderer } from '../src/index.js'
import dashboard from '../.agents/skills/mini-ui/examples/release-dashboard.json'
import preferences from '../.agents/skills/mini-ui/examples/preferences.json'
import decision from '../.agents/skills/mini-ui/examples/decision-and-help.json'

test('renders the skill examples and only sends changed values after explicit submit', async () => {
  const submit = vi.fn()
  const user = userEvent.setup()
  const { rerender } = render(<SpecRenderer source={JSON.stringify(dashboard)} />)
  expect(screen.getByRole('table', { name: 'Owners' })).toBeVisible()
  expect(screen.getByRole('list', { name: 'Follow-ups' })).toBeVisible()
  expect(screen.getByRole('group', { name: 'Release team' }).querySelectorAll('[data-mini-ui="Avatar"]')).toHaveLength(3)
  rerender(<SpecRenderer source={JSON.stringify(decision)} onSubmit={submit} />)
  expect(screen.getByRole('button', { name: 'Inspect details' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Confirm rollout' })).toBeDisabled()
  rerender(<SpecRenderer source={JSON.stringify(preferences)} onSubmit={submit} />)
  await user.clear(screen.getByRole('textbox', { name: 'Project name' }))
  await user.type(screen.getByRole('textbox', { name: 'Project name' }), 'Studio')
  await user.click(screen.getByRole('tab', { name: 'Notifications' }))
  await user.click(screen.getByRole('checkbox', { name: 'Include drafts' }))
  expect(submit).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Apply changes' }))
  expect(submit).toHaveBeenCalledExactlyOnceWith({ type: 'Action', id: 'save', values: { projectName: 'Studio', drafts: true } })
})

test('rejects unsafe props, URI schemes, ambiguous IDs and deeply nested composition', () => {
  const forbidden = [
    { type: 'Text', text: 'Unsafe', className: 'hidden' },
    { type: 'Link', label: 'Unsafe', href: 'javascript:alert(1)' },
    { type: 'Link', label: 'Unsafe', href: 'https://trusted.example@other.example' },
    { type: 'Slider', id: 'volume', label: 'Volume', min: 50, max: 10 },
    { type: 'Row', children: [0, 1].map(() => ({ type: 'Button', label: 'Save', id: 'save' })) },
    Array.from({ length: 20 }).reduce<unknown>(child => ({ type: 'Row', children: [child] }), { type: 'Text', text: 'Deep' }),
  ]
  for (const root of forbidden) expect(parseSpec(JSON.stringify({ version: 2, root }))).toEqual({ ok: false, reason: 'schema' })
})

const choice = {
  type: 'Choice', id: 'decision', label: 'Decision',
  options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }],
}
const form = { type: 'Form', id: 'feedback', label: 'Feedback', fields: [{ id: 'note', label: 'Note', required: true }] }
test('renders accessible images in separate grid cells and rejects non-HTTPS sources', () => {
  const image = { type: 'Image', src: 'https://example.com/portrait.png', alt: 'Portrait', ratio: 'portrait', fit: 'contain' }
  const gallery = (src: string) => JSON.stringify({ version: 2, root: {
    type: 'GridCard', rows: [[{ ...image, src }, { ...image, alt: 'Second portrait' }]],
  } })
  expect(parseSpec(gallery('data:image/svg+xml,test')).ok).toBe(false)
  render(<SpecRenderer source={gallery(image.src)} />)
  const portrait = screen.getByRole('img', { name: 'Portrait' })
  expect(portrait).toHaveAttribute('src', image.src)
  expect(portrait).toHaveAttribute('data-fit', 'contain')
  expect(portrait.closest('[data-slot="grid-cell"]')).not.toBe(screen.getByRole('img', { name: 'Second portrait' }).closest('[data-slot="grid-cell"]'))
})
test('avatar selection works by keyboard without submitting', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn()
  render(<SpecRenderer source={JSON.stringify({ version: 2, root: { type: 'Row', children: [
    { type: 'AvatarStack', label: 'Team', avatars: [{ label: 'Avery', id: 'avery' }, { label: 'Jordan' }] },
    { type: 'Button', id: 'save', label: 'Save' },
  ] } })} onSubmit={onSubmit} />)
  await user.tab()
  await user.keyboard('[Space]')
  expect(screen.getByRole('button', { name: 'Avery', pressed: true })).toHaveFocus()
  expect(screen.getByRole('img', { name: 'Jordan' })).toBeVisible()
  expect(onSubmit).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ type: 'Action', id: 'save', values: { avery: true } })
})
const spec = (action: unknown = choice, content: unknown[] = []) =>
  JSON.stringify({ version: 1, card: { type: 'Card', title: 'Review', content, action } })

test('renders ordered catalog content and treats markup as literal text', () => {
  const markup = '<img src=x onerror=alert(1)>'
  const { container } = render(<SpecRenderer source={spec(choice, [
    { type: 'Text', text: markup },
    { type: 'Metrics', items: [{ label: 'Total', value: '10' }] },
    { type: 'Plan', steps: [{ label: 'Review docs', status: 'pending' }] },
    { type: 'Chart', variant: 'bar', label: 'Series', points: [{ label: 'A', value: 2 }] },
    { type: 'Chart', variant: 'line', label: 'Trend', points: [{ label: 'A', value: 2 }] },
  ])} />)
  expect([...container.querySelectorAll('[data-mini-ui]')].map((node) => node.getAttribute('data-mini-ui')))
    .toEqual(['Card', 'Text', 'Metrics', 'Plan', 'Chart', 'Chart', 'Choice'])
  expect(screen.getByText(markup).tagName).toBe('P')
  expect(container.querySelector('img')).toBeNull()
  expect(container.querySelector('svg rect')).not.toBeNull()
  expect(container.querySelector('svg polyline')).not.toBeNull()
})

test('rejects malformed, oversized, unregistered, executable and ambiguous specs', () => {
  for (const [source, reason] of [
    ['{', 'json'],
    [' '.repeat(MAX_SPEC_BYTES + 1), 'size'],
    ['é'.repeat(MAX_SPEC_BYTES / 2 + 1), 'size'],
    [spec().replace('"version":1', '"version":2'), 'schema'],
    [spec(choice, [{ type: 'Widget' }]), 'schema'],
    [spec({ ...choice, classNames: { root: 'evil' } }), 'schema'],
    [spec(choice, [{ type: 'Text', text: 'x', onClick: 'alert(1)' }]), 'schema'],
    [spec(choice, [{ type: 'Text', text: 'x', style: {} }]), 'schema'],
    [spec(choice, [{ type: 'Chart', variant: 'line', label: 'A', points: Array.from({ length: 25 }, () => ({ label: 'A', value: 1 })) }]), 'schema'],
    [spec({ ...choice, options: [choice.options[0], choice.options[0]] }), 'duplicate-id'],
    [spec({ ...form, fields: [{ id: form.id, label: 'Duplicate' }] }), 'duplicate-id'],
  ] as const) {
    expect(parseSpec(source)).toEqual({ ok: false, reason })
  }
  render(<SpecRenderer source={spec(choice, [{ type: 'Widget' }])} fallback="Unavailable" />)
  expect(screen.getByText('Unavailable')).toBeVisible()
  expect(screen.queryByRole('heading', { name: 'Review' })).toBeNull()
})

test('trusted direct imports apply named slots and merge root classes', () => {
  const { container } = render(<Card title="Direct" className="p-3" classNames={{ root: 'p-2', title: 'proof-title' }} />)
  expect(container.firstElementChild).toHaveClass('p-3')
  expect(container.firstElementChild).not.toHaveClass('p-2')
  expect(screen.getByRole('heading')).toHaveClass('proof-title')
})

test('Choice selection and keyboard navigation do not submit; button activation emits once', async () => {
  const onSubmit = vi.fn()
  const user = userEvent.setup()
  render(<SpecRenderer source={spec()} onSubmit={onSubmit} />)
  const button = screen.getByRole('button', { name: 'Submit' })
  expect(button).toBeDisabled()
  await user.tab()
  expect(screen.getByRole('radio', { name: 'Yes' })).toHaveFocus()
  await user.keyboard('[Space][ArrowDown]')
  expect(screen.getByRole('radio', { name: 'No' })).toBeChecked()
  expect(onSubmit).not.toHaveBeenCalled()
  await user.tab()
  expect(button).toHaveFocus()
  await user.keyboard('[Enter]')
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ type: 'Choice', id: 'decision', optionId: 'no' })
})

test('Form rejects blank text and submits exactly one typed result with keyboard', async () => {
  const onSubmit = vi.fn()
  const user = userEvent.setup()
  render(<SpecRenderer source={spec(form)} onSubmit={onSubmit} />)
  const input = screen.getByRole('textbox', { name: 'Note' })
  await user.tab()
  expect(input).toHaveFocus()
  await user.keyboard('   ')
  fireEvent.submit(input.closest('form')!)
  expect(onSubmit).not.toHaveBeenCalled()
  await user.clear(input)
  await user.keyboard('Looks good')
  expect(onSubmit).not.toHaveBeenCalled()
  await user.tab()
  await user.keyboard('[Enter]')
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ type: 'Form', id: 'feedback', values: { note: 'Looks good' } })
})

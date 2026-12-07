import { type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { Menu } from '@base-ui/react/menu'
import { Popover as BasePopover } from '@base-ui/react/popover'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Tabs as BaseTabs } from '@base-ui/react/tabs'

type Variant = 'primary' | 'secondary' | 'invisible'
type ButtonProps = ComponentPropsWithoutRef<'button'> & { variant?: Variant; size?: 'small' | 'medium' }

export function Button({ variant = 'secondary', size = 'medium', type = 'button', ...props }: ButtonProps) {
  return <button data-mini-ui="Button" data-variant={variant} data-size={size} type={type} {...props} />
}

export function IconButton({ label, children, ...props }: Omit<ButtonProps, 'aria-label'> & { label: string }) {
  return <Button {...props} aria-label={label} data-icon-only=""><span aria-hidden="true">{children}</span></Button>
}

export function ButtonGroup({ label, children }: { label: string; children: ReactNode }) {
  return <div data-mini-ui="ButtonGroup" role="group" aria-label={label}>{children}</div>
}

type Option = { id: string; label: string; disabled?: boolean }

export function Dropdown({ label, options, onSelect }: {
  label: string; options: readonly Option[]; onSelect: (id: string) => void
}) {
  return <Menu.Root>
    <Menu.Trigger render={<Button />}>{label}</Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner sideOffset={6} data-mini-ui="Positioner">
        <Menu.Popup data-mini-ui="Dropdown">
          {options.map(({ id, label, disabled }) =>
            <Menu.Item key={id} disabled={disabled} onClick={() => onSelect(id)}>{label}</Menu.Item>,
          )}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
}

export function Popover({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return <BasePopover.Root>
    <BasePopover.Trigger render={<Button />}>{label}</BasePopover.Trigger>
    <BasePopover.Portal>
      <BasePopover.Positioner sideOffset={6} data-mini-ui="Positioner">
        <BasePopover.Popup data-mini-ui="Popover">
          <BasePopover.Title>{title}</BasePopover.Title>
          {children}
          <BasePopover.Close render={<Button variant="invisible" />}>Close</BasePopover.Close>
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  </BasePopover.Root>
}

export function SegmentedControl({ label, options, value, onValueChange }: {
  label: string; options: readonly Option[]; value: string; onValueChange: (value: string) => void
}) {
  return <RadioGroup data-mini-ui="SegmentedControl" aria-label={label} value={value}
    onValueChange={(next) => onValueChange(String(next))}>
    {options.map(({ id, label, disabled }) =>
      <Radio.Root key={id} value={id} disabled={disabled} nativeButton render={<button type="button" />}>{label}</Radio.Root>,
    )}
  </RadioGroup>
}

export function Typography({ as: Element = 'p', children, className, size, muted }: {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'strong' | 'em'; children: ReactNode; className?: string
  size?: 'small' | 'medium' | 'large'; muted?: boolean
}) {
  return <Element data-mini-ui="Typography" data-size={Element === 'p' ? size ?? 'medium' : undefined}
    data-muted={muted ? '' : undefined} className={className}>{children}</Element>
}

export function Link({ underline = 'always', ...props }: ComponentPropsWithoutRef<'a'> & {
  href: string; underline?: 'always' | 'hover'
}) {
  return <a {...props} data-mini-ui="Link" data-underline={underline} />
}

export function Tabs({ label, items, defaultValue }: {
  label: string; items: readonly (Option & { content: ReactNode })[]; defaultValue?: string
}) {
  return <BaseTabs.Root data-mini-ui="Tabs" defaultValue={defaultValue ?? items.find(item => !item.disabled)?.id ?? null}>
    <BaseTabs.List aria-label={label}>
      {items.map(({ id, label, disabled }) =>
        <BaseTabs.Tab key={id} value={id} disabled={disabled}>{label}</BaseTabs.Tab>,
      )}
    </BaseTabs.List>
    {items.map(({ id, content }) => <BaseTabs.Panel key={id} value={id}>{content}</BaseTabs.Panel>)}
  </BaseTabs.Root>
}

type InputProps = Omit<ComponentPropsWithoutRef<'input'>, 'type'> & { label: string }

function LabeledInput({ label, kind, type, ...props }: InputProps & {
  kind: 'text' | 'slider' | 'toggle' | 'checkbox' | 'radio'; type: 'text' | 'range' | 'checkbox' | 'radio'
}) {
  return <label data-mini-ui="Input" data-kind={kind}>
    <input {...props} type={type} role={kind === 'toggle' ? 'switch' : undefined} />
    <span>{label}</span>
  </label>
}

export function TextInput(props: InputProps) { return <LabeledInput {...props} kind="text" type="text" /> }
export function Slider(props: InputProps) { return <LabeledInput {...props} kind="slider" type="range" /> }
export function Toggle(props: InputProps) { return <LabeledInput {...props} kind="toggle" type="checkbox" /> }
export function Checkbox(props: InputProps) { return <LabeledInput {...props} kind="checkbox" type="checkbox" /> }
export function RadioInput(props: InputProps & { name: string }) { return <LabeledInput {...props} kind="radio" type="radio" /> }

export function Textarea({ label, rows = 3, ...props }: ComponentPropsWithoutRef<'textarea'> & { label: string }) {
  return <label data-mini-ui="Input" data-kind="textarea">
    <span>{label}</span>
    <textarea {...props} rows={rows} />
  </label>
}

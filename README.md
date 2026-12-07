# mini-ui

mini-ui is a React component library and a bounded JSON-to-UI renderer. It does not depend on Hypercanvas, Paseo, an agent SDK, or a particular chat transport.

From this checkout, run `npm ci`, `npm test`, and `npm pack`. Install the resulting `dfosco-mini-ui-0.1.0.tgz` in a React host. No Tailwind setup is required in the host.

```tsx
import { Card, SpecRenderer } from '@dfosco/mini-ui'
import '@dfosco/mini-ui/styles.css'

const source = JSON.stringify({
  version: 2,
  root: { type: 'Button', id: 'dismiss', label: 'Dismiss' },
})

export function Notice({ onDismiss }: { onDismiss: () => void }) {
  return (
    <Card title="Notice">
      <SpecRenderer
        source={source}
        fallback={<p>Invalid interface</p>}
        onSubmit={result => { if (result.id === 'dismiss') onDismiss() }}
      />
    </Card>
  )
}
```

Import components directly from `@dfosco/mini-ui` or pass a JSON string to `SpecRenderer`. Both paths use the same components. Import `@dfosco/mini-ui/styles.css` once in each web host; it contains scoped styles and no Tailwind reset. Host themes can set `--hc-color-foreground`, `--hc-color-foreground-muted`, `--hc-color-background`, and `--hc-color-background-muted`.

`@dfosco/mini-ui/schema` exports `schema` for v1, `compositionSchema` for the recursive v2 wire format, and `parseSpec` for validation without importing React. `SpecRenderer` accepts either version. Pass raw JSON, not its Markdown fence. The host owns the fallback and handles typed submit results; changing a control alone does not submit. Direct React callers can override named slots with `classNames`; JSON authors cannot supply CSS or callbacks. Copy the complete [mini-ui authoring skill folder](.agents/skills/mini-ui/) into your agent's skill directory so its component reference and examples stay together.

Choice and Form use scoped Tailwind recipes adapted from the [Base UI v1.9.0 docs demos](https://github.com/mui/base-ui/tree/v1.9.0/docs/src/app/(docs)/react/components) for Radio Group, Input, and Button. The upstream MIT notice is in `LICENSE.base-ui`.

For direct React layouts, use `Card` with or without a `title`, and nest `Row` and `Col` as needed. Each Card provides its own 16px inset; Row and Col only space their immediate children (12px gap, no padding). Rows wrap, and direct layout children share available row width. These layout primitives do not change the `hc:ui` v1 schema.

Use `header="outside"` to move a card title above the outline. `GridCard` also accepts `header="inside"` (the default, with a full-width header divider) or `"outside"`. Pass `rows` as arrays of React nodes; columns align across rows and each cell owns its padding.

Use `Table` for tabular data. It renders a native table with a visible `caption`, scoped headers from `columns`, and `rows` whose `cells` are keyed by column ID. Use `List` to group `ListItem`s in a bordered, semantic list. Each item owns its padding and can show a title, small description, and `{ label, value }` metadata. Consecutive items share a single divider.

Direct React controls include `Button` and `IconButton` (`primary`, `secondary`, and `invisible`), `ButtonGroup`, `Dropdown` for menu actions, `Popover`, and controlled `SegmentedControl`. Supply an accessible `label` to every `IconButton`. Import named Lucide icons from `@dfosco/mini-ui/icons`. `Typography` renders semantic `h1`–`h4`, `p`, `strong`, and `em` elements.

`Tabs` takes a labelled list of `{ id, label, content, disabled? }` items. `TextInput`, `Textarea`, `Slider`, `Toggle`, `Checkbox`, and `RadioInput` take visible labels and standard native form props. Give related `RadioInput`s the same `name`. Place `Button` or `IconButton` directly in `ButtonGroup` to get joined borders with single-width dividers and no padded container.

Body `Typography` supports `size="small"`, `"medium"` (default), or `"large"` and a `muted` prop. `Link` takes standard anchor props and `underline="always"` (default) or `underline="hover"` (also underlines on keyboard focus).

`Button` and `IconButton` accept `size="small"` (28px tall) or `size="medium"` (36px, default), independently of their visual variant. Secondary buttons use the muted surface color.

## Chat integration

Supply the exported JSON Schema when prompting a model. The skill uses `hc:ui` fences by convention. The host decides where to recognize them, strips the fence after it closes, and passes its body to `SpecRenderer`. Keep ordinary Markdown and other host protocols separate.

An explicit submit calls `onSubmit` with a typed result. mini-ui does not send a message or execute an action. The host decides what to do with the result, including whether to send it into the originating conversation.

## Design Notebook

Open the [Design Notebook](notebook/) in Hypercanvas for an interactive document
with editable JSON, live rendering, validation feedback, and submitted actions.

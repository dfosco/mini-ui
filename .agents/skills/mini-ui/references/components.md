# mini-ui v2 node reference

Every node has `type`. Listed required fields are mandatory; `?` indicates optional fields.

| Node | Fields |
|---|---|
| `Card` | `children`, `title?`, `header?` (`inside`, `outside`) |
| `Row`, `Col` | `children` |
| `GridCard` | `rows` (arrays of nodes), `title?`, `header?` |
| `Image` | `src` (HTTPS), `alt` (empty only if decorative), `ratio?` (`square`, `landscape`, `portrait`), `fit?` (`cover`, `contain`). Use the same ratio in `GridCard` cells for aligned thumbnails. Images load in the viewer's browser; use trusted image hosts. |
| `Table` | `caption`, `columns: [{id,label}]`, `rows: [{id,cells}]`; each `cells` array contains one string per column |
| `List` | `children` (only `ListItem`), `label?` |
| `ListItem` | `title`, `description?`, `metadata?: [{label,value}]` |
| `Avatar` | `label`, `shape?` (`round`, `square`, `hexagon`), `size?` (`24` or `32`, default `32`, in pixels), `id?`. An ID makes the avatar a toggle; its boolean value is included on explicit action submission. |
| `AvatarStack` | `label`, `avatars: [{label,shape?,size?,id?}]`. Displays overlapping avatars; IDs make individual avatars selectable. |
| `Text` | `text`, `variant?` (`body`, `muted`) |
| `Typography` | `text`, `as?` (`h1`–`h4`, `p`, `strong`, `em`), `size?` (`small`, `medium`, `large`, for body only), `muted?` |
| `Metrics` | `items: [{label,value}]` |
| `Plan` | `steps: [{label,status}]` with `pending`, `active`, or `done` |
| `Chart` | `label`, `variant` (`bar`, `line`), `points: [{label,value}]` with numeric values |
| `Choice` | `id`, `label`, `options`, `submitLabel?` |
| `Form` | `id`, `label`, `fields: [{id,label,required?}]`, `submitLabel?` |
| `Button` | `id`, `label`, `variant?`, `size?`, `disabled?`, `icon?` |
| `IconButton` | Same as `Button`, but `icon` is required |
| `ButtonGroup` | `label`, `children` (only `Button` or `IconButton`) |
| `Icon` | `icon`; decorative only |
| `Link` | `label`, `href` (HTTPS only), `underline?` (`always`, `hover`) |
| `Dropdown` | `id`, `label`, `options` |
| `Popover` | `label` (trigger), `title`, `children` |
| `Tabs` | `label`, `items: [{id,label,disabled?,children}]`, `defaultValue?` (item ID) |
| `SegmentedControl` | `id`, `label`, `options`, `defaultValue?` (option ID) |
| `TextInput`, `Textarea` | `id`, `label`, `disabled?`, `defaultValue?`, `placeholder?`; `Textarea` also accepts `rows?` |
| `Slider` | `id`, `label`, numeric `min` and `max`, `step?`, `defaultValue?`, `disabled?` |
| `Toggle`, `Checkbox` | `id`, `label`, `defaultChecked?`, `disabled?` |
| `RadioInput` | `name` (group), `value`, `label`, `defaultChecked?`, `disabled?` |

`options` are `{id,label,disabled?}`. Button variants are `primary`, `secondary` (default), and `invisible`; sizes are `small` and `medium`. Supported icon names: `plus`, `search`, `settings`, `check`, `x`, `arrow-right`, `info`, `calendar`, `download`, `external-link`.

Labels and metadata values are plain strings. React-only props such as arbitrary nodes in text slots, native event callbacks, custom CSS, and attribute spreads are not on the wire. Put richer composition in a container's `children`.

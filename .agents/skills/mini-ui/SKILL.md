---
name: mini-ui
description: Compose validated mini-ui interfaces as hc:ui JSON for embedded Paseo chat. Use when asked for structured chat UI, interactive cards, forms, dashboards, tables, tabs, or decision controls.
---

# Compose mini-ui

Use one fenced `hc:ui` block per interface. Write strict JSON with `{"version":2,"root":{...}}`. `root` is one node with a case-sensitive `type`. Keep normal conversation outside the block. Close each fence before starting the next one so the client can render it while the turn streams.

Read [the component reference](references/components.md) for node properties and pair it with the closest working example:

- [Release dashboard](examples/release-dashboard.json): nested cards, an outside heading, grid cells, metrics, a chart, a status plan, a table, and a metadata list.
- [Preferences](examples/preferences.json): tabs, text fields, slider, toggle, checkbox, radio, segmented control, and an explicit submit button.
- [Decision and help](examples/decision-and-help.json): choice and form actions, a menu, a popover, button variants, and links.

## Layout and interaction

- Start with `Card` for a framed panel, `Col` for a vertical stack, and a wrapping `Row` for side-by-side content. Nest them rather than inserting empty text or spacers. Use `GridCard` for divided layout cells and `Table` for actual tabular data.
- Use `Typography` for document headings, body sizes, or muted notes. Label every input and icon-only action. Use clear button verbs and keep one primary action per interface.
- Use `Choice` for a single decision or `Form` for required text fields. Use a `Button` for a custom composition that includes other controls. Changing a field, radio, segment, or dropdown never sends a message. Clicking an action button sends a typed `Action` with its ID and **changed** values; unchanged settings retain their stated defaults.
- Keep actions user-initiated. Never add code, HTML, classes, event handlers, arbitrary icon names, or URLs other than plain HTTPS links.
- Use distinct control IDs across the entire block. Radios share a `name`, distinct from control IDs, and each option has a different `value`. Keep interfaces small enough for chat; split unrelated sections into separate blocks.

## Validate

The source of truth is `compositionSchema` from `@dfosco/mini-ui/schema`. The runtime additionally checks unique IDs, matching table widths, valid defaults, slider bounds, and complexity. From the mini-ui repository, run `npm ci && npm run build`, then validate a JSON file:

```sh
node --input-type=module -e 'import fs from "node:fs"; import {parseSpec} from "@dfosco/mini-ui/schema"; const r = parseSpec(fs.readFileSync(process.argv[1], "utf8")); if (!r.ok) { console.error(r.reason); process.exitCode = 1 }' path/to/interface.json
```

For hosts that only support v1, use `{"version":1,"card":{"type":"Card","title":"…","content":[…],"action":…}}`. Do not send v2 to an older bundled renderer.

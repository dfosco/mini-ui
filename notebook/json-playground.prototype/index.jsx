import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { SpecRenderer } from '../../dist/index.js'
import { parseSpec } from '../../dist/schema.js'
import '../../dist/styles.css'
import './playground.css'
import decision from '../../.agents/skills/mini-ui/examples/decision-and-help.json'
import preferences from '../../.agents/skills/mini-ui/examples/preferences.json'
import dashboard from '../../.agents/skills/mini-ui/examples/release-dashboard.json'

const examples = {
  'Decision and help': decision,
  Preferences: preferences,
  'Release dashboard': dashboard,
}

function Playground() {
  const [example, setExample] = useState('Decision and help')
  const [source, setSource] = useState(() => JSON.stringify(examples[example], null, 2))
  const [action, setAction] = useState(null)
  const parsed = parseSpec(source)
  function load(name) {
    setExample(name)
    setSource(JSON.stringify(examples[name], null, 2))
    setAction(null)
  }

  return (
    <main>
      <nav aria-label="JSON examples">
        {Object.keys(examples).map(name => (
          <button key={name} type="button" aria-pressed={example === name} onClick={() => load(name)}>{name}</button>
        ))}
        <button type="button" onClick={() => load(example)}>Reset example</button>
      </nav>
      <div className="playground">
        <label>JSON source
          <textarea spellCheck={false} value={source} onChange={event => {
            setSource(event.target.value)
            setAction(null)
          }} />
        </label>
        <section aria-label="Rendered example">
          <h2>Rendered example</h2>
          <SpecRenderer source={source} onSubmit={setAction}
            fallback={<p role="status">Cannot render this JSON: {parsed.ok ? 'unknown error' : parsed.reason}.</p>} />
        </section>
      </div>
      <section aria-label="Last submitted action" aria-live="polite">
        <h2>Last submitted action</h2>
        {action ? <pre>{JSON.stringify(action, null, 2)}</pre> : <p>No action submitted. Editing a control does not submit.</p>}
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<Playground />)

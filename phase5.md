# Phase 5 — Web Component Wrapper Full Plan

---

## The Big Picture Mental Model

Phase 5 is the **packaging layer**. Phases 2, 3, and 4 are powerful but naked — they are just TypeScript classes sitting in memory. Phase 5 wraps all of them into a single HTML tag:

```html
<c1x-workflow-builder></c1x-workflow-builder>
```

That one tag, dropped into ANY framework — React, Angular, Vue, plain HTML — boots the entire engine, renders the canvas, mounts the sidebar, wires the modals, and exposes a clean API for the host app to talk to it.

Think of Phase 5 as a **self-contained spaceship**. Once it lands on a page it is completely self-sufficient. It brings its own styles, its own logic, its own DOM structure. The host page cannot accidentally break it. It communicates with the outside world only through defined ports — attributes, methods, and custom DOM events.

```
Host App (React / Angular / HTML)
│
│  <c1x-workflow-builder workflow-id="camp-001" readonly="false">
│  </c1x-workflow-builder>
│
│  element.getWorkflow()     ← pulls JSON out
│  element.loadWorkflow(json) ← pushes JSON in
│  element.addEventListener('workflow-change', handler) ← listens to changes
│
└── Inside the Web Component (Shadow DOM)
        ├── WorkflowEngine     (Phase 2)
        ├── WorkflowRenderer   (Phase 3)
        └── ModalManager       (Phase 4)
```

---

## Why Shadow DOM is Critical Here

Without Shadow DOM, your component's CSS leaks into the host page and the host page's CSS leaks into your component. A React app that uses Bootstrap or Tailwind would completely destroy your canvas layout. Shadow DOM is a hard boundary — styles and DOM inside the shadow root are invisible to the outside world and vice versa.

The only things that cross the boundary are:
- **HTML attributes** — host sets them, component reads them
- **Public methods** — host calls them on the element reference
- **Custom DOM Events** — component dispatches them, host listens to them
- **CSS custom properties** — the only CSS that penetrates Shadow DOM, used for theming

---

## File Structure for Phase 5

```
src/component/
├── workflow-builder-element.ts   ← the Custom Element class
├── observed-attributes.ts        ← attribute definitions and parsing
├── public-api.ts                 ← mixin for all public methods
├── dom-events.ts                 ← all custom event definitions and dispatchers
├── styles/
│   ├── host-styles.ts            ← :host CSS (the element itself)
│   └── layout-styles.ts          ← internal Shadow DOM layout
└── index.ts                      ← registers the element, exports types
```

---

## File 1 — `observed-attributes.ts`

### What this file is
A clean definition of every HTML attribute the component accepts. Keeping these separate from the main class prevents the element file from becoming cluttered with attribute parsing logic.

### Checklist
- [ ] Define `OBSERVED_ATTRIBUTES` constant array — this is what `static get observedAttributes()` returns
- [ ] `workflow-id` — string, sets the workflowId in the engine, default `c1x_default`
- [ ] `readonly` — boolean attribute, disables all interactions when present, default `false`
- [ ] `show-minimap` — boolean, shows/hides a minimap overlay on the canvas, default `false`
- [ ] `show-json-preview` — boolean, shows a live JSON panel below the canvas, default `false`
- [ ] `max-history` — number, overrides the undo stack size, default `50`
- [ ] `theme` — string `"light" | "dark"`, switches color theme, default `"light"`
- [ ] Define `AttributeConfig` interface: `{ name, type, default }`
- [ ] Define `parseAttribute(name, rawValue)` — converts raw string attribute values to correct types:
  - [ ] Boolean: presence of attribute = true, absence = false (HTML boolean attribute convention)
  - [ ] Number: `parseInt(rawValue, 10)` with fallback to default if `NaN`
  - [ ] String: raw value with fallback to default if empty

### Algorithm for boolean attribute parsing

HTML boolean attributes work differently from React props. In HTML, `<element readonly>` and `<element readonly="true">` and `<element readonly="readonly">` all mean true. `<element readonly="false">` still means TRUE because the attribute is PRESENT. Only the complete ABSENCE of the attribute means false.

1. In `attributeChangedCallback(name, oldValue, newValue)`:
   - For boolean attributes: `newValue !== null` means true (attribute present), `newValue === null` means false (attribute removed)
   - Do NOT check if `newValue === 'true'` — that is wrong for HTML booleans
2. In `parseAttribute` for booleans: `return rawValue !== null`

---

## File 2 — `dom-events.ts`

### What this file is
All custom DOM events the component dispatches. Keeping event creation in one place means the event names, payload shapes, and dispatch logic are never duplicated or inconsistent.

### Checklist
- [ ] Define event name constants:
  - [ ] `WF_EVENTS.CHANGE = 'workflow-change'`
  - [ ] `WF_EVENTS.NODE_ADDED = 'workflow-node-added'`
  - [ ] `WF_EVENTS.NODE_CONFIGURED = 'workflow-node-configured'`
  - [ ] `WF_EVENTS.NODE_DELETED = 'workflow-node-deleted'`
  - [ ] `WF_EVENTS.EDGE_ADDED = 'workflow-edge-added'`
  - [ ] `WF_EVENTS.EDGE_DELETED = 'workflow-edge-deleted'`
  - [ ] `WF_EVENTS.VALIDATION_FAILED = 'workflow-validation-failed'`
  - [ ] `WF_EVENTS.READY = 'workflow-ready'`
  - [ ] `WF_EVENTS.DESTROYED = 'workflow-destroyed'`
- [ ] Define `dispatchWorkflowEvent(element, eventName, detail)` utility function:
  - [ ] Creates `new CustomEvent(eventName, { bubbles: true, composed: true, detail })`
  - [ ] `bubbles: true` — event travels up the DOM tree
  - [ ] `composed: true` — event CROSSES the Shadow DOM boundary into the host page
  - [ ] Calls `element.dispatchEvent(event)`
- [ ] Define typed detail interfaces for each event:
  - [ ] `WorkflowChangeDetail` — `{ workflowId, graph: WorkflowGraph, json: string }`
  - [ ] `NodeAddedDetail` — `{ node: WorkflowNode }`
  - [ ] `NodeConfiguredDetail` — `{ nodeId, params }`
  - [ ] `ValidationFailedDetail` — `{ errors: ValidationError[] }`

### Why `composed: true` is non-negotiable

Without `composed: true`, custom events dispatched inside Shadow DOM stop at the shadow root boundary. The React or Angular app listening on the element reference would never receive them. `composed: true` makes the event pierce through the boundary and appear on the host element as if it originated there.

---

## File 3 — `styles/host-styles.ts` and `styles/layout-styles.ts`

### What these files are
CSS strings injected into the Shadow DOM via a `<style>` element. They style the component's internal layout without leaking to the outside.

### Checklist for `host-styles.ts`
- [ ] `:host` selector styles — this targets the `<c1x-workflow-builder>` element itself:
  - [ ] `display: block` — custom elements are `inline` by default, must override
  - [ ] `width: 100%`, `height: 100%` — fills its container
  - [ ] `overflow: hidden`
  - [ ] `font-family: Inter, system-ui, sans-serif`
  - [ ] `box-sizing: border-box`
- [ ] `:host([readonly])` — when readonly attribute is present, add a visual overlay
- [ ] `:host([theme="dark"])` — dark theme CSS custom property overrides
- [ ] Define CSS custom properties with defaults for theming:
  - [ ] `--c1x-bg: #F8F9FA`
  - [ ] `--c1x-sidebar-bg: #FFFFFF`
  - [ ] `--c1x-border: #E0E0E0`
  - [ ] `--c1x-accent: #1A73E8`
  - [ ] `--c1x-text: #202124`

### Checklist for `layout-styles.ts`
- [ ] `.wf-container` — `display: flex`, `width: 100%`, `height: 100%`, `background: var(--c1x-bg)`
- [ ] `.wf-sidebar` — `width: 220px`, `flex-shrink: 0`, `border-right: 1px solid var(--c1x-border)`, `background: var(--c1x-sidebar-bg)`, `overflow-y: auto`
- [ ] `.wf-canvas-area` — `flex: 1`, `position: relative`, `overflow: hidden`
- [ ] `.wf-json-preview` — `position: absolute`, `bottom: 0`, `left: 0`, `right: 0`, `height: 160px`, `background: #1E1E1E`, `color: #D4D4D4`, `font-family: monospace`, `font-size: 11px`, `overflow-y: auto`, `padding: 12px`, `transition: height 0.2s ease`
- [ ] `.wf-json-preview.hidden` — `height: 0`, `padding: 0`
- [ ] `.wf-toolbar` — `position: absolute`, `top: 12px`, `right: 12px`, `display: flex`, `gap: 8px`, `z-index: 10`
- [ ] `.wf-toolbar-btn` — small icon button style, subtle shadow, white background
- [ ] `.wf-readonly-overlay` — `position: absolute`, `inset: 0`, `z-index: 100`, `cursor: not-allowed`, shown when readonly

---

## File 4 — `workflow-builder-element.ts`

### What this file is
The heart of Phase 5. The Custom Element class that the browser instantiates every time `<c1x-workflow-builder>` appears in the DOM. This class orchestrates the entire lifecycle — birth, updates, and death of the component.

### Checklist
- [ ] `WorkflowBuilderElement extends HTMLElement`
- [ ] `static get observedAttributes()` returns `OBSERVED_ATTRIBUTES`
- [ ] Private properties:
  - [ ] `_shadowRoot: ShadowRoot`
  - [ ] `_engine: WorkflowEngine | null`
  - [ ] `_renderer: WorkflowRenderer | null`
  - [ ] `_modalManager: ModalManager | null`
  - [ ] `_isInitialized: boolean`
  - [ ] `_config: ResolvedConfig`
- [ ] Lifecycle methods:
  - [ ] `constructor()` — attach shadow root ONLY, no engine init here
  - [ ] `connectedCallback()` — full initialization when element enters DOM
  - [ ] `disconnectedCallback()` — full teardown when element leaves DOM
  - [ ] `attributeChangedCallback(name, oldValue, newValue)` — react to attribute changes
- [ ] Public API methods (defined in `public-api.ts` mixin):
  - [ ] `getWorkflow(): string` — returns JSON
  - [ ] `loadWorkflow(json: string): boolean` — loads JSON, returns success
  - [ ] `validateWorkflow(): ValidationResult` — runs full validation
  - [ ] `undo(): void`
  - [ ] `redo(): void`
  - [ ] `clearWorkflow(): void`
  - [ ] `fitToScreen(): void`
  - [ ] `setReadOnly(bool: boolean): void`

### Algorithm for `constructor()`

The constructor has strict rules in the Custom Elements spec — you cannot read attributes, add children, or do heavy work here. Only one thing is safe:

1. Call `super()` — mandatory
2. Call `this.attachShadow({ mode: 'open' })` — creates the shadow root
3. Store it: `this._shadowRoot = this.shadowRoot`
4. Set `_isInitialized = false`
5. Nothing else — the browser may construct the element before it is in the DOM

### Algorithm for `connectedCallback()`

This fires when the element is actually inserted into the DOM. Now you can do real work:

1. If `_isInitialized` is true, return early — `connectedCallback` can fire multiple times if the element is moved in the DOM
2. Inject styles into shadow root:
   - Create `<style>` element, set `textContent = HOST_STYLES + LAYOUT_STYLES`
   - Append to `_shadowRoot`
3. Build the internal DOM structure:
   - Create `.wf-container` div
   - Create `.wf-sidebar` div inside it
   - Create `.wf-canvas-area` div inside it
   - Create `.wf-toolbar` div inside canvas area
   - Optionally create `.wf-json-preview` div if `show-json-preview` attribute is present
   - Append container to `_shadowRoot`
4. Read and parse all current attributes into `_config`
5. Initialize WorkflowEngine: `_engine = new WorkflowEngine({ workflowId: _config.workflowId, maxHistory: _config.maxHistory })`
6. Initialize WorkflowRenderer: `_renderer = new WorkflowRenderer(canvasAreaDiv, _engine)`
7. Initialize ModalManager: `_modalManager = new ModalManager(_engine)`
8. Wire engine events to DOM events — subscribe to all engine events and dispatch corresponding CustomEvents
9. Build toolbar buttons (undo, redo, fit-to-screen, clear)
10. If `_config.readonly` is true, call `_renderer.setReadOnly(true)` and show readonly overlay
11. Set `_isInitialized = true`
12. Dispatch `workflow-ready` event: `dispatchWorkflowEvent(this, WF_EVENTS.READY, {})`

### Algorithm for `disconnectedCallback()`

Fires when the element is removed from the DOM. Critical for memory management — if you do not clean up here, event listeners pile up every time the element is re-mounted:

1. If `_isInitialized` is false, return
2. Call `_modalManager?.destroy()` — removes modal from DOM, clears listeners
3. Call `_renderer?.destroy()` — stops LiteGraph render loop, removes canvas
4. Call `_engine?.destroy()` — clears event bus, resets state
5. Clear `_shadowRoot` innerHTML — removes all internal DOM
6. Set `_engine`, `_renderer`, `_modalManager` to null
7. Set `_isInitialized = false`
8. Dispatch `workflow-destroyed` event

### Algorithm for `attributeChangedCallback(name, oldValue, newValue)`

Fires whenever a watched attribute changes on the element. This is how the host app communicates configuration changes at runtime:

1. If `_isInitialized` is false, return — attributes set before connectedCallback are handled there
2. If `oldValue === newValue`, return — nothing changed
3. Switch on `name`:
   - `'readonly'`: call `setReadOnly(newValue !== null)`
   - `'show-json-preview'`: toggle JSON preview panel visibility
   - `'show-minimap'`: toggle minimap on renderer
   - `'theme'`: update CSS custom properties on the shadow root container
   - `'workflow-id'`: log a warning — workflow ID cannot change after initialization
   - `'max-history'`: log a warning — history size cannot change after initialization

---

## File 5 — `public-api.ts`

### What this file is
All the public methods that React/Angular apps call directly on the element reference. Extracted here to keep the main element class clean.

### Checklist and Algorithms

**`getWorkflow(): string`**
1. If not initialized, return empty JSON string `'{}'`
2. Call `_engine.exportJSON()`
3. Return the JSON string

**`loadWorkflow(json: string): boolean`**
1. If not initialized, return false
2. Call `_engine.loadJSON(json)`
3. If error, dispatch `validation-failed` event with errors, return false
4. `EngineSync.onEngineGraphLoaded()` fires automatically via engine event
5. Return true

**`validateWorkflow(): ValidationResult`**
1. Call `_engine.validate()`
2. If invalid, dispatch `workflow-validation-failed` event with errors
3. Return the full result

**`undo(): void`**
1. Call `_engine.undo()`
2. Renderer automatically updates via `history:changed` event
3. Update toolbar button states (disable undo button if nothing left to undo)

**`redo(): void`**
1. Call `_engine.redo()`
2. Same as undo

**`clearWorkflow(): void`**
1. Show a confirmation using a Shoelace `<sl-dialog>` injected into shadow root — "This will clear all nodes and connections. Are you sure?"
2. On confirm: call `_engine.clear()`, renderer auto-updates
3. On cancel: do nothing

**`fitToScreen(): void`**
1. Call `_renderer.fitToScreen()`

**`setReadOnly(bool: boolean): void`**
1. Call `_renderer.setReadOnly(bool)`
2. If true: show the readonly overlay div, disable toolbar buttons
3. If false: hide overlay, enable buttons

---

## File 6 — `index.ts`

### What this file is
The registration file. Registers the custom element with the browser. This is what turns a TypeScript class into an actual HTML tag.

### Checklist
- [ ] Import `WorkflowBuilderElement` from `workflow-builder-element.ts`
- [ ] Check if already registered before registering: `if (!customElements.get('c1x-workflow-builder'))`
- [ ] Register: `customElements.define('c1x-workflow-builder', WorkflowBuilderElement)`
- [ ] Export `WorkflowBuilderElement` class for TypeScript consumers who want the type
- [ ] Export all public type interfaces: `WorkflowGraph`, `WorkflowNode`, `ValidationResult`, etc.
- [ ] Export event name constants from `dom-events.ts`

### Why the `customElements.get` check matters

If your bundle is loaded twice (which happens in some module federation or micro-frontend setups), calling `customElements.define` with the same tag name twice throws a `DOMException`. The guard prevents this.

---

## Wiring Engine Events to DOM Events

This is done inside `connectedCallback()` after the engine is initialized. Every internal engine event gets translated into an external DOM custom event:

### Checklist
- [ ] `engine.on('node:added', node => dispatchWorkflowEvent(this, WF_EVENTS.NODE_ADDED, { node }))`
- [ ] `engine.on('node:configured', (nodeId, params) => { dispatchWorkflowEvent(this, WF_EVENTS.NODE_CONFIGURED, { nodeId, params }); dispatchChangeEvent() })`
- [ ] `engine.on('node:deleted', nodeId => { dispatchWorkflowEvent(this, WF_EVENTS.NODE_DELETED, { nodeId }); dispatchChangeEvent() })`
- [ ] `engine.on('edge:added', edge => { dispatchWorkflowEvent(this, WF_EVENTS.EDGE_ADDED, { edge }); dispatchChangeEvent() })`
- [ ] `engine.on('edge:deleted', edgeId => { dispatchWorkflowEvent(this, WF_EVENTS.EDGE_DELETED, { edgeId }); dispatchChangeEvent() })`
- [ ] `engine.on('validation:failed', errors => dispatchWorkflowEvent(this, WF_EVENTS.VALIDATION_FAILED, { errors }))`
- [ ] `dispatchChangeEvent()` — fires `workflow-change` with full graph JSON every time anything meaningful changes

### Algorithm for `dispatchChangeEvent()`

This is the most important event — the host app uses it to know the workflow changed:

1. Call `_engine.exportJSON()` to get current state
2. Call `_engine.getGraph()` to get structured data
3. Dispatch `workflow-change` with `{ workflowId, graph, json }`
4. If `show-json-preview` is enabled: update the JSON preview panel content too

---

## How to Use the Component in React

```tsx
// React usage — after npm link and import
import 'c1x-workflow-builder'

function App() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const handler = (e) => console.log('Workflow:', e.detail.json)
    el.addEventListener('workflow-change', handler)
    return () => el.removeEventListener('workflow-change', handler)
  }, [])

  const handleExport = () => {
    console.log(ref.current.getWorkflow())
  }

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <c1x-workflow-builder
        ref={ref}
        workflow-id="camp-001"
        show-json-preview
      />
      <button onClick={handleExport}>Export JSON</button>
    </div>
  )
}
```

### React TypeScript declaration fix
React does not know about your custom HTML element. Add this once in a `.d.ts` file:

```typescript
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'c1x-workflow-builder': React.DetailedHTMLProps
        React.HTMLAttributes<HTMLElement> & {
          'workflow-id'?: string
          'readonly'?: boolean
          'show-json-preview'?: boolean
          'theme'?: 'light' | 'dark'
        },
        HTMLElement
      >
    }
  }
}
```

---

## How to Use the Component in Angular

```typescript
// app.module.ts
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'
import 'c1x-workflow-builder'

@NgModule({
  schemas: [CUSTOM_ELEMENTS_SCHEMA]  // ← tells Angular to allow unknown HTML elements
})
export class AppModule {}
```

```html
<!-- component.html -->
<div style="width: 100%; height: 100vh;">
  <c1x-workflow-builder
    #builder
    workflow-id="camp-001"
    [attr.readonly]="isReadOnly ? '' : null"
    (workflow-change)="onWorkflowChange($event)">
  </c1x-workflow-builder>
</div>
```

```typescript
// component.ts
@ViewChild('builder') builderRef: ElementRef

exportWorkflow() {
  const json = this.builderRef.nativeElement.getWorkflow()
  console.log(json)
}
```

---

## Toolbar Buttons Inside the Component

The component renders its own toolbar floating over the canvas. This is part of the Web Component's internal UI — the host app does not need to build this.

### Checklist
- [ ] Undo button — calls `_engine.undo()`, disabled when `engine.canUndo()` is false
- [ ] Redo button — calls `_engine.redo()`, disabled when `engine.canRedo()` is false
- [ ] Fit to Screen button — calls `_renderer.fitToScreen()`
- [ ] Validate button — calls `_engine.validate()`, shows result as `<sl-alert>` inside shadow root
- [ ] Export JSON button — calls `_engine.exportJSON()`, copies to clipboard
- [ ] Clear button — calls `clearWorkflow()` with confirmation dialog
- [ ] Listen to `engine.on('history:changed', ({canUndo, canRedo}) => {})` — update button disabled states reactively

---

## Testing Strategy for Phase 5

- Drop component into a plain HTML file — verify it renders without errors
- Set `readonly` attribute — verify canvas interactions are blocked
- Call `loadWorkflow(sampleJson)` — verify canvas rebuilds correctly
- Call `getWorkflow()` — verify returned JSON matches what was built
- Listen to `workflow-change` event — verify it fires on node add, configure, delete
- Remove element from DOM — verify no memory leaks (check Chrome DevTools memory snapshot)
- Add element back to DOM — verify it initializes fresh
- Test in a React app via `npm link` — verify no React warnings about unknown elements
- Test in an Angular app via `npm link` — verify `CUSTOM_ELEMENTS_SCHEMA` resolves all warnings
- Change `theme` attribute at runtime — verify color scheme updates without re-render

---

## Full Phase Connection Map

```
Phase 5 Web Component
│
├── Creates and owns:
│     ├── WorkflowEngine    (Phase 2) ← brain
│     ├── WorkflowRenderer  (Phase 3) ← eyes/hands
│     └── ModalManager      (Phase 4) ← conversation
│
├── Exposes to host app:
│     ├── HTML attributes   ← configuration
│     ├── Public methods    ← imperative control
│     └── Custom DOM events ← reactive updates
│
└── Is consumed by:
      ├── Phase 6 (npm link / local usage)
      └── Phase 8 (Demo page)
```

---

Ready for Phase 6 (npm link setup + local integration) or Phase 8 (Demo page)? Say which one you want next.
# Phase 8 — Demo Page Full Plan

---

## The Big Picture Mental Model

Phase 8 is the **showroom**. Everything built in Phases 2 through 6 has been engineering. Phase 8 is presentation. This is what the C1X judges see first. It is the difference between a project that works and a project that **impresses**.

Think of Phase 8 as a **car dealership showroom floor**:
- The car (your library) is already built
- The showroom just needs to display it in the best possible light
- Good lighting, clean floor, a test drive button, a spec sheet on the windshield
- The visitor should understand what they are looking at within 5 seconds

The demo page must do three things without any explanation from you:

```
1. SHOW    → a real, pre-loaded workflow is already on the canvas when the page opens
2. PROVE   → the user can interact with it (drag, connect, configure, delete)
3. EXPORT  → the JSON output is visible and updates live as the user builds
```

---

## File Structure for Phase 8

```
demo/
├── index.html              ← single file entry point
├── sample-workflow.json    ← the pre-loaded workflow data
├── styles/
│   └── demo.css            ← demo page styles (not the library's styles)
├── scripts/
│   ├── demo-boot.ts        ← boots the component, loads sample data
│   ├── json-highlighter.ts ← syntax highlights the JSON preview panel
│   └── tour.ts             ← optional guided tour overlay
└── assets/
    ├── c1x-logo.svg
    └── favicon.ico
```

---

## File 1 — `sample-workflow.json`

### What this file is
The pre-built workflow that loads on the canvas when the demo page opens. This is your chance to show off ALL node types working together in a realistic marketing automation scenario. It must look like something a real C1X user would actually build.

### The Scenario
**"Cart Abandonment Recovery Campaign"** — this matches exactly the workflow shown in the spec document mockup. Someone abandoned their cart, wait 2 days, filter people who still have not purchased, split by preferred communication channel, send email or SMS.

### Checklist
- [ ] Include ALL 6 node types — Audience, Wait, Filter, Split, Action (×2), End (×2)
- [ ] All nodes have `CONFIGURED` status — no unconfigured nodes on first load
- [ ] Node positions are spread across the canvas naturally — not stacked on top of each other
- [ ] Positions follow a top-to-bottom flow matching the spec mockup layout
- [ ] Edge connections are complete — no orphan nodes
- [ ] The JSON matches the exact schema from the spec document

### The Sample JSON

```json
{
  "workflowId": "c1x-cart-abandonment-001",
  "nodes": [
    {
      "id": "n_audience_01",
      "type": "audience",
      "position": { "x": 340, "y": 60 },
      "params": {
        "segment": "Cart Abandoners — Last 7 Days"
      }
    },
    {
      "id": "n_wait_01",
      "type": "wait",
      "position": { "x": 340, "y": 200 },
      "params": {
        "duration": 2,
        "unit": "days"
      }
    },
    {
      "id": "n_filter_01",
      "type": "filter",
      "position": { "x": 340, "y": 340 },
      "params": {
        "condition": "not_purchased",
        "value": "Last 2 Days"
      }
    },
    {
      "id": "n_split_01",
      "type": "split",
      "position": { "x": 340, "y": 480 },
      "params": {
        "condition": "Preferred communication channel",
        "branches": ["Email", "SMS"]
      }
    },
    {
      "id": "n_action_email",
      "type": "action",
      "position": { "x": 160, "y": 640 },
      "params": {
        "channel": "email",
        "templateId": "T-CART-EMAIL-01"
      }
    },
    {
      "id": "n_action_sms",
      "type": "action",
      "position": { "x": 520, "y": 640 },
      "params": {
        "channel": "sms",
        "templateId": "T-CART-SMS-01"
      }
    },
    {
      "id": "n_end_01",
      "type": "end",
      "position": { "x": 160, "y": 780 },
      "params": { "label": "Email Path End" }
    },
    {
      "id": "n_end_02",
      "type": "end",
      "position": { "x": 520, "y": 780 },
      "params": { "label": "SMS Path End" }
    }
  ],
  "edges": [
    { "source": "n_audience_01", "target": "n_wait_01" },
    { "source": "n_wait_01",     "target": "n_filter_01" },
    { "source": "n_filter_01",   "target": "n_split_01" },
    { "source": "n_split_01",    "target": "n_action_email" },
    { "source": "n_split_01",    "target": "n_action_sms" },
    { "source": "n_action_email","target": "n_end_01" },
    { "source": "n_action_sms",  "target": "n_end_02" }
  ]
}
```

---

## File 2 — `index.html`

### What this file is
The single HTML file that is the entire demo. It imports your built library, sets up the page layout, and provides mount points for the demo scripts to attach to.

### Checklist
- [ ] Standard HTML5 boilerplate with `lang="en"`
- [ ] `<meta name="viewport" content="width=device-width, initial-scale=1">`
- [ ] `<title>C1X Workflow Engine — Demo</title>`
- [ ] Import your built library: `<script type="module" src="../c1x-workflow-builder/dist/index.js"></script>`
- [ ] Import demo styles: `<link rel="stylesheet" href="./styles/demo.css">`
- [ ] Import Shoelace from CDN (for demo page UI elements outside the component):
  ```html
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2/cdn/themes/light.css">
  <script type="module" src="https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2/cdn/shoelace-autoloader.js"></script>
  ```
- [ ] Page layout structure:
  ```html
  <body>
    <header class="demo-header">...</header>
    <main class="demo-main">
      <section class="builder-section">
        <c1x-workflow-builder id="builder" workflow-id="demo-001"></c1x-workflow-builder>
      </section>
      <aside class="output-section">
        <div class="output-tabs">...</div>
        <div class="output-body">
          <pre id="json-output" class="json-preview"></pre>
        </div>
      </aside>
    </main>
    <footer class="demo-footer">...</footer>
    <script type="module" src="./scripts/demo-boot.js"></script>
  </body>
  ```
- [ ] No inline styles — all styles in `demo.css`
- [ ] No inline scripts — all scripts in `demo-boot.ts`

### Algorithm for the page layout

The demo page has three zones:

**Zone 1 — Header (60px tall)**
Left: C1X logo + "Workflow Engine Demo" title
Right: GitHub link button + "Docs" link + version badge showing `v1.0.0`

**Zone 2 — Main (fills remaining height, split left/right)**
Left side (65% width): The `<c1x-workflow-builder>` element — full height
Right side (35% width): Output panel with two tabs:
- "JSON Output" tab — the live JSON with syntax highlighting
- "Validation" tab — shows validation errors or a green "Valid workflow" badge

**Zone 3 — Footer (40px tall)**
Center: "Built with C1X Workflow Engine · Framework Agnostic · TypeScript"

---

## File 3 — `styles/demo.css`

### What this file is
Styles for the demo page shell — the header, layout, output panel. NOT styles for inside the component (those are in Phase 5's shadow DOM).

### Checklist
- [ ] CSS reset: `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0 }`
- [ ] Root variables:
  ```css
  :root {
    --demo-bg: #F0F2F5;
    --demo-header-bg: #1A1A2E;
    --demo-header-text: #FFFFFF;
    --demo-panel-bg: #FFFFFF;
    --demo-border: #E0E0E0;
    --demo-accent: #1A73E8;
    --demo-font: 'Inter', system-ui, sans-serif;
    --demo-mono: 'JetBrains Mono', 'Fira Code', monospace;
  }
  ```
- [ ] `body` — `height: 100vh`, `overflow: hidden`, `display: flex`, `flex-direction: column`, `font-family: var(--demo-font)`
- [ ] `.demo-header` — `height: 60px`, `background: var(--demo-header-bg)`, `display: flex`, `align-items: center`, `justify-content: space-between`, `padding: 0 24px`, `flex-shrink: 0`
- [ ] `.demo-main` — `flex: 1`, `display: flex`, `overflow: hidden`, `gap: 0`
- [ ] `.builder-section` — `flex: 0 0 65%`, `height: 100%`, `border-right: 1px solid var(--demo-border)`
- [ ] `.output-section` — `flex: 1`, `height: 100%`, `display: flex`, `flex-direction: column`, `background: var(--demo-panel-bg)`
- [ ] `.output-tabs` — `display: flex`, `border-bottom: 1px solid var(--demo-border)`, tab buttons with active state
- [ ] `.output-body` — `flex: 1`, `overflow: auto`, `padding: 16px`
- [ ] `.json-preview` — `font-family: var(--demo-mono)`, `font-size: 12px`, `line-height: 1.6`, `white-space: pre`, `color: #2D2D2D`
- [ ] `.json-key` — `color: #905` (dark pink for JSON keys)
- [ ] `.json-string` — `color: #690` (green for string values)
- [ ] `.json-number` — `color: #07A` (blue for numbers)
- [ ] `.json-boolean` — `color: #07A`
- [ ] `.json-null` — `color: #999`
- [ ] `.demo-footer` — `height: 40px`, `background: var(--demo-header-bg)`, `color: rgba(255,255,255,0.5)`, `display: flex`, `align-items: center`, `justify-content: center`, `font-size: 12px`, `flex-shrink: 0`
- [ ] `.validation-badge` — pill badge, green background for valid, red for invalid
- [ ] `.error-list` — styled list for validation errors, each with a red dot indicator
- [ ] Responsive: at viewport width below 900px, stack main layout vertically

---

## File 4 — `scripts/demo-boot.ts`

### What this file is
The script that runs when the demo page loads. It boots everything, loads the sample workflow, wires all the interactive elements, and starts the live JSON preview.

### Checklist
- [ ] Wait for `DOMContentLoaded` before doing anything
- [ ] Get reference to the builder element: `const builder = document.getElementById('builder')`
- [ ] Wait for the `workflow-ready` event before loading the sample — the component needs to fully initialize first
- [ ] Fetch `sample-workflow.json` using `fetch('./sample-workflow.json')`
- [ ] Call `builder.loadWorkflow(JSON.stringify(sampleData))`
- [ ] Wire `workflow-change` event → update JSON preview panel
- [ ] Wire tab buttons → switch between JSON and Validation views
- [ ] Wire header GitHub button → `window.open(githubUrl)`
- [ ] Call `builder.fitToScreen()` after loading — ensures all nodes are visible
- [ ] Initialize `JsonHighlighter` on the output panel
- [ ] Set initial JSON preview with the sample workflow JSON

### Algorithm for `demo-boot.ts` full boot sequence

Order matters here — do things in the wrong order and nothing works:

```
Step 1 — DOM is ready (DOMContentLoaded)
  ↓
Step 2 — Get builder element reference
  ↓
Step 3 — Attach workflow-change listener BEFORE loading
         (so you capture the first change event from loadWorkflow)
  ↓
Step 4 — Listen for workflow-ready event
  ↓
Step 5 — workflow-ready fires (component fully initialized)
  ↓
Step 6 — fetch('./sample-workflow.json')
  ↓
Step 7 — builder.loadWorkflow(json)
  ↓
Step 8 — builder.fitToScreen() — after 100ms delay
         (LiteGraph needs a tick to process the loaded nodes)
  ↓
Step 9 — Update JSON preview with current workflow
  ↓
Step 10 — Wire all other interactive elements
```

### Algorithm for wiring `workflow-change` to the JSON panel

1. Listen: `builder.addEventListener('workflow-change', (e) => { handleWorkflowChange(e.detail) })`
2. `handleWorkflowChange(detail)`:
   - Parse `detail.json` to get the object
   - Count nodes and edges: update the `"X nodes · Y edges"` summary line
   - Call `JsonHighlighter.highlight(detail.json)` to get colorized HTML
   - Set `jsonOutputEl.innerHTML = highlighted`
   - If Validation tab is active: automatically re-run validation and update that panel too

### Algorithm for the tab switching system

1. Two tab buttons: `#tab-json` and `#tab-validation`
2. Two content panels: `#panel-json` and `#panel-validation`
3. On tab click:
   - Remove `active` class from all tabs
   - Add `active` class to clicked tab
   - Hide all panels
   - Show corresponding panel
4. When switching to Validation tab: auto-run `builder.validateWorkflow()` and render results

---

## File 5 — `scripts/json-highlighter.ts`

### What this file is
Syntax highlights JSON strings into colorized HTML. No external library — pure regex-based transformation.

### Checklist
- [ ] `JsonHighlighter` class with static `highlight(jsonString): string` method
- [ ] Handle pretty printing: `JSON.stringify(JSON.parse(jsonString), null, 2)` first
- [ ] Apply color spans using regex replacement in this exact order:
  - [ ] Keys (strings before `:`): wrap in `<span class="json-key">`
  - [ ] String values (strings after `:`): wrap in `<span class="json-string">`
  - [ ] Number values: wrap in `<span class="json-number">`
  - [ ] Boolean values (`true`/`false`): wrap in `<span class="json-boolean">`
  - [ ] Null values: wrap in `<span class="json-null">`
- [ ] Escape HTML entities first (`<`, `>`, `&`) before adding spans — prevents XSS
- [ ] Handle the edge case where a string value contains a colon — must not be mistaken for a key

### Algorithm for safe regex-based highlighting

The standard approach used by most JSON viewers:

1. Escape HTML: replace `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`
2. Apply one master regex that matches all JSON token types in one pass:
   ```
   /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g
   ```
3. For each match, determine its type:
   - If ends with `:` → it is a key → `json-key` class
   - If starts with `"` → it is a string value → `json-string` class
   - If matches `true` or `false` → `json-boolean`
   - If matches `null` → `json-null`
   - Otherwise → number → `json-number`
4. Wrap the match: `return '<span class="' + cls + '">' + match + '</span>'`
5. Return the full highlighted string

---

## File 6 — `scripts/tour.ts` (Optional but impressive)

### What this file is
A guided tour overlay that walks first-time visitors through the demo. Appears automatically on first visit. Uses `localStorage` to remember if the tour was already shown.

### Checklist
- [ ] Check `localStorage.getItem('c1x-tour-done')` on boot — skip if already shown
- [ ] Tour has 5 steps:
  - [ ] Step 1 — points to sidebar: "Drag nodes from here onto the canvas"
  - [ ] Step 2 — points to canvas: "Drop them here to build your workflow"
  - [ ] Step 3 — points to a pre-loaded node: "Double-click any node to configure it"
  - [ ] Step 4 — points to JSON panel: "Your workflow exports as clean JSON in real time"
  - [ ] Step 5 — points to toolbar: "Undo, redo, validate — all built in"
- [ ] Each step has a highlighted spotlight (semi-transparent overlay with a cutout)
- [ ] Previous / Next / Skip buttons
- [ ] On complete or skip: `localStorage.setItem('c1x-tour-done', 'true')`
- [ ] Tour is keyboard navigable: arrow keys advance/go back, Escape skips

### Algorithm for the spotlight cutout effect

1. Create a full-screen overlay `<div>` with `position: fixed`, `inset: 0`, `z-index: 9999`
2. Use `background: rgba(0,0,0,0.6)` as the dimming layer
3. For the spotlight cutout, use SVG with a `<mask>`:
   - Outer rect covers the whole screen (filled black = visible in mask)
   - Inner rect/circle at the target element's position (filled white = transparent in mask)
   - The mask makes the overlay transparent over the target element
4. Get target element position: `element.getBoundingClientRect()`
5. Update SVG mask cutout dimensions to match the target element
6. Add a pulsing border around the cutout: CSS animation `pulse` that scales from 1 to 1.05

---

## The Demo Page Header — Detail

The header must communicate immediately what this is. Design it carefully:

```
[C1X Logo]  Workflow Engine Demo                [v1.0.0] [GitHub ↗] [Docs ↗]
```

### Checklist for header content
- [ ] C1X logo SVG — recreate from the spec document (white version for dark header)
- [ ] Title: `"Workflow Engine"` in white, bold + `"Demo"` in accent color `#4A9EFF`
- [ ] Subtitle in small grey text: `"Framework-agnostic · TypeScript · Web Components"`
- [ ] Version badge: `<sl-badge variant="neutral">v1.0.0</sl-badge>`
- [ ] GitHub button: `<sl-button size="small" variant="default" outline>` with GitHub icon
- [ ] On GitHub button click: open your GitHub repo URL in a new tab

---

## What the Validation Panel Shows

When user clicks the Validation tab:

**If workflow is valid:**
```
✅  Valid Workflow
    8 nodes · 7 edges · No errors detected
    [Run Validation Again]
```

**If workflow has errors:**
```
❌  3 Validation Errors

    ● CYCLE_DETECTED
      Your workflow contains a loop. Node n_wait_01 creates a cycle.

    ● MISSING_END_NODE
      Node n_action_email has no outgoing connections and is not an End node.

    ● NODE_UNCONFIGURED
      Node n_filter_01 has not been configured. Double-click it to set parameters.

    [Run Validation Again]
```

### Checklist for validation panel rendering
- [ ] Call `builder.validateWorkflow()` when tab is opened
- [ ] If `result.valid` is true: show green success state
- [ ] If `result.valid` is false: render error list
- [ ] Each error shows: error code in monospace + human message in normal font
- [ ] `[Run Validation Again]` button re-runs validation on demand
- [ ] Wire `workflow-validation-failed` event → auto-switch to Validation tab and show errors

---

## Testing Checklist for Phase 8

**Load test:**
- [ ] Page opens — pre-loaded workflow appears on canvas within 1 second
- [ ] All 8 nodes visible and positioned correctly
- [ ] All 7 edges drawn correctly
- [ ] JSON preview shows the workflow JSON on load
- [ ] `fitToScreen()` called — all nodes visible without scrolling

**Interaction test:**
- [ ] Drag a new node from sidebar onto canvas — JSON preview updates
- [ ] Double-click a node — modal opens with correct pre-filled values
- [ ] Change values in modal, save — JSON preview updates with new params
- [ ] Draw a new edge — JSON preview shows new edge in edges array
- [ ] Attempt to draw a circular edge — rejected, no change in JSON
- [ ] Delete a node — JSON preview removes the node and its edges
- [ ] Undo — node comes back
- [ ] Redo — node deleted again

**Output test:**
- [ ] JSON tab shows syntactically valid, highlighted JSON
- [ ] Validation tab shows "Valid Workflow" for the sample workflow
- [ ] Breaking the workflow (deleting an edge) shows errors in Validation tab
- [ ] Node count and edge count summary updates correctly

**Visual test:**
- [ ] Page looks professional at 1440px wide
- [ ] Page is usable at 1024px wide
- [ ] No horizontal scrollbars
- [ ] Header and footer stay fixed — only the main area scrolls if needed
- [ ] Canvas nodes are crisp on Retina display

---

## Full Project Connection Map — All 8 Phases

```
Phase 2 — Core TS Engine
  WorkflowEngine, DAGValidator, WorkflowStore, EventBus, HistoryManager, Serializer
        ↓ imported by
Phase 3 — Canvas Renderer
  LiteGraph canvas, Sidebar palette, EdgeManager, EngineSync
        ↓ imported by
Phase 4 — Modal System
  ModalManager, ModalShell, 6× Form classes, FieldValidator
        ↓ all three imported by
Phase 5 — Web Component
  WorkflowBuilderElement → <c1x-workflow-builder>
        ↓ npm linked to
Phase 6 — Local Integration
  React demo app + Angular demo app
        ↓ demonstrated by
Phase 8 — Demo Page
  index.html, sample-workflow.json, demo-boot.ts, json-highlighter.ts
        ↓ submitted as
Challenge Submission
  GitHub repo + README.md + live demo page
```

---

## README.md Checklist for Submission

The challenge requires a README explaining how to embed the library. Write it last — after everything works:

- [ ] Project title + one-line description
- [ ] Screenshot or GIF of the demo page
- [ ] Installation section: `npm link` steps (Path A)
- [ ] React integration: 10-line code example
- [ ] Angular integration: 10-line code example
- [ ] Public API reference table: all attributes, methods, events
- [ ] JSON schema reference: node types and their params
- [ ] Local development: how to run the watch build
- [ ] How to run the demo page: `cd demo && npx serve .`

---

You now have the complete plan for all phases — 2 through 8. Every algorithm, every file, every connection is documented. Hand this to Antigravity phase by phase and build it from the ground up.
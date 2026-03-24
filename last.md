# Final Fix Plan — All Remaining Work

---

## Mental Model — What Is Left

After all the LiteGraph fixes, the engine is solid and the canvas works. What remains falls into two categories:

```
Category A — Demo completeness (Phase 8 gaps)
  ├── Tour system (currently a stub)
  ├── JSON preview panel (partially wired)
  └── Demo import path (points to src/ not dist/)

Category B — Phase 6 (does not exist yet)
  ├── React demo app
  └── Angular demo app
```

These two categories are independent. Category A makes the demo page complete for the submission. Category B proves the library works as a real package in real frameworks. Both are required for the challenge submission criteria.

---

## PART A — Demo Page Remaining Gaps (Phase 8)

---

### Fix A.1 — `demo/index.html` — Fix import path from src to dist

**File:** `demo/index.html`

**Current problem:**

```html
<script type="module" src="../src/ui/web-component/index.ts">
```

This imports raw TypeScript source. Browsers cannot run TypeScript. This only works because Vite is serving it in dev mode. For a real demo that runs standalone (without a dev server), it must point to the built output.

**Checklist:**

- [ ] Change the library script import to point to the built dist
- [ ] Add a fallback comment explaining how to build first
- [ ] Verify Shoelace CDN import is present for demo-page-level UI elements
- [ ] Add `<link rel="preconnect">` for CDN domains for faster load

**Algorithm:**

```html
<!-- REMOVE: -->
<script type="module" src="../src/ui/web-component/index.ts"></script>

<!-- ADD: -->
<script type="module" src="../dist/index.js"></script>
<!-- Note: run 'npm run build' in the root folder before opening this demo -->
```

Also add a `<noscript>` fallback and a loading state so the page does not show a blank white screen while the component registers:

```html
<!-- Add inside <body> before the main layout, remove once component loads: -->
<div
  id="loading-screen"
  style="
  position:fixed;inset:0;background:#1A1A2E;
  display:flex;align-items:center;justify-content:center;
  color:white;font-family:system-ui;font-size:18px;z-index:9999
"
>
  Loading C1X Workflow Engine...
</div>

<!-- In demo-boot.ts, on workflow-ready event: -->
<!-- document.getElementById('loading-screen')?.remove() -->
```

---

### Fix A.2 — `demo/scripts/demo-boot.ts` — Complete the boot sequence

**File:** `demo/scripts/demo-boot.ts`

**Current problem:** The boot script exists but is missing several wiring steps — the loading screen removal, the tab switching system, the validation panel rendering, and the toolbar button wiring.

**Checklist:**

- [ ] Remove loading screen on `workflow-ready` event
- [ ] Wire `workflow-change` → update JSON preview panel
- [ ] Wire tab buttons → switch between JSON and Validation views
- [ ] Wire Validate button → call `builder.validateWorkflow()` and render results
- [ ] Wire Export button → copy JSON to clipboard with visual feedback
- [ ] Wire Undo/Redo toolbar buttons → call `builder.undo()` / `builder.redo()`
- [ ] Wire `history:changed` DOM event → update undo/redo button disabled states
- [ ] Call `builder.fitToScreen()` after workflow loads with 100ms delay
- [ ] Initialize `JsonHighlighter` on the output panel
- [ ] Boot the Tour system on first visit

**Algorithm for full boot sequence:**

```typescript
// Step 1 — Wait for DOM
document.addEventListener("DOMContentLoaded", () => {
  const builder = document.getElementById("builder") as any;
  if (!builder) return;

  // Step 2 — Wire workflow-ready BEFORE anything else
  builder.addEventListener("workflow-ready", async () => {
    // Remove loading screen
    document.getElementById("loading-screen")?.remove();

    // Step 3 — Fetch and load sample workflow
    try {
      const res = await fetch("./sample-workflow.json");
      const json = await res.json();
      builder.loadWorkflow(JSON.stringify(json));
    } catch (e) {
      console.error("Failed to load sample workflow:", e);
    }

    // Step 4 — Fit to screen after LiteGraph processes the loaded nodes
    setTimeout(() => builder.fitToScreen(), 150);

    // Step 5 — Boot tour on first visit
    Tour.getInstance().startIfFirstVisit();
  });

  // Step 6 — Wire workflow-change → JSON panel
  builder.addEventListener("workflow-change", (e: CustomEvent) => {
    updateJsonPanel(e.detail.json);
    updateNodeEdgeCount(e.detail.graph);
  });

  // Step 7 — Wire validation-failed → auto-switch to Validation tab
  builder.addEventListener("workflow-validation-failed", (e: CustomEvent) => {
    switchTab("validation");
    renderValidationErrors(e.detail.errors);
  });

  // Step 8 — Wire toolbar buttons
  wireToolbarButtons(builder);

  // Step 9 — Wire tab buttons
  wireTabButtons(builder);
});
```

**Algorithm for `wireToolbarButtons(builder)`:**

```typescript
function wireToolbarButtons(builder: any): void {
  // Undo
  document.getElementById("btn-undo")?.addEventListener("click", () => {
    builder.undo();
  });

  // Redo
  document.getElementById("btn-redo")?.addEventListener("click", () => {
    builder.redo();
  });

  // Validate
  document.getElementById("btn-validate")?.addEventListener("click", () => {
    const result = builder.validateWorkflow();
    switchTab("validation");
    if (result.valid) {
      renderValidationSuccess();
    } else {
      renderValidationErrors(result.errors);
    }
  });

  // Export (copy to clipboard)
  document.getElementById("btn-export")?.addEventListener("click", async () => {
    const json = builder.getWorkflow();
    await navigator.clipboard.writeText(json);
    showToast("JSON copied to clipboard", "success");
  });

  // Fit to screen
  document.getElementById("btn-fit")?.addEventListener("click", () => {
    builder.fitToScreen();
  });

  // Listen for history state changes to update button states
  builder.addEventListener("workflow-history-changed", (e: CustomEvent) => {
    const undoBtn = document.getElementById("btn-undo") as HTMLButtonElement;
    const redoBtn = document.getElementById("btn-redo") as HTMLButtonElement;
    if (undoBtn) undoBtn.disabled = !e.detail.canUndo;
    if (redoBtn) redoBtn.disabled = !e.detail.canRedo;
  });
}
```

**Algorithm for `updateJsonPanel(json)`:**

```typescript
function updateJsonPanel(json: string): void {
  const panel = document.getElementById("json-output");
  if (!panel) return;

  const highlighted = JsonHighlighter.highlight(json);
  panel.innerHTML = highlighted;

  // Scroll to top when content updates — avoids confusing position jumps
  panel.scrollTop = 0;
}
```

**Algorithm for `renderValidationErrors(errors)`:**

```typescript
function renderValidationErrors(errors: ValidationError[]): void {
  const panel = document.getElementById("validation-output");
  if (!panel) return;

  if (errors.length === 0) {
    renderValidationSuccess();
    return;
  }

  panel.innerHTML = `
    <div class="validation-header invalid">
      <span class="validation-icon">❌</span>
      <span>${errors.length} Validation Error${errors.length > 1 ? "s" : ""}</span>
    </div>
    <ul class="error-list">
      ${errors
        .map(
          (err) => `
        <li class="error-item">
          <span class="error-code">${err.code}</span>
          <span class="error-message">${err.message}</span>
          ${err.nodeId ? `<span class="error-node">Node: ${err.nodeId}</span>` : ""}
        </li>
      `,
        )
        .join("")}
    </ul>
    <button id="btn-revalidate" class="revalidate-btn">Run Validation Again</button>
  `;

  document.getElementById("btn-revalidate")?.addEventListener("click", () => {
    const builder = document.getElementById("builder") as any;
    const result = builder.validateWorkflow();
    if (result.valid) renderValidationSuccess();
    else renderValidationErrors(result.errors);
  });
}

function renderValidationSuccess(): void {
  const panel = document.getElementById("validation-output");
  if (!panel) return;

  const builder = document.getElementById("builder") as any;
  const graph = JSON.parse(builder.getWorkflow());
  const nodeCount = graph.nodes?.length ?? 0;
  const edgeCount = graph.edges?.length ?? 0;

  panel.innerHTML = `
    <div class="validation-header valid">
      <span class="validation-icon">✅</span>
      <span>Valid Workflow</span>
    </div>
    <p class="validation-summary">
      ${nodeCount} nodes · ${edgeCount} edges · No errors detected
    </p>
    <button id="btn-revalidate" class="revalidate-btn">Run Validation Again</button>
  `;

  document.getElementById("btn-revalidate")?.addEventListener("click", () => {
    const result = builder.validateWorkflow();
    if (result.valid) renderValidationSuccess();
    else renderValidationErrors(result.errors);
  });
}
```

**Algorithm for `showToast(message, variant)`:**

```typescript
function showToast(
  message: string,
  variant: "success" | "error" | "info",
): void {
  const colors = { success: "#34A853", error: "#EA4335", info: "#1A73E8" };

  const toast = document.createElement("div");
  toast.className = "demo-toast";
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: ${colors[variant]};
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    font-size: 14px;
    font-family: system-ui;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 9999;
    opacity: 0;
    transform: translateY(8px);
    transition: opacity 0.2s ease, transform 0.2s ease;
  `;
  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  });

  // Auto-dismiss after 3 seconds
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    setTimeout(() => toast.remove(), 200);
  }, 3000);
}
```

---

### Fix A.3 — `demo/scripts/tour.ts` — Replace stub with full guided tour

**File:** `demo/scripts/tour.ts`

**Current problem:** The tour is a minimal stub with a "hackathon time constraints" comment. The full 5-step guided tour described in Phase 8 is not implemented.

**Checklist:**

- [ ] `Tour` class with `getInstance()` singleton pattern
- [ ] `startIfFirstVisit()` — checks localStorage, starts if not seen
- [ ] `start()` — builds overlay, shows step 1
- [ ] `next()` — advances to next step
- [ ] `prev()` — goes back one step
- [ ] `skip()` — closes tour, marks as done
- [ ] `complete()` — same as skip but from last step
- [ ] Spotlight cutout using SVG mask over the target element
- [ ] 5 tour steps defined pointing to real DOM elements
- [ ] Keyboard navigation: ArrowRight = next, ArrowLeft = prev, Escape = skip
- [ ] On last step: show "Got it!" button instead of "Next"
- [ ] `localStorage.setItem('c1x-tour-done', 'true')` on skip or complete

**Algorithm for the spotlight overlay:**

The spotlight creates a full-screen dimming layer with a transparent "hole" over the target element. This is done with an SVG `<mask>` element:

```typescript
private createOverlay(): void {
  // Full-screen container
  this.overlayEl = document.createElement('div')
  this.overlayEl.style.cssText = `
    position: fixed; inset: 0; z-index: 9000;
    pointer-events: none;
  `

  // SVG that covers the whole screen
  this.svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  this.svgEl.setAttribute('width', '100%')
  this.svgEl.setAttribute('height', '100%')
  this.svgEl.style.cssText = 'position:absolute;inset:0'

  // Define the mask: white = opaque dim, black cutout = transparent
  this.svgEl.innerHTML = `
    <defs>
      <mask id="tour-mask">
        <rect width="100%" height="100%" fill="white"/>
        <rect id="tour-cutout" rx="8" fill="black"/>
      </mask>
    </defs>
    <rect width="100%" height="100%"
      fill="rgba(0,0,0,0.6)"
      mask="url(#tour-mask)"/>
  `

  this.overlayEl.appendChild(this.svgEl)
  document.body.appendChild(this.overlayEl)
}
```

**Algorithm for `showStep(stepIndex)`:**

```typescript
private showStep(index: number): void {
  const step = this.steps[index]
  this.currentStep = index

  // Step 1 — Find the target element
  const target = document.querySelector(step.targetSelector)
  if (!target) {
    // Target element not found — skip this step
    this.next()
    return
  }

  // Step 2 — Get target's bounding box with padding
  const rect = target.getBoundingClientRect()
  const padding = 8
  const cutoutX = rect.left - padding
  const cutoutY = rect.top - padding
  const cutoutW = rect.width + padding * 2
  const cutoutH = rect.height + padding * 2

  // Step 3 — Update the SVG cutout position
  const cutout = document.getElementById('tour-cutout')
  if (cutout) {
    cutout.setAttribute('x', String(cutoutX))
    cutout.setAttribute('y', String(cutoutY))
    cutout.setAttribute('width', String(cutoutW))
    cutout.setAttribute('height', String(cutoutH))
  }

  // Step 4 — Position the tooltip bubble
  this.positionTooltip(rect, step)

  // Step 5 — Update tooltip content
  this.tooltipEl.querySelector('.tour-title')!.textContent = step.title
  this.tooltipEl.querySelector('.tour-body')!.textContent = step.description
  this.tooltipEl.querySelector('.tour-counter')!.textContent =
    `${index + 1} of ${this.steps.length}`

  // Step 6 — Update buttons
  const prevBtn = this.tooltipEl.querySelector('.tour-prev') as HTMLButtonElement
  const nextBtn = this.tooltipEl.querySelector('.tour-next') as HTMLButtonElement
  prevBtn.style.display = index === 0 ? 'none' : 'inline-flex'
  nextBtn.textContent = index === this.steps.length - 1 ? 'Got it!' : 'Next →'
}
```

**Algorithm for `positionTooltip(targetRect, step)`:**

The tooltip must appear near the target without going off-screen:

```typescript
private positionTooltip(targetRect: DOMRect, step: TourStep): void {
  const tooltip = this.tooltipEl
  const tooltipW = 300  // fixed tooltip width
  const tooltipH = 160  // approximate height
  const margin = 16     // gap between target and tooltip
  const vw = window.innerWidth
  const vh = window.innerHeight

  let top: number
  let left: number

  // Try preferred position (step.position: 'below' | 'above' | 'right' | 'left')
  switch (step.position) {
    case 'below':
      top = targetRect.bottom + margin
      left = targetRect.left + targetRect.width / 2 - tooltipW / 2
      break
    case 'above':
      top = targetRect.top - tooltipH - margin
      left = targetRect.left + targetRect.width / 2 - tooltipW / 2
      break
    case 'right':
      top = targetRect.top + targetRect.height / 2 - tooltipH / 2
      left = targetRect.right + margin
      break
    case 'left':
      top = targetRect.top + targetRect.height / 2 - tooltipH / 2
      left = targetRect.left - tooltipW - margin
      break
  }

  // Clamp to viewport so tooltip never goes off-screen
  left = Math.max(margin, Math.min(left, vw - tooltipW - margin))
  top  = Math.max(margin, Math.min(top,  vh - tooltipH - margin))

  tooltip.style.left = left + 'px'
  tooltip.style.top  = top  + 'px'
}
```

**The 5 tour steps definition:**

```typescript
private readonly steps: TourStep[] = [
  {
    targetSelector: '.wf-sidebar',
    title: 'Node Palette',
    description: 'Drag any node from this sidebar onto the canvas to add it to your workflow.',
    position: 'right'
  },
  {
    targetSelector: 'c1x-workflow-builder',
    title: 'Workflow Canvas',
    description: 'Drop nodes here and connect them by dragging from one node\'s output to another\'s input.',
    position: 'below'
  },
  {
    targetSelector: '.wf-toolbar',
    title: 'Toolbar',
    description: 'Undo, redo, validate your workflow, export JSON, or fit everything to the screen.',
    position: 'below'
  },
  {
    targetSelector: '#json-output',
    title: 'Live JSON Output',
    description: 'Every change you make is instantly reflected here as clean JSON — ready to copy or integrate.',
    position: 'left'
  },
  {
    targetSelector: '#btn-validate',
    title: 'Validation',
    description: 'Click Validate to check your workflow for cycles, missing configurations, and disconnected paths.',
    position: 'below'
  }
]
```

**Keyboard navigation setup:**

```typescript
private setupKeyboard(): void {
  this.keyHandler = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'Enter') this.next()
    if (e.key === 'ArrowLeft')  this.prev()
    if (e.key === 'Escape')     this.skip()
  }
  document.addEventListener('keydown', this.keyHandler)
}

// In skip() and complete():
private cleanup(): void {
  document.removeEventListener('keydown', this.keyHandler)
  this.overlayEl?.remove()
  this.tooltipEl?.remove()
  localStorage.setItem('c1x-tour-done', 'true')
}
```

---

### Fix A.4 — `demo/styles/demo.css` — Add missing styles for validation panel and tour

**File:** `demo/styles/demo.css`

**Checklist:**

- [ ] `.validation-header` — flex row, icon + text, padding 16px
- [ ] `.validation-header.valid` — green left border `4px solid #34A853`
- [ ] `.validation-header.invalid` — red left border `4px solid #EA4335`
- [ ] `.validation-icon` — font-size 20px, margin-right 8px
- [ ] `.error-list` — list-style none, padding 0, margin-top 16px
- [ ] `.error-item` — flex column, padding 12px, border-radius 6px, background `#FFF5F5`, margin-bottom 8px, border-left `3px solid #EA4335`
- [ ] `.error-code` — font-family monospace, font-size 11px, color `#EA4335`, font-weight bold
- [ ] `.error-message` — font-size 13px, color `#202124`, margin-top 4px
- [ ] `.error-node` — font-size 11px, color `#666`, margin-top 4px
- [ ] `.revalidate-btn` — full width, margin-top 16px, padding 10px, border-radius 6px, background `#1A73E8`, color white, cursor pointer, border none
- [ ] `.validation-summary` — font-size 13px, color `#666`, margin-top 8px, padding 16px
- [ ] Tour tooltip styles:
  - [ ] `.tour-tooltip` — position fixed, width 300px, background white, border-radius 12px, padding 20px, box-shadow `0 8px 32px rgba(0,0,0,0.2)`, z-index 9001
  - [ ] `.tour-title` — font-size 15px, font-weight bold, color `#202124`, margin-bottom 8px
  - [ ] `.tour-body` — font-size 13px, color `#666`, line-height 1.5
  - [ ] `.tour-counter` — font-size 11px, color `#999`, margin-bottom 12px
  - [ ] `.tour-actions` — flex row, gap 8px, margin-top 16px, justify-content space-between
  - [ ] `.tour-skip` — font-size 12px, color `#999`, background none, border none, cursor pointer
  - [ ] `.tour-prev`, `.tour-next` — small pill buttons
  - [ ] `.tour-next` — background `#1A73E8`, color white
  - [ ] `.tour-prev` — background `#F1F3F4`, color `#202124`

---

## PART B — Phase 6 React + Angular Demo Apps

---

### Fix B.1 — Create React Demo App

**Location:** Create new folder at same level as the library: `../c1x-react-demo/`

**Checklist:**

- [ ] Scaffold with `npm create vite@latest c1x-react-demo -- --template react-ts`
- [ ] Create `src/declarations.d.ts` — custom element JSX type declaration
- [ ] Create `src/components/WorkflowBuilderWrapper.tsx`
- [ ] Create `src/components/JsonPreviewPanel.tsx`
- [ ] Create `src/components/Toolbar.tsx`
- [ ] Create `src/App.tsx` — wires everything together
- [ ] Create `src/App.css` — demo layout styles
- [ ] Update `index.html` title to `C1X Workflow Builder — React Demo`
- [ ] Add npm link instructions to `README.md`

**Algorithm for `src/declarations.d.ts`:**

This file tells TypeScript about the custom element so `<c1x-workflow-builder>` does not cause type errors:

```typescript
import type { WorkflowGraph, ValidationResult } from 'c1x-workflow-builder'

// Extend the HTML element interface so ref.current has the public API methods
interface C1XWorkflowBuilderElement extends HTMLElement {
  getWorkflow(): string
  loadWorkflow(json: string): boolean
  validateWorkflow(): ValidationResult
  undo(): void
  redo(): void
  clearWorkflow(): void
  fitToScreen(): void
  setReadOnly(bool: boolean): void
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'c1x-workflow-builder': React.DetailedHTMLProps
        React.HTMLAttributes<HTMLElement> & {
          'workflow-id'?: string
          'readonly'?: boolean
          'show-json-preview'?: boolean
          'theme'?: 'light' | 'dark'
          'max-history'?: number
        },
        C1XWorkflowBuilderElement
      >
    }
  }

  interface HTMLElementTagNameMap {
    'c1x-workflow-builder': C1XWorkflowBuilderElement
  }
}
```

**Algorithm for `WorkflowBuilderWrapper.tsx`:**

```typescript
import { useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import 'c1x-workflow-builder'  // ← side effect import, registers the custom element

// What the parent can call via ref
export interface WorkflowBuilderRef {
  getWorkflow: () => string
  loadWorkflow: (json: string) => boolean
  validateWorkflow: () => any
  undo: () => void
  redo: () => void
  fitToScreen: () => void
}

interface Props {
  workflowId?: string
  onWorkflowChange?: (detail: { workflowId: string; graph: any; json: string }) => void
  onReady?: () => void
  onValidationFailed?: (errors: any[]) => void
  onHistoryChanged?: (detail: { canUndo: boolean; canRedo: boolean }) => void
  readOnly?: boolean
  theme?: 'light' | 'dark'
}

export const WorkflowBuilderWrapper = forwardRef<WorkflowBuilderRef, Props>(
  ({ workflowId = 'react-demo-001', onWorkflowChange, onReady,
     onValidationFailed, onHistoryChanged, readOnly, theme }, ref) => {

    const elRef = useRef<C1XWorkflowBuilderElement>(null)

    // Expose imperative API to parent via ref
    useImperativeHandle(ref, () => ({
      getWorkflow: () => elRef.current?.getWorkflow() ?? '{}',
      loadWorkflow: (json) => elRef.current?.loadWorkflow(json) ?? false,
      validateWorkflow: () => elRef.current?.validateWorkflow(),
      undo: () => elRef.current?.undo(),
      redo: () => elRef.current?.redo(),
      fitToScreen: () => elRef.current?.fitToScreen()
    }))

    // Wire custom events in useEffect — not as JSX props
    // because custom event names with hyphens do not work as JSX event props
    useEffect(() => {
      const el = elRef.current
      if (!el) return

      const handleChange = (e: Event) => onWorkflowChange?.((e as CustomEvent).detail)
      const handleReady  = () => onReady?.()
      const handleFailed = (e: Event) => onValidationFailed?.((e as CustomEvent).detail.errors)
      const handleHistory= (e: Event) => onHistoryChanged?.((e as CustomEvent).detail)

      el.addEventListener('workflow-change', handleChange)
      el.addEventListener('workflow-ready', handleReady)
      el.addEventListener('workflow-validation-failed', handleFailed)
      el.addEventListener('workflow-history-changed', handleHistory)

      // Cleanup on unmount — critical to prevent memory leaks
      return () => {
        el.removeEventListener('workflow-change', handleChange)
        el.removeEventListener('workflow-ready', handleReady)
        el.removeEventListener('workflow-validation-failed', handleFailed)
        el.removeEventListener('workflow-history-changed', handleHistory)
      }
    }, [onWorkflowChange, onReady, onValidationFailed, onHistoryChanged])

    return (
      <c1x-workflow-builder
        ref={elRef as any}
        workflow-id={workflowId}
        theme={theme}
        {...(readOnly ? { readonly: true } : {})}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    )
  }
)
```

**Algorithm for `src/App.tsx`:**

```typescript
import { useRef, useState, useCallback, useEffect } from 'react'
import { WorkflowBuilderWrapper, WorkflowBuilderRef } from './components/WorkflowBuilderWrapper'
import { JsonPreviewPanel } from './components/JsonPreviewPanel'
import { Toolbar } from './components/Toolbar'
import sampleWorkflow from './sample-workflow.json'

export default function App() {
  const builderRef = useRef<WorkflowBuilderRef>(null)
  const [workflowJson, setWorkflowJson] = useState<string>('{}')
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [activeTab, setActiveTab] = useState<'json' | 'validation'>('json')
  const [validationResult, setValidationResult] = useState<any>(null)
  const [isReady, setIsReady] = useState(false)

  // Load sample workflow once builder is ready
  const handleReady = useCallback(() => {
    setIsReady(true)
    builderRef.current?.loadWorkflow(JSON.stringify(sampleWorkflow))
    setTimeout(() => builderRef.current?.fitToScreen(), 150)
  }, [])

  const handleWorkflowChange = useCallback((detail: any) => {
    setWorkflowJson(detail.json)
  }, [])

  const handleHistoryChanged = useCallback((detail: any) => {
    setCanUndo(detail.canUndo)
    setCanRedo(detail.canRedo)
  }, [])

  const handleValidate = useCallback(() => {
    const result = builderRef.current?.validateWorkflow()
    setValidationResult(result)
    setActiveTab('validation')
  }, [])

  const handleExport = useCallback(async () => {
    const json = builderRef.current?.getWorkflow() ?? '{}'
    await navigator.clipboard.writeText(json)
  }, [])

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-logo">C1X Workflow Engine</div>
        <Toolbar
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={() => builderRef.current?.undo()}
          onRedo={() => builderRef.current?.redo()}
          onValidate={handleValidate}
          onExport={handleExport}
          onFitScreen={() => builderRef.current?.fitToScreen()}
        />
      </header>

      <main className="app-main">
        <section className="builder-section">
          {!isReady && <div className="loading-overlay">Loading...</div>}
          <WorkflowBuilderWrapper
            ref={builderRef}
            workflowId="react-demo-001"
            onWorkflowChange={handleWorkflowChange}
            onReady={handleReady}
            onHistoryChanged={handleHistoryChanged}
          />
        </section>

        <aside className="output-section">
          <div className="output-tabs">
            <button
              className={activeTab === 'json' ? 'active' : ''}
              onClick={() => setActiveTab('json')}
            >JSON Output</button>
            <button
              className={activeTab === 'validation' ? 'active' : ''}
              onClick={() => setActiveTab('validation')}
            >Validation</button>
          </div>
          <div className="output-body">
            {activeTab === 'json' && <JsonPreviewPanel json={workflowJson} />}
            {activeTab === 'validation' && (
              <ValidationPanel result={validationResult} onRevalidate={handleValidate} />
            )}
          </div>
        </aside>
      </main>
    </div>
  )
}
```

---

### Fix B.2 — Create Angular Demo App

**Location:** `../c1x-angular-demo/`

**Checklist:**

- [ ] Scaffold: `ng new c1x-angular-demo --routing=false --style=css --standalone=false`
- [ ] Add `CUSTOM_ELEMENTS_SCHEMA` to `app.module.ts`
- [ ] Add `import 'c1x-workflow-builder'` to `main.ts`
- [ ] Create `WorkflowBuilderComponent`
- [ ] Create `JsonPreviewComponent`
- [ ] Create `ValidationPanelComponent`
- [ ] Create `ToolbarComponent`
- [ ] Update `AppComponent` template to assemble everything
- [ ] Add `zone.run()` wrapper for all custom event handlers

**Algorithm for `app.module.ts`:**

```typescript
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { BrowserModule } from "@angular/platform-browser";
import { AppComponent } from "./app.component";
import { WorkflowBuilderComponent } from "./workflow-builder/workflow-builder.component";
import { JsonPreviewComponent } from "./json-preview/json-preview.component";
import { ToolbarComponent } from "./toolbar/toolbar.component";

@NgModule({
  declarations: [
    AppComponent,
    WorkflowBuilderComponent,
    JsonPreviewComponent,
    ToolbarComponent,
  ],
  imports: [BrowserModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // ← allows <c1x-workflow-builder> tag
  bootstrap: [AppComponent],
})
export class AppModule {}
```

**Algorithm for `workflow-builder.component.ts`:**

The key challenge in Angular is that custom DOM events fire outside Zone.js — Angular's change detection does not know they happened. Every event handler must be wrapped in `this.zone.run()`:

```typescript
import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  NgZone,
  Output,
  EventEmitter,
} from "@angular/core";

@Component({
  selector: "app-workflow-builder",
  template: `
    <div style="width:100%;height:100%">
      <c1x-workflow-builder
        #builder
        workflow-id="angular-demo-001"
        [attr.readonly]="isReadOnly ? '' : null"
        [attr.theme]="theme"
      >
      </c1x-workflow-builder>
    </div>
  `,
})
export class WorkflowBuilderComponent implements AfterViewInit, OnDestroy {
  @ViewChild("builder", { static: true }) builderRef!: ElementRef;
  @Output() workflowChange = new EventEmitter<any>();
  @Output() ready = new EventEmitter<void>();
  @Output() historyChanged = new EventEmitter<any>();

  isReadOnly = false;
  theme: "light" | "dark" = "light";

  private handlers: Array<{ event: string; fn: EventListener }> = [];

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    const el = this.builderRef.nativeElement;

    // Helper that wraps handler in zone.run for change detection
    const addListener = (event: string, handler: (e: CustomEvent) => void) => {
      const fn: EventListener = (e) => {
        this.zone.run(() => handler(e as CustomEvent));
      };
      el.addEventListener(event, fn);
      this.handlers.push({ event, fn }); // store for cleanup
    };

    addListener("workflow-ready", () => {
      this.loadSampleWorkflow();
      this.ready.emit();
    });

    addListener("workflow-change", (e) => {
      this.workflowChange.emit(e.detail);
    });

    addListener("workflow-history-changed", (e) => {
      this.historyChanged.emit(e.detail);
    });
  }

  ngOnDestroy(): void {
    const el = this.builderRef.nativeElement;
    // Remove all listeners — prevents memory leaks
    for (const { event, fn } of this.handlers) {
      el.removeEventListener(event, fn);
    }
  }

  private async loadSampleWorkflow(): Promise<void> {
    const res = await fetch("assets/sample-workflow.json");
    const json = await res.json();
    this.builderRef.nativeElement.loadWorkflow(JSON.stringify(json));
    setTimeout(() => this.builderRef.nativeElement.fitToScreen(), 150);
  }

  // Public methods callable from parent component via @ViewChild
  getWorkflow(): string {
    return this.builderRef.nativeElement.getWorkflow();
  }
  validate(): any {
    return this.builderRef.nativeElement.validateWorkflow();
  }
  undo(): void {
    this.builderRef.nativeElement.undo();
  }
  redo(): void {
    this.builderRef.nativeElement.redo();
  }
  fitToScreen(): void {
    this.builderRef.nativeElement.fitToScreen();
  }
}
```

**Algorithm for `app.component.ts` — assembles everything:**

```typescript
@Component({
  selector: "app-root",
  template: `
    <div class="app-layout">
      <header class="app-header">
        <span class="app-title">C1X Workflow Engine — Angular Demo</span>
        <app-toolbar
          [canUndo]="canUndo"
          [canRedo]="canRedo"
          (undo)="builder.undo()"
          (redo)="builder.redo()"
          (validate)="onValidate()"
          (export)="onExport()"
          (fitScreen)="builder.fitToScreen()"
        >
        </app-toolbar>
      </header>

      <main class="app-main">
        <section class="builder-section">
          <app-workflow-builder
            #builder
            (workflowChange)="onWorkflowChange($event)"
            (historyChanged)="onHistoryChanged($event)"
          >
          </app-workflow-builder>
        </section>

        <aside class="output-section">
          <div class="output-tabs">
            <button
              [class.active]="activeTab === 'json'"
              (click)="activeTab = 'json'"
            >
              JSON Output
            </button>
            <button
              [class.active]="activeTab === 'validation'"
              (click)="activeTab = 'validation'"
            >
              Validation
            </button>
          </div>
          <div class="output-body">
            <app-json-preview
              *ngIf="activeTab === 'json'"
              [json]="workflowJson"
            >
            </app-json-preview>
          </div>
        </aside>
      </main>
    </div>
  `,
})
export class AppComponent {
  @ViewChild("builder") builder!: WorkflowBuilderComponent;
  workflowJson = "{}";
  canUndo = false;
  canRedo = false;
  activeTab: "json" | "validation" = "json";

  onWorkflowChange(detail: any): void {
    this.workflowJson = detail.json;
  }

  onHistoryChanged(detail: any): void {
    this.canUndo = detail.canUndo;
    this.canRedo = detail.canRedo;
  }

  onValidate(): void {
    this.builder.validate();
    this.activeTab = "validation";
  }

  async onExport(): Promise<void> {
    const json = this.builder.getWorkflow();
    await navigator.clipboard.writeText(json);
  }
}
```

---

### Fix B.3 — npm link setup for both demo apps

**Checklist:**

- [ ] In library root: `npm run build` → confirm `dist/` has `index.js`, `index.cjs`, `index.d.ts`
- [ ] In library root: `npm link`
- [ ] In `c1x-react-demo/`: `npm install` then `npm link c1x-workflow-builder`
- [ ] In `c1x-angular-demo/`: `npm install` then `npm link c1x-workflow-builder`
- [ ] Copy `demo/sample-workflow.json` to `c1x-angular-demo/src/assets/sample-workflow.json`
- [ ] Add a `dev:watch` script to library `package.json`: `"dev:watch": "vite build --watch"`
- [ ] Verify both apps can import: `import 'c1x-workflow-builder'` without TypeScript errors

---

## Full Execution Order

```
BATCH A — Demo page completion
  Fix A.1 → demo/index.html              fix import path + loading screen
  Fix A.2 → demo/scripts/demo-boot.ts    complete boot sequence + all wiring
  Fix A.3 → demo/scripts/tour.ts         full 5-step guided tour
  Fix A.4 → demo/styles/demo.css         validation panel + tour styles

  ✓ Verify: open demo/index.html (after npm run build)
            sample workflow loads, tour appears, JSON panel updates live,
            validation panel shows results, all toolbar buttons work

BATCH B — Phase 6 integration
  Fix B.1 → create c1x-react-demo/       scaffold + all components
  Fix B.2 → create c1x-angular-demo/     scaffold + all components
  Fix B.3 → npm link setup               link library into both apps

  ✓ Verify React:   npm run dev in c1x-react-demo
                    component renders, workflow loads, events fire,
                    TypeScript has zero errors
  ✓ Verify Angular: ng serve in c1x-angular-demo
                    no unknown-element warnings, zone.run wires correctly,
                    getWorkflow() returns valid JSON

FINAL — Challenge submission checklist
  ✓ GitHub repo pushed with all source code
  ✓ README.md has React embed example
  ✓ README.md has Angular embed example
  ✓ README.md has npm link instructions
  ✓ Demo page works standalone after npm run build
  ✓ npm run build passes with zero warnings
  ✓ npm test passes
```

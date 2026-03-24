# Fix Plan — Phase by Phase (Full Algorithm Detail)

---

## The Big Picture of What Needs Fixing

Before diving into each phase, understand the **root cause** of most issues. The codebase was built with the right structure but with **placeholder wiring** — files exist, classes exist, but the connections between them were left as stubs, TODOs, or null values. Think of it as a city where all the buildings were constructed but the roads between them were never paved.

```
Current State:
CanvasManager ──null──→ EdgeManager (CRASHES on boot)
BaseNode ──emits 'node:dblclick'──→ nobody listening (MODAL NEVER OPENS)
WorkflowBuilderElement ──ignores attrs──→ Engine gets defaults (CONFIG LOST)
WorkflowEngine ──has no loadJSON──→ clearWorkflow calls it (RUNTIME ERROR)

Target State:
CanvasManager ──real LiteGraph objects──→ EdgeManager (safe)
BaseNode ──emits 'node:dblclick'──→ EngineSync catches──→ ModalManager.open()
WorkflowBuilderElement ──reads attrs──→ Engine gets correct config
WorkflowEngine ──exportJSON/importJSON──→ clearWorkflow uses correct method
```

---

## Phase 3 Fixes — Replace Custom Renderer with Real LiteGraph Pipeline

---

### Why This Needs a Full Replacement

The current `canvas-renderer.ts` is a custom Canvas 2D implementation. LiteGraph has its own internal rendering pipeline via `LGraph` + `LGraphCanvas`. These two cannot coexist cleanly — you cannot bolt LiteGraph on top of a custom renderer because LiteGraph owns the canvas element and the render loop. The custom renderer must be removed and replaced with LiteGraph's pipeline directly.

The good news: your node class files (`audience-node.ts`, `wait-node.ts`, etc.) and your `base-node.ts` already extend the right shape. They just need to be registered with LiteGraph properly and connected to a real `LGraph` instance.

---

### Fix 3.1 — `canvas-manager.ts` — Replace null stubs with real LiteGraph boot

**File:** `src/ui/canvas/canvas/canvas-manager.ts`

**Current problem:**

```
lgraph: any = null    ← EdgeManager gets null, crashes on .onNodeConnectionChange
lcanvas: any = null   ← EngineSync gets null, crashes on .add()
```

**What to change:** Full replacement of the initialization block.

#### Algorithm

**Step 1 — Import LiteGraph correctly**
At the top of the file:

```typescript
import { LGraph, LGraphCanvas, LiteGraph } from "litegraph.js";
```

If litegraph does not have TypeScript types, add `declare module 'litegraph.js'` in a `.d.ts` file in `src/`.

**Step 2 — Change property declarations**

```typescript
// REMOVE:
lgraph: any = null
lcanvas: any = null

// ADD:
lgraph!: LGraph
lcanvas!: LGraphCanvas
private renderLoopId: number | null = null
private resizeObserver!: ResizeObserver
```

**Step 3 — Rewrite `initialize(container: HTMLElement)` method**

The full algorithm for initialization:

1. Create the `<canvas>` element:

   ```typescript
   const canvas = document.createElement("canvas");
   canvas.style.width = "100%";
   canvas.style.height = "100%";
   canvas.style.display = "block";
   container.appendChild(canvas);
   this.canvasEl = canvas;
   ```

2. Set initial pixel dimensions accounting for device pixel ratio:

   ```typescript
   const setSize = () => {
     const dpr = window.devicePixelRatio || 1;
     const w = container.clientWidth;
     const h = container.clientHeight;
     canvas.width = w * dpr;
     canvas.height = h * dpr;
     canvas.style.width = w + "px";
     canvas.style.height = h + "px";
   };
   setSize();
   ```

3. Create the LGraph instance:

   ```typescript
   this.lgraph = new LGraph();
   ```

4. Create the LGraphCanvas instance — this is what attaches LiteGraph's render loop to the canvas element:

   ```typescript
   this.lcanvas = new LGraphCanvas(canvas, this.lgraph);
   ```

5. Configure LiteGraph global settings — must happen AFTER LGraphCanvas creation:

   ```typescript
   this.lcanvas.allow_reconnect_links = true;
   this.lcanvas.render_canvas_border = false;
   this.lcanvas.background_image = "";
   LiteGraph.node_box_coloured_by_mode = false;
   LiteGraph.CONNECTING_LINK_COLOR = "#1A73E8";
   ```

6. Set up the custom grid background by overriding the background render:

   ```typescript
   this.lcanvas.onBackgroundRender = () => {
     this.drawGrid();
   };
   ```

   The `drawGrid()` method:

   ```
   1. Get ctx from this.lcanvas.ctx
   2. Fill background: ctx.fillStyle = '#F8F9FA', fillRect full canvas
   3. Calculate gridSize = 20 * this.lcanvas.scale
   4. Calculate offsetX = (this.lcanvas.offset[0] % gridSize + gridSize) % gridSize
   5. Calculate offsetY = (this.lcanvas.offset[1] % gridSize + gridSize) % gridSize
   6. ctx.fillStyle = '#E0E0E0'
   7. Loop x from offsetX to canvas.width step gridSize
   8. Loop y from offsetY to canvas.height step gridSize
   9. ctx.fillRect(x - 0.5, y - 0.5, 1, 1) — tiny dot at each intersection
   ```

   Note: The modulo trick `(offset % size + size) % size` handles negative offsets when the user pans left — standard infinite grid math.

7. Set up ResizeObserver:

   ```typescript
   this.resizeObserver = new ResizeObserver(() => {
     setSize();
     this.lcanvas.resize();
   });
   this.resizeObserver.observe(container);
   ```

8. Start the LiteGraph render loop:

   ```typescript
   this.lgraph.start();
   ```

9. Register all node types with LiteGraph — this must happen before any node is added:
   ```typescript
   this.registerNodeTypes();
   ```

**Step 4 — Write `registerNodeTypes()` method**

LiteGraph requires node classes to be registered before use. Each node class must have a `static title` and optionally a `static color`:

```typescript
private registerNodeTypes(): void {
  // Guard — only register if not already registered
  if (!LiteGraph.registered_node_types['c1x/audience']) {
    LiteGraph.registerNodeType('c1x/audience', AudienceNode)
    LiteGraph.registerNodeType('c1x/wait', WaitNode)
    LiteGraph.registerNodeType('c1x/filter', FilterNode)
    LiteGraph.registerNodeType('c1x/action', ActionNode)
    LiteGraph.registerNodeType('c1x/split', SplitNode)
    LiteGraph.registerNodeType('c1x/end', EndNode)
  }
}
```

**Step 5 — Rewrite `addNodeToCanvas(type, position)` method**

This is called by the sidebar drop handler:

```
1. Map your NodeType enum to LiteGraph type string:
   const typeMap = { audience: 'c1x/audience', wait: 'c1x/wait', ... }
   const lgType = typeMap[type]
   if (!lgType) return null

2. Create the node:
   const lgNode = LiteGraph.createNode(lgType)
   if (!lgNode) return null

3. Set position:
   lgNode.pos = [position.x, position.y]

4. Add to graph:
   this.lgraph.add(lgNode)

5. Return lgNode — caller (EngineSync) needs the LiteGraph node reference
```

**Step 6 — Rewrite `destroy()` method**

```
1. this.lgraph.stop()           — stops render loop
2. this.resizeObserver.disconnect()
3. this.canvasEl?.remove()
4. this.lgraph = null as any
5. this.lcanvas = null as any
```

---

### Fix 3.2 — `canvas-renderer.ts` — Remove and replace with LiteGraph delegation

**File:** `src/ui/canvas/canvas/canvas-renderer.ts`

**Current problem:** This entire file is a custom Canvas 2D renderer. It handles node drawing, edge drawing, hit testing — all things LiteGraph handles natively. Keeping it creates two competing render systems.

**What to do:** Delete this file entirely. Move any unique logic it contains (like node color lookup) into `base-node.ts`. The rendering responsibility moves fully to LiteGraph.

**Checklist:**

- [ ] Copy any unique helper functions (color maps, size constants) into `base-node.ts` before deleting
- [ ] Delete `canvas-renderer.ts`
- [ ] Remove all imports of `CanvasRenderer` from other files — grep for `canvas-renderer` across `src/`
- [ ] Verify `canvas-manager.ts` no longer references `CanvasRenderer`
- [ ] Verify `renderer.ts` no longer references `CanvasRenderer`

---

### Fix 3.3 — `base-node.ts` — Wire into real LiteGraph lifecycle methods

**File:** `src/ui/canvas/nodes/base-node.ts`

**Current problem:** The class structure is correct but the LiteGraph lifecycle hooks (`onDrawBackground`, `onDrawForeground`, `onDblClick`, `onRemoved`) are either empty or incorrectly wired.

#### Algorithm for each lifecycle method

**`onDrawBackground(ctx: CanvasRenderingContext2D)`**

LiteGraph calls this every frame for the node body. This replaces everything the custom canvas-renderer was doing:

```
1. const [w, h] = this.size
2. ctx.save()
3. Draw rounded rectangle background:
   ctx.beginPath()
   ctx.roundRect(0, 0, w, h, 8)
   ctx.fillStyle = this.getBodyColor()
   ctx.fill()
   ctx.strokeStyle = this.getBorderColor()
   ctx.lineWidth = 1.5
   ctx.stroke()

4. Draw status indicator in top-right corner (8px circle):
   const statusColor = this.nodeStatus === 'CONFIGURED' ? '#34A853'
                     : this.nodeStatus === 'INVALID'     ? '#EA4335'
                     : '#FBBC04'  // UNCONFIGURED = orange
   ctx.beginPath()
   ctx.arc(w - 12, 12, 5, 0, Math.PI * 2)
   ctx.fillStyle = statusColor
   ctx.fill()

5. ctx.restore()
```

**`onDrawForeground(ctx: CanvasRenderingContext2D)`**

Draws text content on top of the background:

```
1. ctx.save()
2. ctx.font = '11px Inter, system-ui, sans-serif'
3. ctx.fillStyle = '#202124'

4. Draw type label at top:
   ctx.font = 'bold 11px Inter, system-ui, sans-serif'
   ctx.fillStyle = '#666'
   ctx.fillText(this.getTypeLabel().toUpperCase(), 10, 16)

5. If params exist, draw param summary:
   const summary = this.formatParamSummary()
   if (summary) {
     ctx.font = '12px Inter, system-ui, sans-serif'
     ctx.fillStyle = '#202124'
     // Word wrap if summary is long:
     wrapText(ctx, summary, 10, 34, this.size[0] - 20, 16)
   }

6. ctx.restore()
```

Helper `wrapText(ctx, text, x, y, maxWidth, lineHeight)`:

```
1. Split text by spaces into words array
2. currentLine = ''
3. For each word:
   testLine = currentLine + ' ' + word
   if ctx.measureText(testLine).width > maxWidth AND currentLine !== '':
     ctx.fillText(currentLine, x, y)
     currentLine = word
     y += lineHeight
   else:
     currentLine = testLine
4. ctx.fillText(currentLine, x, y)  — draw last line
```

**`onDblClick(event, pos, canvas)`**

LiteGraph fires this when the user double-clicks a node. This is the trigger for the modal:

```
1. this.engine.events.emit('node:dblclick', {
     nodeId: this.workflowNodeId,
     nodeType: this.workflowNodeType,
     params: this.currentParams
   })
2. event.preventDefault()  — prevent LiteGraph's default title-edit behavior
3. event.stopPropagation()
```

**`onRemoved()`**

LiteGraph fires this when a node is deleted from the graph (user pressed Delete key or right-click menu):

```
1. if (this.workflowNodeId && this.engine) {
     this.engine.deleteNode(this.workflowNodeId)
   }
```

**`markConfigured(params: any)`** — public method called by EngineSync:

```
1. this.currentParams = params
2. this.nodeStatus = 'CONFIGURED'
3. this.setDirtyCanvas(true, true)  — LiteGraph method that triggers a redraw
```

**`markInvalid(errors: string[])`:**

```
1. this.nodeStatus = 'INVALID'
2. this.validationErrors = errors
3. this.setDirtyCanvas(true, true)
```

**`markUnconfigured()`:**

```
1. this.currentParams = null
2. this.nodeStatus = 'UNCONFIGURED'
3. this.setDirtyCanvas(true, true)
```

---

### Fix 3.4 — `edge-manager.ts` — Fix null crash and real connection interception

**File:** `src/ui/canvas/canvas/edge-manager.ts`

**Current problem:**

```typescript
this.lgraph.onNodeConnectionChange = ...  // lgraph is null → CRASHES
```

**What to change:** The EdgeManager must receive REAL `lgraph` and `lcanvas` instances, and must only wire itself AFTER those objects exist.

#### Algorithm

**Step 1 — Change constructor signature**

The EdgeManager should not receive lgraph/lcanvas in the constructor at all. Instead it should receive the `CanvasManager` instance and access lgraph/lcanvas through it AFTER initialization:

```typescript
constructor(
  private engine: WorkflowEngine,
  private canvasManager: CanvasManager  // ← not lgraph/lcanvas directly
) {}

// Called by renderer.ts AFTER canvasManager.initialize() completes:
initialize(): void {
  const { lgraph, lcanvas } = this.canvasManager
  // NOW it is safe to wire:
  lgraph.onNodeConnectionChange = this.onConnectionChange.bind(this)
  lcanvas.onNodeConnectionChange = this.onConnectionChange.bind(this)
}
```

**Step 2 — Implement `onConnectionChange(type, node, slot, targetNode, targetSlot)`**

LiteGraph fires this after a connection is made or removed. The `type` parameter tells you which:

```
1. If type === LiteGraph.INPUT (connection was just made):
   a. Get source node: the node whose OUTPUT was connected
      In LiteGraph, when connecting output→input, the event fires on the INPUT node
      So the source is: lgraph.getNodeById(targetNode.inputs[targetSlot]?.link)
      Actually simpler: use lgraph.links to find the link, get source from there

   b. Get source workflowNodeId: sourceNode.workflowNodeId
   c. Get target workflowNodeId: targetNode.workflowNodeId

   d. Run cycle check BEFORE committing to engine:
      const result = engine.connectNodes(sourceWfId, targetWfId)
      if (result.error) {
        // Remove the link LiteGraph just made:
        lgraph.disconnectNodeInput(targetNode, targetSlot)
        // Show brief error toast
        showConnectionError(result.error.message)
        return
      }

      e. Store in edgeIdMap: edgeIdMap.set(linkId, result.edge.id)

2. If type === LiteGraph.OUTPUT (connection was removed):
   a. Find the workflowEdgeId from edgeIdMap using the old link ID
   b. engine.deleteEdge(workflowEdgeId)
   c. Remove from edgeIdMap
```

**Step 3 — Implement `showConnectionError(message)`**

A non-blocking toast notification that auto-dismisses:

```
1. Create a div with class 'connection-error-toast'
2. Style: position fixed, bottom 20px, right 20px, background #EA4335, color white
          padding 12px 20px, border-radius 8px, z-index 9999
3. Set textContent = message
4. Append to document.body
5. setTimeout(() => toast.remove(), 3000)
6. Animate in: opacity 0 → 1 over 200ms
```

---

### Fix 3.5 — `engine-sync.ts` — Fix null safety and add `node:dblclick` relay

**File:** `src/ui/canvas/sync/engine-sync.ts`

**Current problem:** EngineSync receives null lgraph/lcanvas from the old CanvasManager. Also, `node:dblclick` is emitted by nodes but never forwarded to ModalManager.

#### Algorithm

**Step 1 — Change constructor to receive CanvasManager, not lgraph/lcanvas**

Same pattern as EdgeManager fix — receive `canvasManager` and access lgraph/lcanvas after initialization:

```typescript
constructor(
  private engine: WorkflowEngine,
  private canvasManager: CanvasManager,
  private onNodeDblClick: (nodeId: string, nodeType: string, params: any) => void
) {}

initialize(): void {
  const { lgraph } = this.canvasManager
  this.setupEngineListeners()
  this.setupLGraphListeners(lgraph)
}
```

**Step 2 — Add `node:dblclick` listener in `setupEngineListeners()`**

```typescript
this.engine.events.on("node:dblclick", (payload) => {
  this.onNodeDblClick(payload.nodeId, payload.nodeType, payload.params);
});
```

The `onNodeDblClick` callback is passed in from `renderer.ts` which knows about `ModalManager`. This keeps EngineSync decoupled from the modal system.

**Step 3 — Fix `onLGraphNodeAdded` with the `isSyncing` guard**

```typescript
private isSyncing = false

private onLGraphNodeAdded(lgNode: any): void {
  if (this.isSyncing) return  // ← prevents infinite loop during loadGraph

  const nodeType = lgNode.type?.replace('c1x/', '') as NodeType
  const position = { x: lgNode.pos[0], y: lgNode.pos[1] }

  const result = this.engine.addNode(nodeType, position)
  if (result.node) {
    lgNode.workflowNodeId = result.node.id
    lgNode.workflowNodeType = nodeType
    lgNode.engine = this.engine
    this.nodeIdMap.set(lgNode.id, result.node.id)
    this.reverseNodeIdMap.set(result.node.id, lgNode.id)
  }
}
```

**Step 4 — Fix `onEngineGraphLoaded` with isSyncing flag**

```typescript
onEngineGraphLoaded(graph: WorkflowGraph): void {
  this.isSyncing = true  // ← set BEFORE lgraph.clear() so onNodeRemoved doesn't fire engine calls

  try {
    this.canvasManager.lgraph.clear()
    this.nodeIdMap.clear()
    this.reverseNodeIdMap.clear()
    this.edgeIdMap.clear()

    // Step 1: Add all nodes
    for (const node of graph.nodes) {
      const lgNode = LiteGraph.createNode('c1x/' + node.type)
      if (!lgNode) continue
      lgNode.pos = [node.position.x, node.position.y]
      lgNode.workflowNodeId = node.id
      lgNode.workflowNodeType = node.type
      lgNode.engine = this.engine
      if (node.params && Object.keys(node.params).length > 0) {
        lgNode.markConfigured(node.params)
      }
      this.canvasManager.lgraph.add(lgNode)
      this.nodeIdMap.set(lgNode.id, node.id)
      this.reverseNodeIdMap.set(node.id, lgNode.id)
    }

    // Step 2: Add all edges
    for (const edge of graph.edges) {
      const sourceLgId = this.reverseNodeIdMap.get(edge.source)
      const targetLgId = this.reverseNodeIdMap.get(edge.target)
      if (sourceLgId == null || targetLgId == null) continue

      const sourceLgNode = this.canvasManager.lgraph.getNodeById(sourceLgId)
      const targetLgNode = this.canvasManager.lgraph.getNodeById(targetLgId)
      if (!sourceLgNode || !targetLgNode) continue

      // Connect output slot 0 of source to input slot 0 of target:
      this.canvasManager.lgraph.connect(sourceLgId, 0, targetLgId, 0)
    }

    // Step 3: Fit to screen after a render tick
    setTimeout(() => {
      this.canvasManager.lcanvas.fitToView()
    }, 50)

  } finally {
    this.isSyncing = false  // ← always reset even if something throws
  }
}
```

---

### Fix 3.6 — `renderer.ts` — Rewire initialization order and add `node:dblclick` bridge

**File:** `src/ui/canvas/renderer.ts`

**Current problem:** EdgeManager and EngineSync are created with null values from CanvasManager before initialization. Also the dblclick → modal bridge is missing.

#### Algorithm for new initialization order

```
constructor(container, engine, modalOpenCallback):
  1. this.engine = engine
  2. this.modalOpenCallback = modalOpenCallback  ← NEW: passed from web component
  3. this.canvasManager = new CanvasManager()
  4. this.edgeManager = new EdgeManager(engine, this.canvasManager)
  5. this.engineSync = new EngineSync(
       engine,
       this.canvasManager,
       this.handleNodeDblClick.bind(this)  ← NEW: dblclick relay
     )

initialize(container):
  1. Build DOM layout:
     wrapper div (flex row)
     ├── sidebarEl = sidebar.getElement()
     └── canvasContainer div (flex 1)
  2. container.appendChild(wrapper)
  3. this.canvasManager.initialize(canvasContainer)  ← NOW lgraph/lcanvas exist
  4. this.edgeManager.initialize()                   ← safe to wire now
  5. this.engineSync.initialize()                    ← safe to wire now
  6. this.sidebar = new Sidebar(engine)
  7. wrapper.prepend(this.sidebar.getElement())
  8. Listen to engine 'graph:loaded' event → call engineSync.onEngineGraphLoaded(graph)
```

**`handleNodeDblClick(nodeId, nodeType, params)`:**

```typescript
private handleNodeDblClick(nodeId: string, nodeType: string, params: any): void {
  if (this.modalOpenCallback) {
    this.modalOpenCallback(nodeId, nodeType, params)
  }
}
```

**`setReadOnly(bool)`:**

```typescript
setReadOnly(bool: boolean): void {
  this.canvasManager.lcanvas.read_only = bool  // LiteGraph built-in property
  if (bool) {
    this.canvasManager.canvasEl.style.pointerEvents = 'none'
  } else {
    this.canvasManager.canvasEl.style.pointerEvents = 'auto'
  }
}
```

---

## Phase 4 Fixes — Complete the Modal Trigger Path

---

### Fix 4.1 — `workflow-builder-element.ts` — Add the dblclick → ModalManager bridge

**File:** `src/ui/web-component/workflow-builder-element.ts`

**Current problem:** The Web Component creates `WorkflowRenderer` but never passes a modal-open callback. When a node is double-clicked, the event chain dies at EngineSync.

#### Algorithm

**Step 1 — Create `ModalManager` in `connectedCallback` before renderer**

```typescript
// In connectedCallback, BEFORE creating renderer:
this._modalManager = new ModalManager(this._engine);
```

**Step 2 — Pass the modal callback when creating renderer**

```typescript
// CHANGE THIS:
this._renderer = new WorkflowRenderer(canvasDiv, this._engine);

// TO THIS:
this._renderer = new WorkflowRenderer(
  canvasDiv,
  this._engine,
  (nodeId: string, nodeType: string, params: any) => {
    this._modalManager?.open(nodeId, nodeType, params);
  },
);
```

**Step 3 — In `WorkflowRenderer` constructor signature, add the callback parameter**

```typescript
// In renderer.ts:
constructor(
  private container: HTMLElement,
  private engine: WorkflowEngine,
  private onNodeDblClick?: (nodeId: string, nodeType: string, params: any) => void
) {}
```

This is a clean dependency injection — the Web Component tells the Renderer "when a node is double-clicked, call THIS function." The renderer does not need to know what the function does.

---

### Fix 4.2 — `modal-manager.ts` — Fix the `node:deleted` guard

**File:** `src/ui/modal/modal-manager.ts`

**Current problem:** Modal does not auto-close when the node being configured is externally deleted.

#### Algorithm

In `constructor` or `initialize()`, subscribe to the engine's node deleted event:

```typescript
this.engine.events.on("node:deleted", (payload: { nodeId: string }) => {
  // If the modal is currently open for this exact node, close it
  if (this.isOpen && this.currentNodeId === payload.nodeId) {
    this.shell.close();
    this.isOpen = false;
    this.currentNodeId = null;
  }
});
```

Store `currentNodeId` when `open()` is called:

```typescript
open(nodeId: string, nodeType: string, params?: any): void {
  this.currentNodeId = nodeId  // ← store so deleted guard can check it
  this.isOpen = true
  // ... rest of open logic
}
```

---

### Fix 4.3 — `modal-shell.ts` — Fix `handleCloseRequest` calling onCancel correctly

**File:** `src/ui/modal/components/modal-shell.ts`

**Current problem:** The audit found `this.currentConfig.onCancel()` is present, but the dirty-check guard may not be running — the modal can close without checking if the user typed something.

#### Algorithm for complete `handleCloseRequest()`:

```typescript
private handleCloseRequest(): void {
  if (!this.currentConfig) return

  const form = this.currentForm
  if (!form || !form.isDirty()) {
    // Nothing typed — close immediately
    this.dialog.hide()
    this.currentConfig.onCancel()
    return
  }

  // User typed something — show inline confirmation
  this.showUnsavedWarning()
}

private showUnsavedWarning(): void {
  // Remove any existing warning first
  this.shadowRoot?.querySelector('.unsaved-warning')?.remove()

  const warning = document.createElement('div')
  warning.className = 'unsaved-warning'
  warning.innerHTML = `
    <p>You have unsaved changes. Close anyway?</p>
    <div style="display:flex;gap:8px;margin-top:8px">
      <sl-button size="small" class="confirm-close" variant="danger">Close</sl-button>
      <sl-button size="small" class="keep-editing">Keep Editing</sl-button>
    </div>
  `
  // Insert before the footer:
  this.footerEl.before(warning)

  warning.querySelector('.confirm-close')?.addEventListener('click', () => {
    warning.remove()
    this.dialog.hide()
    this.currentConfig?.onCancel()
  })

  warning.querySelector('.keep-editing')?.addEventListener('click', () => {
    warning.remove()
  })
}
```

---

## Phase 5 Fixes — Complete Web Component Wiring

---

### Fix 5.1 — `workflow-builder-element.ts` — Apply parsed attributes to engine construction

**File:** `src/ui/web-component/workflow-builder-element.ts`

**Current problem:**

```typescript
// Attributes are parsed:
const config = parseAllAttributes(this);

// But engine ignores them:
this._engine = new WorkflowEngine(); // ← always defaults
```

#### Algorithm

**Step 1 — Read config before engine construction**

```typescript
connectedCallback(): void {
  if (this._isInitialized) return

  // 1. Parse ALL attributes first
  const workflowId = this.getAttribute('workflow-id') || 'c1x_default'
  const maxHistory = parseInt(this.getAttribute('max-history') || '50', 10)
  const isReadonly = this.hasAttribute('readonly')
  const theme = (this.getAttribute('theme') as 'light' | 'dark') || 'light'
  const showJsonPreview = this.hasAttribute('show-json-preview')

  // 2. Store config
  this._config = { workflowId, maxHistory, isReadonly, theme, showJsonPreview }

  // 3. NOW create engine with correct config:
  this._engine = new WorkflowEngine({
    workflowId: workflowId,      // ← from attribute
    maxHistory: maxHistory       // ← from attribute
  })

  // ... rest of initialization
}
```

**Step 2 — Make `WorkflowEngine` constructor accept config**

In `workflow-engine.ts`, the constructor must accept an optional config:

```typescript
constructor(config?: { workflowId?: string; maxHistory?: number }) {
  this.events = new EventBus()
  this.history = new HistoryManager(config?.maxHistory ?? 50)
  this.store = new WorkflowStore(this.events, this.history, {
    workflowId: config?.workflowId ?? generateWorkflowId()
  })
}
```

---

### Fix 5.2 — `workflow-builder-element.ts` — Wire edge events (remove the TODO)

**File:** `src/ui/web-component/workflow-builder-element.ts`

**Current problem:** There is a TODO comment where edge event dispatch should be.

#### Algorithm — Replace the TODO with real wiring

Find this block:

```typescript
// TODO: edge:added and edge:deleted would go here
```

Replace with:

```typescript
this._engine.events.on("edge:added", (payload: { edge: WorkflowEdge }) => {
  dispatchWorkflowEvent(this, WF_EVENTS.EDGE_ADDED, { edge: payload.edge });
  this.dispatchChangeEvent();
});

this._engine.events.on("edge:deleted", (payload: { edgeId: string }) => {
  dispatchWorkflowEvent(this, WF_EVENTS.EDGE_DELETED, {
    edgeId: payload.edgeId,
  });
  this.dispatchChangeEvent();
});
```

---

### Fix 5.3 — `workflow-builder-element.ts` — Fix `disconnectedCallback` engine teardown

**File:** `src/ui/web-component/workflow-builder-element.ts`

**Current problem:**

```typescript
// assuming engine clears memory on GC
// this._engine?.destroy()   ← intentionally skipped
```

This is wrong. The engine holds EventBus subscriptions. Without calling `destroy()`, those subscriptions keep the engine alive in memory even after the component is removed.

#### Algorithm

Replace the commented-out code with proper teardown in this order:

```typescript
disconnectedCallback(): void {
  if (!this._isInitialized) return

  // 1. Close any open modal first (prevents dangling modal after element removed)
  this._modalManager?.destroy()

  // 2. Destroy renderer — stops LiteGraph render loop, removes canvas element
  this._renderer?.destroy()

  // 3. NOW destroy engine — clears EventBus, resets state
  //    Must be LAST because renderer/modal may emit final events during their destroy
  this._engine?.destroy()

  // 4. Clear shadow DOM
  this._shadowRoot.innerHTML = ''

  // 5. Null all references — allows GC
  this._engine = null
  this._renderer = null
  this._modalManager = null
  this._isInitialized = false
}
```

---

### Fix 5.4 — `workflow-engine.ts` — Fix hardcoded `canUndo: true/canRedo: true`

**File:** `src/core/engine/workflow-engine.ts`

**Current problem:**

```typescript
// After undo/redo, emits:
this.events.emit("history:changed", { canUndo: true, canRedo: true });
// ← hardcoded, never reflects real stack state
```

#### Algorithm

After every undo/redo/push operation, read the REAL state from HistoryManager:

```typescript
private emitHistoryState(): void {
  this.events.emit('history:changed', {
    canUndo: this.history.canUndo(),
    canRedo: this.history.canRedo()
  })
}

// Then in undo():
undo(): void {
  const snapshot = this.history.undo()
  if (!snapshot) return
  this.store.restoreSnapshot(snapshot)
  this.emitHistoryState()  // ← reads real state
}

// And in redo():
redo(): void {
  const snapshot = this.history.redo()
  if (!snapshot) return
  this.store.restoreSnapshot(snapshot)
  this.emitHistoryState()  // ← reads real state
}
```

Also call `emitHistoryState()` after every mutation in the store (addNode, deleteNode, addEdge, deleteEdge) so the toolbar always reflects accurate state.

---

### Fix 5.5 — `public-api.ts` — Fix `clearWorkflow` calling wrong engine method

**File:** `src/ui/web-component/public-api.ts`

**Current problem:**

```typescript
clearWorkflow(): void {
  this._engine.loadJSON(...)  // ← loadJSON does not exist on engine
}
```

#### Algorithm

The engine has `importJSON` or `clear` — check which one exists in `workflow-engine.ts` and use the correct name. Based on Phase 2 plan the method is `clear()`:

```typescript
clearWorkflow(): void {
  if (!this._engine || !this._isInitialized) return

  // Show confirmation dialog in shadow DOM:
  const confirmed = await this.showClearConfirmation()
  if (!confirmed) return

  this._engine.clear()  // ← correct method name
}

private showClearConfirmation(): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = document.createElement('sl-dialog')
    dialog.setAttribute('label', 'Clear Workflow')
    dialog.innerHTML = `
      <p>This will remove all nodes and connections. This cannot be undone.</p>
      <sl-button slot="footer" variant="default" class="cancel">Cancel</sl-button>
      <sl-button slot="footer" variant="danger" class="confirm">Clear All</sl-button>
    `
    this._shadowRoot.appendChild(dialog)
    dialog.show()

    dialog.querySelector('.confirm')?.addEventListener('click', () => {
      dialog.hide()
      dialog.remove()
      resolve(true)
    })
    dialog.querySelector('.cancel')?.addEventListener('click', () => {
      dialog.hide()
      dialog.remove()
      resolve(false)
    })
  })
}
```

Note: If `WorkflowEngine` does not have a `clear()` method yet, add it:

```typescript
// In workflow-engine.ts:
clear(): void {
  this.store.clear()
  this.history.clear()
  this.events.emit('graph:cleared', {})
}
```

---

### Fix 5.6 — `attributeChangedCallback` — Add missing `show-minimap` case

**File:** `src/ui/web-component/workflow-builder-element.ts`

**Current problem:** `show-minimap` attribute is declared in `observed-attributes.ts` but the switch case is missing in `attributeChangedCallback`.

#### Algorithm

Add the missing case. Since a full minimap is complex to implement, add a functional stub that at minimum does not crash and logs the state correctly — the attribute should be wired even if the visual minimap is a future enhancement:

```typescript
case 'show-minimap': {
  const show = newValue !== null
  // If LiteGraph has minimap support in the version used:
  if (this._renderer && this._renderer.canvasManager?.lcanvas) {
    // LiteGraph does not have built-in minimap — this is a placeholder
    // for a future custom minimap overlay implementation
    console.info('[C1X] show-minimap attribute received:', show)
    // TODO Phase 3.5: Implement minimap overlay as a canvas-overlay div
  }
  break
}
```

This removes the silent ignore and makes the gap explicit and findable.

---

## Fix 5.7 — `package.json` — Fix package name for npm link

**File:** `package.json`

**Current problem:** Package name is not `c1x-workflow-builder` — npm link will register it under the wrong name.

#### Algorithm

```json
{
  "name": "c1x-workflow-builder",    ← change from whatever it currently is
  "version": "1.0.0",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "require": "./dist/index.cjs",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist"],
  "sideEffects": ["./dist/index.js"]
}
```

---

## Fix Order Summary — What to Hand to Antigravity

Execute these fixes in this exact order. Each fix unblocks the next:

```
ROUND 1 — Stop the crashes (Phase 3)
  Fix 3.1 → canvas-manager.ts     real LiteGraph boot
  Fix 3.2 → canvas-renderer.ts    delete the file
  Fix 3.3 → base-node.ts          real lifecycle methods
  Fix 3.4 → edge-manager.ts       null crash fix
  Fix 3.5 → engine-sync.ts        null safety + dblclick relay
  Fix 3.6 → renderer.ts           new init order + dblclick bridge

  ✓ After this round: canvas renders, nodes draw, edges connect without crashing

ROUND 2 — Connect the modal (Phase 4)
  Fix 4.1 → workflow-builder-element.ts   pass modal callback to renderer
  Fix 4.2 → modal-manager.ts             node:deleted auto-close guard
  Fix 4.3 → modal-shell.ts               dirty-check close guard

  ✓ After this round: double-click opens modal, save works, cancel works

ROUND 3 — Complete the web component (Phase 5)
  Fix 5.1 → workflow-builder-element.ts   attributes → engine config
  Fix 5.2 → workflow-builder-element.ts   wire edge events
  Fix 5.3 → workflow-builder-element.ts   engine teardown in disconnect
  Fix 5.4 → workflow-engine.ts            real undo/redo history state
  Fix 5.5 → public-api.ts                 clearWorkflow correct method
  Fix 5.6 → workflow-builder-element.ts   show-minimap case
  Fix 5.7 → package.json                  correct package name

  ✓ After this round: web component is production-ready
```

After all three rounds pass `npm run build` and `npm test` cleanly, proceed to Phase 6 npm link setup with the React and Angular demo projects.

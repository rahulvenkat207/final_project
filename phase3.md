# Phase 3 — Canvas Renderer (LiteGraph.js) Full Plan

---

## The Big Picture Mental Model

Phase 3 is the **eyes and hands** of the engine. Phase 2 was the brain — pure logic, no visuals. Phase 3 takes that brain and gives it a face. Everything the user sees and physically interacts with lives here.

LiteGraph.js works differently from most UI libraries. It has its own internal node/edge model that it renders onto an HTML5 Canvas. Your job in Phase 3 is to act as a **translator** — when LiteGraph does something (user drops a node, draws a connection), you translate that into a Phase 2 `WorkflowEngine` call. When Phase 2 does something (node configured, validation fails), you translate that back into a visual update on the LiteGraph canvas.

```
User drags node onto canvas
        ↓
LiteGraph fires its internal event
        ↓
Your Renderer catches it (translator layer)
        ↓
Calls WorkflowEngine.addNode()
        ↓
WorkflowEngine emits 'node:added'
        ↓
Your Renderer updates LiteGraph visual
```

The renderer never holds its own state. LiteGraph holds visual state. WorkflowEngine holds data state. The renderer just keeps them in sync.

---

## Why LiteGraph Needs Special Handling

LiteGraph was built for node-based editors (like Blender's shader editor or Unreal's Blueprint system). It has its own concepts:

- `LGraph` — the graph container (like a scene)
- `LGraphNode` — a node on the canvas
- `LGraphCanvas` — the renderer that draws the graph onto a `<canvas>` element
- `LiteGraph.registerNodeType()` — how you define custom node types

The challenge is LiteGraph's internal data model is NOT the same as your `WorkflowGraph` schema. LiteGraph nodes have slots, inputs, outputs, widgets — concepts from shader editors. You need to use only what you need and ignore the rest.

**Key rule:** LiteGraph is your paint brush. WorkflowEngine is your source of truth. Never trust LiteGraph's internal state as the final data — always sync back to WorkflowEngine.

---

## File Structure for Phase 3

```
src/renderer/
├── nodes/
│   ├── base-node.ts          ← shared LiteGraph node class
│   ├── audience-node.ts
│   ├── wait-node.ts
│   ├── filter-node.ts
│   ├── action-node.ts
│   ├── split-node.ts
│   └── end-node.ts
├── canvas/
│   ├── canvas-manager.ts     ← boots LiteGraph, owns the <canvas> element
│   └── edge-manager.ts       ← handles connection drawing + validation
├── sidebar/
│   ├── sidebar.ts            ← the draggable palette panel
│   └── palette-item.ts       ← individual draggable node card
├── sync/
│   └── engine-sync.ts        ← the translator between LiteGraph and WorkflowEngine
└── renderer.ts               ← single public entry point (like engine.ts in Phase 2)
```

---

## File 1 — `nodes/base-node.ts`

### What this file is
Every node type in LiteGraph must extend `LGraphNode`. Instead of duplicating shared behavior across 6 node types, you create one `BaseWorkflowNode` class that all others extend. This handles shared visuals, shared behavior, and the bridge back to WorkflowEngine.

### Checklist
- [ ] Create `BaseWorkflowNode extends LGraphNode`
- [ ] Store `workflowNodeId` (the Phase 2 ID) as a property on every LiteGraph node
- [ ] Store `nodeStatus` (`UNCONFIGURED | CONFIGURED | INVALID`) as a property
- [ ] Override `onDrawForeground(ctx)` — draws the status indicator dot (grey/green/red)
- [ ] Override `onDrawBackground(ctx)` — draws the node body with correct color per type
- [ ] Define `getNodeColor(type)` — returns hex color per node type matching the spec mockup
- [ ] Define `getNodeTitle(type)` — returns display title
- [ ] Override `onDblClick()` — opens the config modal for this node
- [ ] Override `onRemoved()` — calls `engine.deleteNode(workflowNodeId)`
- [ ] Define `markConfigured(params)` — updates visual to green/configured state
- [ ] Define `markInvalid(errors)` — updates visual to red/invalid state
- [ ] Define `markUnconfigured()` — resets to default grey state
- [ ] Add a `getSize()` override returning consistent width/height per node type
- [ ] Store a reference to the `WorkflowEngine` instance (passed in via constructor)

### Algorithm for `onDrawBackground(ctx)`

LiteGraph calls this method every frame for each node. You use it to paint the node's body:

1. Set `ctx.fillStyle` to the node's type color (e.g. Audience = light blue, Wait = light yellow, Filter = light pink)
2. Draw a rounded rectangle using `ctx.roundRect(0, 0, this.size[0], this.size[1], 8)`
3. Fill it
4. Draw a 1px border slightly darker than the fill color
5. If `nodeStatus === UNCONFIGURED`, draw a small orange warning triangle in the top-right corner using basic canvas path commands
6. If `nodeStatus === INVALID`, draw a red exclamation icon
7. If `nodeStatus === CONFIGURED`, draw a small green checkmark

### Algorithm for `onDrawForeground(ctx)`

This draws ON TOP of the background — the text content inside the node:

1. Set `ctx.font` to `'12px Inter, sans-serif'`
2. Set `ctx.fillStyle` to dark text color
3. Draw the node type label at the top: `ctx.fillText(this.title, 10, 20)`
4. If params exist, draw a summary line below — for example a Wait node configured with `duration: 2, unit: days` shows `"Wait 2 days"` inside the node body
5. This summary comes from calling `formatParamSummary(this.params)` — a helper per node type

### Algorithm for `getNodeColor(type)`

Simple lookup object:
```
AUDIENCE → '#E8F4FD' (light blue)
WAIT     → '#FFF9E6' (light yellow)  
FILTER   → '#FDE8E8' (light pink)
ACTION   → '#E8F9EE' (light green)
SPLIT    → '#F0E8FD' (light purple)
END      → '#F5F5F5' (light grey)
```
Returns the fill color. Border color is computed as the same hue but 20% darker.

---

## File 2 — `nodes/audience-node.ts` through `end-node.ts`

### What these files are
Each node type is a thin class extending `BaseWorkflowNode`. They only define what is unique to their type — their title, their size, their param summary format, and their output slot configuration.

### Checklist (repeat for each of the 6 node types)
- [ ] `AudienceNode` — title `"Audience"`, size `[200, 80]`, one output slot `"next"`, param summary shows segment name
- [ ] `WaitNode` — title `"Wait"`, size `[180, 80]`, one input `"in"`, one output `"next"`, param summary shows `"${duration} ${unit}"`
- [ ] `FilterNode` — title `"Filter"`, size `[200, 90]`, one input, one output, param summary shows condition
- [ ] `ActionNode` — title `"Action"`, size `[200, 80]`, one input, one output, param summary shows channel + templateId
- [ ] `SplitNode` — title `"Split"`, size `[200, 100]`, one input, TWO outputs (`"branch_a"`, `"branch_b"`), param summary shows split condition
- [ ] `EndNode` — title `"End"`, size `[120, 60]`, one input only, no outputs, no params needed
- [ ] Register each with LiteGraph: `LiteGraph.registerNodeType('c1x/audience', AudienceNode)`

### Algorithm for registering node types

LiteGraph requires node types to be registered BEFORE the graph is created. Registration must happen once at module load time:

1. Each node file calls `LiteGraph.registerNodeType('c1x/typename', ClassName)` at the bottom of the file
2. The namespace prefix `c1x/` keeps your nodes separate from any other LiteGraph node types
3. Registration stores the class in LiteGraph's internal type registry
4. Later when the canvas restores a graph from JSON, LiteGraph uses these registered types to reconstruct nodes

---

## File 3 — `canvas/canvas-manager.ts`

### What this file is
The file that owns the HTML `<canvas>` element and boots the LiteGraph engine. It creates the `LGraph` instance, the `LGraphCanvas` instance, mounts them to a DOM container, and starts the render loop.

### Checklist
- [ ] `CanvasManager` class with `constructor(container: HTMLElement, engine: WorkflowEngine)`
- [ ] Create `<canvas>` element programmatically and append to container
- [ ] Initialize `LGraph` instance — store as `this.lgraph`
- [ ] Initialize `LGraphCanvas(canvas, lgraph)` — store as `this.lcanvas`
- [ ] Set canvas size to fill container using `ResizeObserver`
- [ ] Start render loop: `lgraph.start()`
- [ ] Configure LiteGraph global settings: disable default right-click menu, disable default node title editing
- [ ] Enable `lcanvas.allow_reconnect_links = true`
- [ ] Set `lcanvas.background_image = null` — use a custom grid background
- [ ] Override `lcanvas.onNodeAdded` — hook into LiteGraph's node-added event
- [ ] Override `lcanvas.onNodeRemoved` — hook into node removal
- [ ] Override `lcanvas.onConnectionChange` — hook into edge creation/deletion
- [ ] Implement `addNodeToCanvas(type, position)` — programmatically adds a node
- [ ] Implement `removeNodeFromCanvas(lgraphNodeId)` — removes by LiteGraph's internal ID
- [ ] Implement `highlightNode(workflowNodeId, color)` — flashes a node for validation errors
- [ ] Implement `fitToScreen()` — zooms canvas to show all nodes
- [ ] Implement `destroy()` — stops render loop, removes canvas element, clears listeners
- [ ] Handle `ResizeObserver` to keep canvas dimensions in sync with container

### Algorithm for canvas resize handling

The canvas element needs pixel dimensions set explicitly — CSS alone is not enough for Canvas 2D:

1. Create a `ResizeObserver` watching the container div
2. On resize callback: read `container.clientWidth` and `container.clientHeight`
3. Set `canvas.width = clientWidth * window.devicePixelRatio`
4. Set `canvas.height = clientHeight * window.devicePixelRatio`
5. Set `canvas.style.width = clientWidth + 'px'`
6. Set `canvas.style.height = clientHeight + 'px'`
7. Scale the canvas context: `ctx.scale(devicePixelRatio, devicePixelRatio)`
8. Call `lcanvas.resize()` to tell LiteGraph the canvas changed size

This handles both initial sizing and window resizing cleanly. Also handles high-DPI (Retina) screens so nodes are not blurry.

### Algorithm for the custom grid background

LiteGraph's default background is plain grey. You want a dot-grid or line-grid like in the spec mockup:

1. Override `lcanvas.onBackgroundRender` callback
2. In the callback, get the canvas 2D context
3. Set `ctx.fillStyle = '#F8F9FA'` (very light grey background)
4. Fill the entire canvas
5. Calculate grid spacing accounting for current zoom level: `gridSize = 20 * lcanvas.scale`
6. Calculate offset from pan position: `offsetX = lcanvas.offset[0] % gridSize`
7. Draw dots at every grid intersection using small filled circles (radius 1px)
8. This creates an infinite grid that moves correctly when the user pans

---

## File 4 — `canvas/edge-manager.ts`

### What this file is
LiteGraph handles edge drawing natively, but you need to intercept edge creation to run your cycle validation before the edge is actually committed. This file wraps LiteGraph's connection system with your validation rules.

### Checklist
- [ ] `EdgeManager` class with reference to `WorkflowEngine` and `LGraph`
- [ ] Hook into `lcanvas.onConnectingChange` — fires WHILE user is dragging a connection
- [ ] Hook into `LGraph.onNodeConnectionChange` — fires AFTER a connection lands
- [ ] Implement `validateBeforeConnect(sourceNodeId, targetNodeId)` — calls engine's cycle check
- [ ] If validation fails, immediately remove the connection LiteGraph just made and show error flash
- [ ] Implement `onEdgeCreated(lgraphLink)` — translates LiteGraph link to `engine.connectNodes()`
- [ ] Implement `onEdgeDeleted(lgraphLink)` — calls `engine.deleteEdge()`
- [ ] Override edge visual style — set custom arrow color, width, curve style
- [ ] Implement `highlightInvalidEdge(linkId)` — turns edge red temporarily
- [ ] Prevent self-connections — a node cannot connect to itself

### Algorithm for intercepting and validating a new connection

LiteGraph creates the connection internally first, then fires the event. This means you must remove it if invalid:

1. Hook `lcanvas.onNodeConnectionChange = (type, node, slot, targetNode, targetSlot) => {}`
2. Get the `sourceId` from the source node's `workflowNodeId` property
3. Get the `targetId` from the target node's `workflowNodeId` property
4. Call `engine.connectNodes(sourceId, targetId)`
5. If engine returns an error (cycle detected, or duplicate):
   - Call `lgraph.disconnectNodeInput(targetNode, targetSlot)` — removes the link LiteGraph just made
   - Call `showConnectionError(error.message)` — brief toast notification
   - Return early without syncing to engine
6. If engine returns success, the edge is now in both LiteGraph and WorkflowEngine — they are in sync

### Algorithm for custom edge styling

LiteGraph lets you override how links are drawn:

1. Set `LiteGraph.LINK_RENDER_MODE = LiteGraph.SPLINE_LINK` — curved bezier lines
2. Override `lcanvas.drawLink` method — gives you full control over each link's appearance
3. For each link, look up if it connects two CONFIGURED nodes — draw it solid dark
4. If either endpoint is UNCONFIGURED — draw it dashed grey (visually signals incomplete flow)
5. Draw arrowheads at the target end using canvas path commands: move to endpoint, draw two lines at 30° angles back along the link direction

---

## File 5 — `sidebar/palette-item.ts`

### What this file is
Each draggable card in the sidebar palette. It is a plain DOM element (a `<div>`) styled to look like the node it represents. When dragged, it carries the node type as drag data.

### Checklist
- [ ] `PaletteItem` class that creates and manages a single `<div>` card
- [ ] Constructor takes `nodeType`, `label`, `color`, `icon`
- [ ] Creates the div with correct styles matching the node's canvas color
- [ ] Sets `draggable="true"` on the element
- [ ] On `dragstart`: call `event.dataTransfer.setData('nodeType', this.nodeType)`
- [ ] On `dragstart`: set a custom drag image (the card itself scaled down)
- [ ] Add hover effect via CSS class toggle
- [ ] Add the node type icon (SVG icon per node type)
- [ ] Expose `getElement()` to return the raw DOM element for sidebar mounting

### Algorithm for drag image customization

By default the browser shows a ghost of the entire element during drag. You want a clean small card:

1. In `dragstart` handler, create a temporary clone of the card div
2. Set its opacity to 0.8 and scale it to 80% using transform
3. Append it to `document.body` positioned off-screen (`position: fixed, left: -9999px`)
4. Call `event.dataTransfer.setDragImage(clone, 50, 25)` — sets the drag preview image and its hotspot
5. Use `setTimeout(() => clone.remove(), 0)` — removes the clone after drag starts (browser has already captured the image)

---

## File 6 — `sidebar/sidebar.ts`

### What this file is
The full sidebar panel containing all palette items. Also handles the drop zone logic on the canvas side — when a dragged item is released over the canvas, this detects it and triggers node creation.

### Checklist
- [ ] `Sidebar` class that creates the sidebar `<div>` container
- [ ] Creates one `PaletteItem` for each node type: Audience, Filter, Split, Action, Wait, End
- [ ] Mounts all items into the sidebar container in correct visual order
- [ ] Sets up `dragover` listener on the canvas container — must call `event.preventDefault()` to allow drops
- [ ] Sets up `drop` listener on the canvas container
- [ ] In drop handler: read `event.dataTransfer.getData('nodeType')` to get the dragged type
- [ ] Convert drop coordinates from screen space to LiteGraph canvas space
- [ ] Call `canvasManager.addNodeToCanvas(type, canvasPosition)`
- [ ] Expose `getElement()` to return the sidebar DOM element
- [ ] Style sidebar with fixed width (220px), scrollable if many items, subtle border

### Algorithm for converting drop coordinates to canvas space

This is the trickiest part of drag and drop with LiteGraph. The mouse position from the drop event is in screen pixels. LiteGraph's canvas has its own coordinate system affected by pan and zoom:

1. Get drop position in screen pixels: `screenX = event.clientX`, `screenY = event.clientY`
2. Get the canvas element's bounding rect: `rect = canvas.getBoundingClientRect()`
3. Get position relative to canvas: `relX = screenX - rect.left`, `relY = screenY - rect.top`
4. Account for LiteGraph's pan offset: `canvasX = (relX - lcanvas.offset[0]) / lcanvas.scale`
5. Account for LiteGraph's zoom scale: `canvasY = (relY - lcanvas.offset[1]) / lcanvas.scale`
6. This gives you the exact position in LiteGraph's internal coordinate system
7. Pass `[canvasX, canvasY]` as the node position

---

## File 7 — `sync/engine-sync.ts`

### What this file is
This is the most important file in Phase 3. It is the permanent two-way bridge between LiteGraph's internal state and WorkflowEngine's state. Every event from either side passes through here.

Think of it as an **air traffic controller** — it receives signals from both the LiteGraph world and the WorkflowEngine world and decides what to do with each.

### Checklist
- [ ] `EngineSync` class with references to `WorkflowEngine`, `LGraph`, `LGraphCanvas`
- [ ] Maintain a `nodeIdMap: Map<lgraphInternalId, workflowNodeId>` — bidirectional lookup
- [ ] Maintain a `reverseNodeIdMap: Map<workflowNodeId, lgraphInternalId>`
- [ ] Maintain an `edgeIdMap: Map<lgraphLinkId, workflowEdgeId>`
- [ ] Subscribe to WorkflowEngine events: `node:configured`, `validation:failed`, `graph:loaded`, `history:changed`
- [ ] Hook LiteGraph events: node added, node removed, connection changed
- [ ] Implement `onLGraphNodeAdded(lgraphNode)` — creates a WorkflowEngine node, stores ID mapping
- [ ] Implement `onLGraphNodeRemoved(lgraphNode)` — deletes from WorkflowEngine
- [ ] Implement `onLGraphConnectionMade(link)` — calls engine.connectNodes, stores edge mapping
- [ ] Implement `onLGraphConnectionRemoved(link)` — calls engine.deleteEdge
- [ ] Implement `onEngineNodeConfigured(nodeId, params)` — finds the LiteGraph node and updates its visual
- [ ] Implement `onEngineValidationFailed(errors)` — highlights affected nodes red
- [ ] Implement `onEngineGraphLoaded(graph)` — rebuilds entire LiteGraph canvas from WorkflowEngine data
- [ ] Implement `syncFullGraph()` — nuclear option, rebuilds everything from WorkflowEngine state

### Algorithm for `onEngineGraphLoaded(graph)` — rebuilding the canvas from JSON

This is called when `engine.loadJSON()` is used (like in the demo page):

1. Call `lgraph.clear()` — wipe everything from LiteGraph's canvas
2. Clear both ID maps
3. For each node in `graph.nodes`:
   - Look up the LiteGraph node class by type: `LiteGraph.registered_node_types['c1x/' + node.type]`
   - Create a new instance: `const lgNode = LiteGraph.createNode('c1x/' + node.type)`
   - Set its position: `lgNode.pos = [node.position.x, node.position.y]`
   - Set its `workflowNodeId` property to `node.id`
   - If node has params, call `lgNode.markConfigured(node.params)`
   - Add to graph: `lgraph.add(lgNode)`
   - Store in ID map: `nodeIdMap.set(lgNode.id, node.id)`
4. For each edge in `graph.edges`:
   - Look up source LiteGraph node using reverse map
   - Look up target LiteGraph node using reverse map
   - Connect them: `lgraph.connect(sourceLgId, 0, targetLgId, 0)`
   - Store in edge map
5. Call `lcanvas.fitToScreen()` — zoom to show all nodes

### Algorithm for `syncFullGraph()`

The nuclear reset option — used after undo/redo when the graph state could be anything:

1. Snapshot the current LiteGraph layout (node positions) into a temporary map keyed by workflowNodeId
2. Run `onEngineGraphLoaded(engine.getGraph())` — this rebuilds from scratch
3. After rebuild, restore positions from the snapshot where possible — nodes that existed before keep their positions, new nodes get default positions

---

## File 8 — `renderer.ts`

### What this file is
The single public entry point for all of Phase 3. Just like `workflow-engine.ts` is the only file other phases import from Phase 2, `renderer.ts` is the only file Phase 4, Phase 5, and Phase 8 import from Phase 3.

### Checklist
- [ ] `WorkflowRenderer` class
- [ ] `constructor(container: HTMLElement, engine: WorkflowEngine)`
- [ ] Internally creates `CanvasManager`, `Sidebar`, `EdgeManager`, `EngineSync`
- [ ] Assembles the full layout: sidebar div on the left, canvas div on the right, both inside a flex container
- [ ] Mounts everything into the provided `container` element
- [ ] Exposes `fitToScreen()` — delegates to canvas manager
- [ ] Exposes `destroy()` — tears down canvas, removes DOM, clears listeners
- [ ] Exposes `setReadOnly(bool)` — disables all interactions for a preview mode
- [ ] Exposes `highlightNode(workflowNodeId)` — for external validation display

### Algorithm for container layout assembly

1. Create a wrapper `<div>` with `display: flex`, `width: 100%`, `height: 100%`, `overflow: hidden`
2. Create the sidebar element from `Sidebar.getElement()` — fixed width `220px`, full height
3. Create a canvas container `<div>` with `flex: 1`, `position: relative`, full height
4. Append sidebar and canvas container to the wrapper
5. Append wrapper to the provided `container`
6. Pass the canvas container (NOT the wrapper) to `CanvasManager` — it needs to own that space
7. This layout means the sidebar and canvas are always side by side, and the canvas fills all remaining space

---

## How Phase 3 Connects to Other Phases

```
Phase 3 (Renderer)
│
├── Imports WorkflowEngine from Phase 2
│     └── calls engine.addNode(), connectNodes(), deleteNode(), on()
│
├── Fires into Phase 4 (Modal) via WorkflowEngine events
│     └── engine emits 'node:added' → Phase 4 opens modal
│
├── Listens from Phase 4 (Modal) via WorkflowEngine
│     └── engine emits 'node:configured' → Renderer updates visual
│
└── Consumed by Phase 5 (Web Component)
      └── new WorkflowRenderer(shadowDomContainer, engine)
```

---

## LiteGraph-Specific Gotchas to Handle

**Gotcha 1 — LiteGraph uses its own integer IDs, not yours**
LiteGraph assigns auto-incrementing integer IDs to nodes (1, 2, 3...). Your WorkflowEngine uses string IDs (`n_3f9a`). The `nodeIdMap` in EngineSync is the only thing keeping these two worlds in sync. Never lose it.

**Gotcha 2 — LiteGraph's `onNodeAdded` fires for BOTH user-dropped nodes AND programmatically added nodes**
When you call `lgraph.add(node)` in `onEngineGraphLoaded`, LiteGraph fires `onNodeAdded` again. Without protection this creates an infinite loop (add node → engine sync fires → adds to engine → engine sync fires again). Fix: add an `isSyncing` boolean flag. Set it to `true` before programmatic adds, `false` after. In `onLGraphNodeAdded`, check the flag and return early if true.

**Gotcha 3 — Canvas pixel ratio on Retina screens**
Without `devicePixelRatio` handling, nodes look blurry on MacBooks and high-DPI screens. The resize algorithm in CanvasManager handles this — do not skip it.

**Gotcha 4 — LiteGraph's render loop runs at 60fps**
Every frame, LiteGraph calls `onDrawBackground` and `onDrawForeground` on every node. Keep these methods fast — no heavy computation, no API calls, no DOM queries. Only canvas drawing operations.

---

## Testing Strategy for Phase 3

- Drop each of the 6 node types and verify WorkflowEngine receives the correct `addNode` call
- Draw a connection between two nodes and verify `engine.connectNodes` was called
- Attempt to draw a circular connection and verify it is rejected and removed visually
- Delete a node and verify its edges are also removed from both LiteGraph and WorkflowEngine
- Call `engine.loadJSON(sampleWorkflow)` and verify the canvas rebuilds correctly
- Resize the browser window and verify the canvas resizes without blurring
- Test undo — drop a node, undo, verify it disappears from canvas AND from engine

---

Ready to move to Phase 4 (Modal System) once Phase 3 tests pass. Say **phase 4** and I'll build the full plan.
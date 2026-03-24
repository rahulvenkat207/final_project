# Phase 2 — Implementation Plan (Plain English)

---

## The Big Picture Mental Model

Before writing a single line, understand this: Phase 2 is a **pure logic brain**. It has no eyes (no UI), no hands (no DOM), it only thinks. Every other phase is just a face put on top of this brain. If the brain is solid, everything else snaps in cleanly. If the brain is shaky, every phase after it will fight you.

The engine works like a **city infrastructure**:
- Types are the **building codes** — rules everything must follow
- ID Generator is the **address system** — every building gets a unique address
- Adjacency is the **city map** — knows which roads connect which buildings
- Validator is the **city inspector** — checks if roads and buildings are legal
- Event Bus is the **radio tower** — broadcasts news to whoever is listening
- Store is the **city hall** — holds all records, processes all changes
- History Manager is the **time machine** — lets you rewind bad decisions
- Serializer is the **passport office** — converts city records to a format outsiders understand
- Workflow Engine is the **mayor's office** — single point of contact, delegates everything internally

---

## File 1 — `types/index.ts`

### What this file is
This is the **contract file**. Every other file in Phase 2 imports from here. Nothing gets built without agreeing to these contracts first. Think of it as the constitution of your engine.

### Why it must come first
If you start writing the Store before defining what a Node looks like, you will make assumptions. Those assumptions will differ from what the Validator assumes. Then the Serializer assumes something else. Everything breaks at the seams. Types written first means everyone agrees before anyone starts working.

### Algorithm / thinking flow

**Step 1 — Model the real world problem first in plain English**
A workflow is a campaign. A campaign has steps. Each step is a Node. Steps connect to each other via arrows. Arrows are Edges. The whole thing together is the Graph.

**Step 2 — Figure out what makes nodes different from each other**
Every node shares some common data: it has an ID, it has a type, it has a position on the canvas, it has a status (is it configured yet?), and it has a timestamp for when it was created. That shared data becomes `BaseNode`.

What makes nodes different is their `params`. An Audience node needs a segment name. A Wait node needs a duration and a unit. A Filter node needs a condition and a value. An Action node needs a channel and a template ID. These differences become separate param interfaces.

**Step 3 — Use a discriminated union for the final WorkflowNode**
Instead of making params a loose object, use TypeScript's discriminated union. This means the type field on a node (`"audience"`, `"wait"`, etc.) tells TypeScript exactly which params shape to expect. So when you write `if (node.type === 'wait')`, TypeScript automatically knows `node.params` has `duration` and `unit`. This eliminates all guesswork and all runtime type errors.

**Step 4 — Model edges simply**
An edge only needs three things: its own ID, its source node ID, and its target node ID. Keep it minimal. You can always add metadata later (like edge labels for Split branches).

**Step 5 — Model the graph as the container**
The graph holds the workflow ID, the list of nodes, and the list of edges. This is exactly what gets serialized to JSON at the end.

**Step 6 — Model validation output**
A `ValidationResult` has a `valid` boolean and an array of `ValidationError` objects. Each error has a machine-readable code (like `CYCLE_DETECTED`), a human-readable message, and optionally a `nodeId` or `edgeId` pointing to exactly what is wrong.

**Step 7 — Model events as a typed union**
Every event the engine can emit gets a name and a payload type. This means when Phase 5 (Web Component) listens to `node:added`, TypeScript knows the payload has a `node` property of type `WorkflowNode`. No surprises.

**Step 8 — Model history snapshots**
A history snapshot is just a timestamp and a deep copy of the entire graph at that moment. Simple.

**Step 9 — Model engine config**
Add an optional config interface so when someone creates a new `WorkflowEngine`, they can pass settings like `maxHistory`, `maxBranchesPerSplit`, `workflowId`. Sensible defaults exist for all.

---

## File 2 — `utils/id-generator.ts`

### What this file is
A tiny utility that generates unique, readable, prefixed IDs. Every node, edge, and workflow needs a globally unique ID that also tells you what kind of thing it is.

### Why prefix matters
When you are debugging and you see `n_3f9a`, you immediately know it is a node. When you see `e_n_3f9a_n_7b2c`, you know it is an edge from node `3f9a` to node `7b2c`. When you see `c1x_1718293847`, you know it is a workflow. Prefixes make debugging instant.

### Algorithm

**For `generateNodeId()`:**
1. Generate a short random string using `crypto.randomUUID()` — this gives a full UUID like `3f9a2b1c-...`
2. Take only the first 8 characters for readability
3. Prepend `n_`
4. Result: `n_3f9a2b1c`

**For `generateEdgeId(sourceId, targetId)`:**
1. Take the source node ID and target node ID as inputs
2. Combine them: `e_${sourceId}_${targetId}`
3. This makes edge IDs self-documenting — you know the connection just from the ID

**For `generateWorkflowId()`:**
1. Use `c1x_` prefix
2. Append current Unix timestamp in milliseconds
3. Append 4 random characters for collision safety
4. Result: `c1x_1718293847_ab3f`

**Fallback for environments without `crypto.randomUUID()`:**
Check if `crypto.randomUUID` exists. If not, manually generate a UUID-shaped string using `Math.random()` with hex encoding. This ensures the engine works in older Node versions or unusual environments.

---

## File 3 — `graph/adjacency.ts`

### What this file is
Pure mathematical functions that answer questions about the graph's structure. No state, no side effects, just input-in, answer-out. These functions are the foundation for both the Validator and the Store.

### Why this file exists separately
The Validator needs to find cycles. The Store needs to check if adding an edge would create a cycle before actually adding it. Both need graph traversal. By extracting this into its own file, both can import it without duplicating logic or creating circular imports.

### Algorithm for `buildAdjacencyList(edges)`

This is the most fundamental function. An adjacency list is a Map where each key is a node ID and each value is an array of node IDs that the key node points TO.

1. Create an empty `Map<string, string[]>`
2. Loop through every edge in the edges array
3. For each edge, check if `source` already exists as a key in the map
4. If yes, push `target` into its array
5. If no, create a new entry with `[target]`
6. Return the map

Example: edges `[{source: n1, target: n2}, {source: n1, target: n3}, {source: n2, target: n4}]` becomes `{n1: [n2, n3], n2: [n4], n3: [], n4: []}`

### Algorithm for `wouldCreateCycle(sourceId, targetId, edges)`

This is called by the Store BEFORE adding a new edge. The question is: if I add an edge from `source` to `target`, would that create a cycle?

A cycle would exist if `source` is already reachable FROM `target`. In other words, is there already a path from `target` back to `source`?

1. Build the adjacency list from current edges
2. Run a Depth-First Search (DFS) starting from `targetId`
3. In the DFS, maintain a `visited` Set to avoid infinite loops
4. At each step, look up the current node's neighbors in the adjacency list
5. For each neighbor, if it equals `sourceId`, return `true` — cycle detected
6. If it is already in `visited`, skip it
7. Otherwise, add it to visited and recurse into it
8. If DFS completes without finding `sourceId`, return `false` — safe to add

### Algorithm for `topologicalSort(nodes, edges)`

Topological sort gives you nodes in an order where every node appears AFTER all its predecessors. This is useful for the renderer to know what order to draw things, and for the serializer to output nodes in a logical sequence.

Uses Kahn's algorithm (BFS-based, easier than DFS for this case):
1. Build the adjacency list
2. Calculate in-degree (number of incoming edges) for every node
3. Start a queue with all nodes that have in-degree of 0 (root nodes)
4. While the queue is not empty:
   - Dequeue a node, add it to the result list
   - For each of its outgoing neighbors, decrement their in-degree by 1
   - If a neighbor's in-degree hits 0, enqueue it
5. If result list length equals total nodes, success — return sorted list
6. If result list is shorter, a cycle exists somewhere — return error

### Algorithm for `getAncestors(nodeId, graph)`

Returns all nodes that are "upstream" of a given node — everyone who could eventually reach this node.

1. Build the reverse adjacency list (incoming, not outgoing)
2. BFS/DFS starting from `nodeId` using the REVERSE list
3. Every node you visit is an ancestor
4. Return the set of visited node IDs

### Algorithm for `getDescendants(nodeId, graph)`

Opposite of ancestors — all nodes "downstream":

1. Use the normal adjacency list (outgoing)
2. BFS/DFS starting from `nodeId`
3. Every node you visit is a descendant
4. Return the set

---

## File 4 — `validator/dag-validator.ts`

### What this file is
The city inspector. Given a complete graph, it runs every possible integrity check and returns ALL errors at once (not just the first one). The user and the UI need to know everything that is wrong, not just one thing at a time.

### Design principle: Collect all errors, never throw
Every check function returns a `ValidationError[]` (empty array means no errors). The main `validate()` function calls every check and concatenates all their error arrays. This gives a complete picture.

### Algorithm for `validateNoCycles(graph)`

1. Run `topologicalSort` from adjacency.ts
2. If the sort succeeds (result length = node count), return empty array
3. If the sort fails, return one error with code `CYCLE_DETECTED` and message "Your workflow contains a loop which is not allowed"
4. Note: you cannot tell exactly WHICH nodes form the cycle from Kahn's algorithm alone. For precise cycle node identification, run a secondary DFS only if a cycle was detected, tracking the recursion stack to identify the exact loop nodes. Include those node IDs in the error.

### Algorithm for `validateNodeParams(graph)`

For each node in the graph:
1. Check the node's `type`
2. Look up which params are required for that type
3. Verify each required param exists on `node.params` and is not empty/null/undefined
4. For number params (like Wait duration), check it is greater than zero
5. For string params, check it is not an empty string after trimming
6. If any check fails, push a `ValidationError` with the specific `nodeId` and which field is missing

### Algorithm for `validateSingleRoot(graph)`

1. Use `getRootNodes()` from adjacency.ts — nodes with no incoming edges
2. If exactly one root node exists, return empty array
3. If zero root nodes exist (everything has an incoming edge — a cycle), return error `NO_ROOT_NODE`
4. If more than one root node exists, return error `MULTIPLE_ROOTS` listing all root node IDs — the user has disconnected subgraphs

### Algorithm for `validateEndNode(graph)`

1. Use `getTerminalNodes()` from adjacency.ts — nodes with no outgoing edges
2. For each terminal node, check if its type is `END`
3. If any terminal node is NOT an `END` type, return error `MISSING_END_NODE` with that node's ID
4. This enforces that every path must explicitly terminate

### Algorithm for `validateNoOrphanEdges(graph)`

1. Collect all node IDs into a Set for O(1) lookup
2. For each edge in `graph.edges`:
   - Check if `edge.source` exists in the node ID Set
   - Check if `edge.target` exists in the node ID Set
   - If either is missing, push error `ORPHAN_EDGE` with the edge ID

### The main `validate(graph)` function

1. Run all check functions: `validateNoCycles`, `validateNodeParams`, `validateSingleRoot`, `validateEndNode`, `validateNoOrphanEdges`, `validateNoDetachedNodes`, `validateMaxBranches`
2. Concatenate all returned error arrays
3. Return `{ valid: errors.length === 0, errors }`

---

## File 5 — `events/event-bus.ts`

### What this file is
A typed publish/subscribe system with zero DOM dependency. This is how the Store communicates changes to the outside world without knowing who is listening. Phase 3 (canvas renderer) listens to `node:moved`. Phase 4 (modal) listens to `node:added`. Phase 5 (web component) listens to `graph:changed`. None of them are coupled to each other — they all just listen to the radio tower.

### Why not use DOM events here
DOM events require a DOM element. The core engine has no DOM. If you tie events to DOM elements here, the engine becomes impossible to use outside a browser (like in Node.js tests). The Event Bus is a plain class.

### Algorithm for the `EventBus` class

**Internal data structure:**
A `Map<string, Set<Function>>` where the key is the event name and the value is a Set of handler functions. Using a Set (not an array) means the same handler cannot be registered twice accidentally.

**`on(event, handler)`:**
1. Check if the event key exists in the map
2. If not, create a new `Set` for it
3. Add the handler to the set

**`off(event, handler)`:**
1. Look up the event's Set
2. Delete the handler from the Set
3. If the Set is now empty, delete the event key from the map (memory cleanup)

**`emit(event, payload)`:**
1. Look up the event's Set
2. If it does not exist or is empty, return early (no listeners, no problem)
3. For each handler in the set, call it with the payload
4. Wrap each call in a try/catch — one broken listener must never stop other listeners from receiving the event

**`once(event, handler)`:**
1. Create a wrapper function that calls the original handler
2. After calling, the wrapper calls `off(event, wrapper)` to remove itself
3. Call `on(event, wrapper)` with the wrapper, not the original

**`clear()`:**
1. Clear the entire map — used by `WorkflowEngine.destroy()`

---

## File 6 — `store/workflow-store.ts`

### What this file is
City hall. The single source of truth for the entire graph state. Every mutation goes through here. It coordinates with the ID Generator (to create IDs), the Adjacency utilities (to check safety), the Validator (to check params), the Event Bus (to broadcast changes), and the History Manager (to record before mutating).

### Core design rule: Snapshot before every mutation
Before any state change, push a deep clone of the current graph to the History Manager. This is what makes undo/redo work. The snapshot must be a DEEP clone — not a reference — otherwise history just points to the current state.

### Algorithm for deep clone
Use `JSON.parse(JSON.stringify(graph))` for simplicity. This works because the graph only contains plain serializable data (strings, numbers, arrays, objects). No functions, no class instances, no circular references.

### Algorithm for `addNode(type, position)`

1. Generate a new node ID using `generateNodeId()`
2. Create a `WorkflowNode` object with `status: UNCONFIGURED`, the given type and position, `createdAt: Date.now()`, and `params: {}` (empty until modal fills it)
3. Push snapshot to History Manager
4. Add the node to `graph.nodes`
5. Emit `node:added` event with the new node
6. Return the new node (so Phase 3 knows what was created)

### Algorithm for `configureNode(nodeId, params)`

1. Find the node by ID — if not found, return an error result
2. Validate the params against the node's type rules (same logic as Validator)
3. If params are invalid, emit `validation:failed` and return error — do NOT update state
4. Push snapshot to History Manager
5. Set `node.params = params`
6. Set `node.status = CONFIGURED`
7. Emit `node:configured` event with nodeId and params
8. Return success result

### Algorithm for `deleteNode(nodeId)`

This is the most complex mutation because deleting a node must also delete all edges that touch it.

1. Find the node — if not found, return error
2. Find all edges where `edge.source === nodeId` OR `edge.target === nodeId`
3. Push snapshot to History Manager (before doing anything)
4. Remove all those edges from `graph.edges`
5. Remove the node from `graph.nodes`
6. Emit `node:deleted` with the nodeId
7. Emit `edge:deleted` for each removed edge
8. Return success

### Algorithm for `addEdge(sourceId, targetId)`

1. Verify source node exists — return error if not
2. Verify target node exists — return error if not
3. Check if this edge already exists (same source and target) — return error if duplicate
4. Call `wouldCreateCycle(sourceId, targetId, graph.edges)` from adjacency.ts
5. If cycle would be created, emit `validation:failed` with `CYCLE_DETECTED` error, return error
6. Generate edge ID using `generateEdgeId(sourceId, targetId)`
7. Push snapshot to History Manager
8. Create the edge object and push to `graph.edges`
9. Emit `edge:added` with the new edge
10. Return success with the new edge

### Algorithm for `loadGraph(json)`

1. Parse the JSON using the Serializer's `importFromJSON`
2. If parsing fails, return error — do not touch current state
3. Run `validate()` on the parsed graph
4. If validation fails, you have a choice: reject entirely, or load with warnings. The decision here is to LOAD but emit `validation:failed` with the errors. This lets users load imperfect drafts.
5. Push current state to History Manager (so you can undo the load)
6. Replace `graph` with the parsed graph
7. Emit `graph:loaded` with the new graph

---

## File 7 — `history/history-manager.ts`

### What this file is
The undo/redo stack. Simple in concept, needs care in implementation.

### Algorithm

**Internal structure:**
Two arrays: `undoStack: HistorySnapshot[]` and `redoStack: HistorySnapshot[]`. Plus a `maxHistory` number (default 50).

**`push(snapshot)`:**
1. Push snapshot onto the end of `undoStack`
2. If `undoStack.length > maxHistory`, shift (remove) the oldest entry from the front
3. Clear `redoStack` entirely — once you make a new change after undoing, you cannot redo
4. Emit `history:changed` via the event bus

**`undo()`:**
1. If `undoStack` is empty, return null — nothing to undo
2. Pop the last snapshot from `undoStack`
3. Push the CURRENT state onto `redoStack` before applying the undo
4. Return the popped snapshot — the Store will apply it
5. Emit `history:changed`

**`redo()`:**
1. If `redoStack` is empty, return null
2. Pop the last snapshot from `redoStack`
3. Push the CURRENT state onto `undoStack`
4. Return the snapshot
5. Emit `history:changed`

**The tricky part — who stores the "current state" before undo?**
The Store does. When `undo()` is called on the engine, the Store: (1) takes a snapshot of the current graph, (2) passes it to `historyManager.undoStack` (bypassing the normal push logic to avoid clearing redoStack), (3) gets the previous snapshot back, (4) restores it. The History Manager's `undo()` method handles this swap internally.

---

## File 8 — `serializer/json-serializer.ts`

### What this file is
The passport office. Converts internal state to the exact JSON schema specified in the challenge doc, and converts incoming JSON back to internal state.

### Algorithm for `exportToJSON(graph, options?)`

1. Create a clean output object matching the spec exactly:
   ```
   { workflowId, nodes: [...], edges: [...] }
   ```
2. For each node, include only `id`, `type`, `params`. Strip `status`, `createdAt`, `position` by default (these are internal fields). If `options.includePosition = true`, keep position for saving canvas layout.
3. For each edge, include only `source` and `target` (strip edge ID and createdAt)
4. Run `JSON.stringify` with 2-space indent for readability
5. Return the string

### Algorithm for `importFromJSON(jsonString)`

1. Wrap everything in try/catch — malformed JSON must not crash the engine
2. `JSON.parse` the string into an object
3. Run `validateJSONShape(parsed)` — check that `workflowId`, `nodes`, `edges` all exist and are the right types
4. For each node in the parsed array:
   - Generate a position if none exists (arrange them in a grid automatically)
   - Set `status` based on whether params are present and valid
   - Set `createdAt` to now if missing
5. For each edge:
   - Generate an edge ID from source/target
   - Set `createdAt` to now
6. Return a fully-formed `WorkflowGraph`

### Algorithm for `validateJSONShape(obj)`

This is a TypeScript type guard — it returns `obj is WorkflowGraph`:
1. Check `typeof obj === 'object'` and not null
2. Check `typeof obj.workflowId === 'string'`
3. Check `Array.isArray(obj.nodes)`
4. Check `Array.isArray(obj.edges)`
5. For each node, check it has `id`, `type`, and `params`
6. For each edge, check it has `source` and `target`
7. Return true only if all checks pass

---

## File 9 — `engine/workflow-engine.ts`

### What this file is
The mayor's office. The ONLY public-facing class in Phase 2. Every other phase imports ONLY this. This is the façade that hides all internal complexity.

### Design principle: Single import point
Phase 3, Phase 4, Phase 5 all do `import { WorkflowEngine } from './core/engine/workflow-engine'`. They never import the Store, the Validator, the History Manager directly. If you ever need to refactor internals, you only need to keep this public API stable.

### Algorithm for the constructor

```
new WorkflowEngine(config?)
```

1. Initialize `EventBus`
2. Initialize `HistoryManager(config?.maxHistory ?? 50)`
3. Initialize `WorkflowStore(eventBus, historyManager, config)`
4. Store the config with defaults filled in
5. The engine is now ready

### How each public method works

Every method is a thin delegation with one job: call the right internal component and return a typed result. For example:

**`connectNodes(sourceId, targetId)`:**
1. Call `store.addEdge(sourceId, targetId)`
2. Return whatever the store returns (success result or error result)
3. That is literally it — the store already handles the cycle check and event emission

**`validate()`:**
1. Get the current graph from `store.getGraph()`
2. Pass it to `DAGValidator.validate(graph)`
3. Return the `ValidationResult`

**`undo()`:**
1. Get the undo snapshot from `historyManager.undo()`
2. If null, return (nothing to undo)
3. Call `store.restoreSnapshot(snapshot)` — a special internal method that bypasses normal mutation logging
4. Emit `history:changed`

**`destroy()`:**
1. Call `eventBus.clear()` — removes all listeners
2. Call `historyManager.clear()` — frees memory
3. Call `store.clear()` — resets state
4. Sets a `destroyed` flag so any subsequent calls return immediately with an error

---

## How Everything Connects: The Flow of a Single User Action

To make this concrete, trace what happens when a user drags a "Wait" node onto the canvas and configures it:

```
Phase 3 (canvas) detects drop event
  → calls engine.addNode('wait', {x: 300, y: 200})
    → store.addNode() runs
      → id-generator creates 'n_3f9a2b1c'
      → history-manager.push(currentSnapshot)
      → node added to graph.nodes with status UNCONFIGURED
      → event-bus emits 'node:added' with the node
        → Phase 4 (modal) is listening to 'node:added'
          → modal opens with Wait form fields

User fills in duration=2, unit='days' and clicks Save
  → Phase 4 calls engine.configureNode('n_3f9a2b1c', {duration:2, unit:'days'})
    → store.configureNode() runs
      → validates params (duration > 0 ✓, unit is valid enum value ✓)
      → history-manager.push(currentSnapshot)
      → node.params updated, node.status = CONFIGURED
      → event-bus emits 'node:configured'
        → Phase 3 (canvas) is listening → updates the node's visual to show it's configured
        → Phase 5 (web component) is listening → fires 'workflow-change' DOM event
```

This is the complete data flow. Clean, decoupled, traceable.

---

## Testing Strategy for Phase 2

Before moving to Phase 3, every module needs tests. Use **Vitest** (works with Vite, zero config):

- `dag-validator` — test cycle detection with known cyclic graphs, test with valid graphs, test missing params
- `adjacency` — test `wouldCreateCycle` with 10 known graph shapes
- `workflow-store` — test that deleting a node removes its edges, test that addEdge rejects cycles
- `history-manager` — test undo/redo stack behavior, test maxHistory cap
- `serializer` — test round-trip: export then import gives back identical graph, test malformed JSON handling

**Run tests before Phase 3.** If anything fails here, Phase 3 will hide the bugs under UI noise and they will be 10x harder to find.

---

This is the complete implementation plan for Phase 2. Every algorithm is specified precisely enough to hand to a code generation tool like Antrophic and get correct, working TypeScript output. Start with `types/index.ts`, work down the list in order, and do not move to the next file until the current one has passing tests.
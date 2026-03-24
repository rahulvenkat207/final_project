# Phase 6 — npm link Setup + Local React/Angular Integration Full Plan

---

## The Big Picture Mental Model

Phase 6 is the **proving ground**. You have built the engine, the renderer, the modals, and the web component wrapper. Now you need to prove it actually works when dropped into a real React app and a real Angular app — without publishing to npm.

Think of Phase 6 as **building a bridge between three separate cities**:

```
City 1: c1x-workflow-builder/    ← your library (the source)
City 2: c1x-react-demo/          ← React consumer app
City 3: c1x-angular-demo/        ← Angular consumer app

npm link builds the bridge roads.
The library dist/ is the product that travels across those roads.
```

Without npm link, each city is isolated. With npm link, changes you make in City 1 are immediately available in City 2 and City 3 after a rebuild — no publishing, no versioning, no waiting.

---

## Folder Structure for Phase 6

Everything lives inside one parent folder to keep it organized:

```
c1x/                              ← root workspace folder
├── c1x-workflow-builder/         ← your library (Phases 2–5)
│   ├── src/
│   ├── dist/                     ← built output
│   └── package.json
├── c1x-react-demo/               ← React test app
│   ├── src/
│   └── package.json
└── c1x-angular-demo/             ← Angular test app
    ├── src/
    └── package.json
```

---

## Part A — Preparing the Library for Linking

Before you can link anything, the library must be built correctly and its `package.json` must declare the right entry points.

### Checklist

- [ ] Open `c1x-workflow-builder/package.json`
- [ ] Set `"name": "c1x-workflow-builder"` — this is the name other projects will import
- [ ] Set `"version": "1.0.0"`
- [ ] Set `"main": "./dist/index.cjs"` — CommonJS entry (Angular needs this)
- [ ] Set `"module": "./dist/index.js"` — ES Module entry (React/Vite needs this)
- [ ] Set `"types": "./dist/index.d.ts"` — TypeScript definitions
- [ ] Set `"exports"` field:
  ```json
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "require": "./dist/index.cjs",
      "types": "./dist/index.d.ts"
    }
  }
  ```
- [ ] Set `"files": ["dist"]` — only the dist folder gets linked/published
- [ ] Set `"sideEffects": ["./dist/index.js"]` — tells bundlers this file has side effects (custom element registration)
- [ ] Open `vite.config.ts` in the library
- [ ] Configure lib mode:
  - [ ] `build.lib.entry = './src/component/index.ts'`
  - [ ] `build.lib.name = 'C1XWorkflowBuilder'`
  - [ ] `build.lib.formats = ['es', 'cjs']`
  - [ ] `build.lib.fileName = (format) => format === 'es' ? 'index.js' : 'index.cjs'`
- [ ] Configure `build.rollupOptions.external = []` — bundle ALL dependencies in, do not mark anything as external
- [ ] Add `vite-plugin-dts` to generate `.d.ts` files:
  - [ ] `npm install -D vite-plugin-dts`
  - [ ] Add to plugins: `dts({ insertTypesEntry: true })`
- [ ] Run `npm run build` — verify `dist/` has `index.js`, `index.cjs`, `index.d.ts`
- [ ] Inspect `dist/index.js` — verify it contains the `customElements.define` call at the bottom

### Algorithm for verifying the build output

After running `npm run build`:

1. Open `dist/index.js` in a text editor
2. Search for `customElements.define` — must be present, this is what registers `<c1x-workflow-builder>`
3. Search for `LiteGraph` — must be present (bundled in, not external)
4. Search for `sl-dialog` — must be present (Shoelace bundled or CDN reference)
5. Check file size — should be between 200KB and 2MB depending on how much LiteGraph weighs
6. If `customElements.define` is missing, your `index.ts` is not the entry point — fix `build.lib.entry`
7. If the file is under 50KB, dependencies are probably being treated as external — fix `rollupOptions.external`

---

## Part B — Setting Up npm link

### Checklist

**Step 1 — Register the library globally on your machine**
- [ ] Open terminal
- [ ] `cd c1x/c1x-workflow-builder`
- [ ] Run `npm run build` — must succeed before linking
- [ ] Run `npm link`
- [ ] Verify: `npm link` prints something like `added 1 package, and audited...` or creates a symlink in your global npm folder
- [ ] To verify the link exists: run `npm list -g --depth=0` — `c1x-workflow-builder` should appear

**Step 2 — Link into the React demo**
- [ ] `cd c1x/c1x-react-demo`
- [ ] Run `npm link c1x-workflow-builder`
- [ ] Verify: `ls node_modules/c1x-workflow-builder` shows the dist files (it is a symlink to your library)

**Step 3 — Link into the Angular demo**
- [ ] `cd c1x/c1x-angular-demo`
- [ ] Run `npm link c1x-workflow-builder`
- [ ] Same verification

**Step 4 — The rebuild workflow (use this every time you change library code)**
- [ ] Make changes in `c1x-workflow-builder/src/`
- [ ] `cd c1x/c1x-workflow-builder`
- [ ] Run `npm run build`
- [ ] Both demo apps automatically see the new version — no re-linking needed
- [ ] Just refresh the browser in the demo apps

### Algorithm for setting up a watch build

Running `npm run build` manually every time is tedious. Set up a watch mode:

1. In `c1x-workflow-builder/package.json` add a script:
   ```json
   "dev": "vite build --watch"
   ```
2. Run `npm run dev` in one terminal — Vite watches `src/` and rebuilds on every save
3. Run the React demo in a second terminal
4. Run the Angular demo in a third terminal
5. Now: save a file in the library → Vite rebuilds in ~1 second → refresh demo browser → see changes instantly

---

## Part C — React Demo App Setup

### Checklist

- [ ] `cd c1x/`
- [ ] Run `npm create vite@latest c1x-react-demo -- --template react-ts`
- [ ] `cd c1x-react-demo && npm install`
- [ ] Run `npm link c1x-workflow-builder`
- [ ] Create `src/declarations.d.ts` — TypeScript type declaration for the custom element
- [ ] Create `src/App.tsx` — main demo component
- [ ] Create `src/components/WorkflowBuilderWrapper.tsx` — clean wrapper component
- [ ] Create `src/components/JsonPreviewPanel.tsx` — displays live JSON output
- [ ] Create `src/components/Toolbar.tsx` — buttons that call element methods
- [ ] Verify `vite.config.ts` has no special config needed — Vite handles custom elements natively

### Algorithm for `src/declarations.d.ts`

React's TypeScript JSX types do not know about your custom element. Without this file, TypeScript throws errors on every `<c1x-workflow-builder>` tag:

```typescript
import { WorkflowGraph, ValidationResult } from 'c1x-workflow-builder'

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'c1x-workflow-builder': React.DetailedHTMLProps
        React.HTMLAttributes<HTMLElement> & {
          'workflow-id'?: string
          'readonly'?: boolean | string
          'show-json-preview'?: boolean | string
          'show-minimap'?: boolean | string
          'theme'?: 'light' | 'dark'
          'max-history'?: number | string
        },
        HTMLElement & {
          getWorkflow: () => string
          loadWorkflow: (json: string) => boolean
          validateWorkflow: () => ValidationResult
          undo: () => void
          redo: () => void
          clearWorkflow: () => void
          fitToScreen: () => void
          setReadOnly: (bool: boolean) => void
        }
      >
    }
  }
}
```

### Algorithm for `WorkflowBuilderWrapper.tsx`

This is the core React component. It wraps the custom element cleanly:

1. Create a `ref` using `useRef<HTMLElement & WorkflowBuilderMethods>(null)`
2. Use `useEffect` to attach event listeners — do this in effect, not JSX, because custom event names with hyphens do not work as JSX event props in React:
   ```typescript
   useEffect(() => {
     const el = ref.current
     if (!el) return
     const handleChange = (e: CustomEvent) => onWorkflowChange(e.detail)
     const handleReady = () => onReady()
     el.addEventListener('workflow-change', handleChange)
     el.addEventListener('workflow-ready', handleReady)
     return () => {
       el.removeEventListener('workflow-change', handleChange)
       el.removeEventListener('workflow-ready', handleReady)
     }
   }, [])
   ```
3. Expose imperative methods via `useImperativeHandle` so parent components can call `ref.current.getWorkflow()` through a typed React ref
4. Return the JSX:
   ```tsx
   return (
     <c1x-workflow-builder
       ref={ref}
       workflow-id={workflowId}
       style={{ width: '100%', height: '100%' }}
     />
   )
   ```

### Algorithm for `JsonPreviewPanel.tsx`

Shows the live JSON output below or beside the builder:

1. Receive `json: string` as a prop — passed down from state updated by `workflow-change` event
2. Parse it: `const parsed = JSON.parse(json)`
3. Pretty print: `JSON.stringify(parsed, null, 2)`
4. Render inside a `<pre>` tag with syntax highlighting
5. For syntax highlighting without a library: use a simple regex replace to wrap strings, numbers, and keys in `<span>` tags with different colors — no external dep needed
6. Add a copy-to-clipboard button using `navigator.clipboard.writeText(json)`
7. Add a node count and edge count summary above the JSON: `"3 nodes · 2 edges"`

### Full `App.tsx` structure

```
App
├── state: { workflowJson, isReadOnly, validationErrors }
├── WorkflowBuilderWrapper     ← the custom element, full height left side
│     └── fires workflow-change → updates workflowJson state
├── Toolbar                    ← buttons: Undo, Redo, Validate, Clear, Export
│     └── calls ref.current methods imperatively
└── JsonPreviewPanel           ← bottom panel showing live JSON
      └── receives workflowJson as prop
```

---

## Part D — Angular Demo App Setup

### Checklist

- [ ] `cd c1x/`
- [ ] Run `ng new c1x-angular-demo --routing=false --style=css --standalone=false`
- [ ] `cd c1x-angular-demo && npm install`
- [ ] Run `npm link c1x-workflow-builder`
- [ ] Open `src/app/app.module.ts` — add `CUSTOM_ELEMENTS_SCHEMA`
- [ ] Create `src/app/workflow-builder/workflow-builder.component.ts`
- [ ] Create `src/app/workflow-builder/workflow-builder.component.html`
- [ ] Create `src/app/json-preview/json-preview.component.ts`
- [ ] Import the library: add `import 'c1x-workflow-builder'` to `main.ts`

### Algorithm for `app.module.ts` — the critical Angular setup

Without `CUSTOM_ELEMENTS_SCHEMA`, Angular throws an error on every unknown HTML element:

```typescript
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'
import { BrowserModule } from '@angular/platform-browser'
import { AppComponent } from './app.component'
import { WorkflowBuilderComponent } from './workflow-builder/workflow-builder.component'

@NgModule({
  declarations: [AppComponent, WorkflowBuilderComponent],
  imports: [BrowserModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],  // ← this is the key line
  bootstrap: [AppComponent]
})
export class AppModule {}
```

### Algorithm for `workflow-builder.component.ts`

Angular interacts with the custom element through `@ViewChild` and `HostListener`:

1. Use `@ViewChild('builder', { static: true }) builderRef: ElementRef`
2. In `ngAfterViewInit()` — this is Angular's equivalent of `connectedCallback`:
   - Call `this.builderRef.nativeElement.addEventListener('workflow-change', this.onWorkflowChange.bind(this))`
   - Call `this.builderRef.nativeElement.addEventListener('workflow-ready', this.onReady.bind(this))`
3. In `ngOnDestroy()`:
   - Remove all event listeners — same pattern as React's useEffect cleanup
4. Expose methods through the component class:
   ```typescript
   getWorkflow() {
     return this.builderRef.nativeElement.getWorkflow()
   }
   loadWorkflow(json: string) {
     return this.builderRef.nativeElement.loadWorkflow(json)
   }
   ```

### Algorithm for `workflow-builder.component.html`

Angular attribute binding for boolean attributes needs special syntax:

```html
<div style="width: 100%; height: 600px;">
  <c1x-workflow-builder
    #builder
    workflow-id="angular-demo-001"
    [attr.readonly]="isReadOnly ? '' : null"
    [attr.show-json-preview]="showPreview ? '' : null"
    [attr.theme]="currentTheme">
  </c1x-workflow-builder>
</div>

<div class="toolbar">
  <button (click)="undo()">Undo</button>
  <button (click)="redo()">Redo</button>
  <button (click)="exportWorkflow()">Export JSON</button>
  <button (click)="validate()">Validate</button>
</div>
```

### Why `[attr.readonly]="isReadOnly ? '' : null"` and not `[readonly]="isReadOnly"`

Angular property binding `[readonly]` sets the DOM PROPERTY, not the HTML ATTRIBUTE. Custom elements read HTML attributes in `attributeChangedCallback`. You must use `[attr.readonly]` to set the actual attribute. Setting it to `''` (empty string) means the attribute is present (truthy for boolean HTML attributes). Setting it to `null` removes the attribute entirely.

---

## Part E — Common Problems and Fixes

### Problem 1 — `customElements.define` called twice error

**Symptom:** Console error: `Failed to execute 'define' on 'CustomElementRegistry': the name "c1x-workflow-builder" has already been used`

**Cause:** The library bundle was loaded twice — once by the React app's bundler and once as a separate script tag, OR hot module replacement re-executed the registration.

**Fix:** The guard in `index.ts` handles this:
```typescript
if (!customElements.get('c1x-workflow-builder')) {
  customElements.define('c1x-workflow-builder', WorkflowBuilderElement)
}
```
If you see this error despite the guard, check that the import path resolves to the same file both times — sometimes a symlink and a direct path resolve to different module instances.

---

### Problem 2 — TypeScript cannot find module `c1x-workflow-builder`

**Symptom:** `Cannot find module 'c1x-workflow-builder' or its corresponding type declarations`

**Cause:** Either the `npm link` did not complete, or the `types` field in `package.json` points to a file that does not exist yet.

**Fix checklist:**
- [ ] Verify `dist/index.d.ts` exists — run `npm run build` again if not
- [ ] Verify `node_modules/c1x-workflow-builder` exists and is a symlink: `ls -la node_modules | grep c1x`
- [ ] Verify `package.json` has `"types": "./dist/index.d.ts"` — exact path must match what exists

---

### Problem 3 — Custom element renders but has zero height

**Symptom:** The element appears in the DOM but you see nothing — inspector shows height 0.

**Cause:** Custom elements default to `display: inline`. Inline elements do not accept width/height from CSS. The `:host { display: block }` in your shadow styles fixes this, but only after the shadow root is attached.

**Fix:**
- Ensure the host app gives the element explicit height in its own CSS: `height: 600px` or `height: 100vh`
- Verify `:host { display: block; width: 100%; height: 100% }` is in `host-styles.ts`
- Never rely on the parent to magically stretch the element — always set explicit height on the custom element tag

---

### Problem 4 — LiteGraph canvas is blurry on MacBook

**Symptom:** Node text and edges look fuzzy, not crisp.

**Cause:** The canvas pixel dimensions are set to CSS pixel dimensions but not multiplied by `devicePixelRatio`. On Retina screens, `devicePixelRatio` is 2, meaning the canvas needs to be 2x the CSS size internally.

**Fix:** The `ResizeObserver` algorithm in `canvas-manager.ts` handles this — verify it is running correctly. Quick test: `console.log(window.devicePixelRatio)` — if it is 2 and canvas looks blurry, the resize algorithm is not being applied.

---

### Problem 5 — Angular change detection does not update after custom event

**Symptom:** `workflow-change` fires and you update a component property, but the Angular template does not re-render.

**Cause:** Custom DOM events happen outside Angular's Zone.js — Angular's change detection does not know the event occurred.

**Fix:**
```typescript
import { NgZone } from '@angular/core'

constructor(private zone: NgZone) {}

ngAfterViewInit() {
  this.builderRef.nativeElement.addEventListener('workflow-change', (e) => {
    this.zone.run(() => {          // ← wrap in zone.run
      this.workflowJson = e.detail.json
    })
  })
}
```
`zone.run()` tells Angular "something happened outside your awareness, please check for changes now."

---

## Part F — The Rebuild Cycle Reference Card

Print this and stick it on your wall:

```
CHANGED LIBRARY CODE?
  1. cd c1x/c1x-workflow-builder
  2. npm run build
  3. Refresh demo browser
  (if using npm run dev --watch, skip step 2)

CHANGED REACT DEMO CODE?
  → Vite HMR handles it automatically

CHANGED ANGULAR DEMO CODE?
  → Angular CLI handles it automatically

BROKE THE LINK?
  1. cd c1x/c1x-workflow-builder
  2. npm unlink
  3. npm link
  4. cd c1x/c1x-react-demo
  5. npm unlink c1x-workflow-builder
  6. npm link c1x-workflow-builder
  (repeat step 4-6 for Angular)

NODE MODULES CORRUPTED?
  1. cd demo app folder
  2. rm -rf node_modules
  3. npm install
  4. npm link c1x-workflow-builder
```

---

## Testing Checklist for Phase 6

**Library build:**
- [ ] `npm run build` completes with zero errors
- [ ] `dist/` contains `index.js`, `index.cjs`, `index.d.ts`
- [ ] `index.js` contains `customElements.define`

**npm link:**
- [ ] `npm list -g --depth=0` shows `c1x-workflow-builder`
- [ ] `node_modules/c1x-workflow-builder` in React demo is a symlink
- [ ] `node_modules/c1x-workflow-builder` in Angular demo is a symlink

**React demo:**
- [ ] `<c1x-workflow-builder>` renders without console errors
- [ ] `workflow-change` event fires and updates React state
- [ ] `ref.current.getWorkflow()` returns valid JSON
- [ ] `ref.current.loadWorkflow(json)` rebuilds canvas correctly
- [ ] TypeScript shows no errors in `declarations.d.ts`

**Angular demo:**
- [ ] `<c1x-workflow-builder>` renders without `ng` unknown element warnings
- [ ] `workflow-change` event updates Angular template via `zone.run()`
- [ ] `builderRef.nativeElement.getWorkflow()` returns valid JSON
- [ ] Boolean attribute binding `[attr.readonly]` toggles correctly

---

## Connection to Phase 8

Phase 6 proves the library works. Phase 8 builds a polished demo page that uses `loadWorkflow(sampleJson)` to show a pre-built workflow on first load — the final piece needed for the challenge submission.

Ready for Phase 8? Say **phase 8** and I'll build the full plan.
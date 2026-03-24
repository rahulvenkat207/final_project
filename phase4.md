# Phase 4 — Modal System (Shoelace + Vanilla TS) Full Plan

---

## The Big Picture Mental Model

Phase 4 is the **conversation layer** between the user and the workflow engine. When a user drops or double-clicks a node, the canvas pauses and asks "what do you want this node to do?" That conversation happens through the modal.

Think of Phase 4 as a **smart form factory**. It does not have one modal — it has one modal SHELL that dynamically fills itself with different forms depending on which node type was clicked. The shell handles open/close/backdrop/animation. The forms handle the actual field logic per node type.

```
User double-clicks a Wait node
        ↓
Phase 3 (BaseWorkflowNode.onDblClick) fires
        ↓
Calls ModalManager.open(nodeId, nodeType, existingParams)
        ↓
ModalManager picks WaitForm
        ↓
WaitForm renders inside the Shoelace <sl-dialog> shell
        ↓
User fills duration=2, unit=days, clicks Save
        ↓
ModalManager calls engine.configureNode(nodeId, params)
        ↓
WorkflowEngine emits 'node:configured'
        ↓
Phase 3 Renderer updates node visual to CONFIGURED (green check)
```

The modal never touches the canvas. The canvas never touches the modal. They only communicate through WorkflowEngine events. Fully decoupled.

---

## Why Shoelace is the Right Choice Here

Shoelace is built on the Custom Elements API — the same technology your Web Component wrapper (Phase 5) will use. This means:

- Zero framework dependency — works in vanilla TS, React, Angular without adapters
- `<sl-dialog>` gives you a fully accessible modal with backdrop, focus trap, escape-to-close, animations — all for free
- `<sl-input>`, `<sl-select>`, `<sl-option>` give you styled form fields that match the dialog aesthetic automatically
- It loads via a single CDN import or npm install — no build configuration needed
- It does not pollute your global CSS — Shoelace uses CSS custom properties scoped to its components

---

## File Structure for Phase 4

```
src/modal/
├── forms/
│   ├── base-form.ts          ← shared form interface all forms implement
│   ├── audience-form.ts
│   ├── wait-form.ts
│   ├── filter-form.ts
│   ├── action-form.ts
│   ├── split-form.ts
│   └── end-form.ts
├── components/
│   ├── modal-shell.ts        ← the <sl-dialog> wrapper
│   └── field-validator.ts    ← per-field live validation logic
├── modal-manager.ts          ← single public entry point for Phase 4
└── modal-styles.ts           ← scoped CSS string injected into shadow DOM
```

---

## File 1 — `components/modal-shell.ts`

### What this file is
The physical container of every modal in the system. It owns the `<sl-dialog>` element, manages open/close lifecycle, handles the header and footer buttons, and swaps the inner form content depending on which node type is being configured.

### Checklist
- [ ] `ModalShell` class
- [ ] `constructor()` — creates the `<sl-dialog>` element, appends to `document.body`
- [ ] Inject Shoelace CSS + JS via dynamic `<link>` and `<script>` tags if not already loaded — check `customElements.get('sl-dialog')` first to avoid double-loading
- [ ] Create the dialog's header slot: node type icon + node type label
- [ ] Create the dialog's default slot: empty `<div id="form-mount">` where forms inject themselves
- [ ] Create the dialog's footer slot: Cancel button (`<sl-button variant="default">`) + Save button (`<sl-button variant="primary">`)
- [ ] Save button starts disabled — only enables when form reports valid
- [ ] Listen to `sl-after-hide` event on the dialog — fires after close animation completes, used for cleanup
- [ ] Listen to `sl-request-close` event — fires when user presses Escape or clicks backdrop — call `handleCloseRequest()`
- [ ] Implement `open(config: ModalConfig)` — sets title, mounts form, opens dialog
- [ ] Implement `close()` — calls `dialog.hide()`, clears form mount
- [ ] Implement `setTitle(nodeType)` — updates header with correct icon and label
- [ ] Implement `mountForm(formElement: HTMLElement)` — replaces content of `form-mount`
- [ ] Implement `setSaveEnabled(bool)` — toggles Save button disabled state
- [ ] Implement `onSaveClick(callback)` — registers save handler
- [ ] Implement `onCancelClick(callback)` — registers cancel handler
- [ ] Implement `destroy()` — removes dialog from DOM, clears all listeners

### Algorithm for `open(config: ModalConfig)`

`ModalConfig` is:
```
{
  nodeId: string
  nodeType: NodeType
  existingParams?: Partial<AnyParams>
  onSave: (params) => void
  onCancel: () => void
}
```

1. Store the config as `this.currentConfig`
2. Call `setTitle(config.nodeType)` — updates the header
3. Call `setSaveEnabled(false)` — reset Save button to disabled
4. Clear `form-mount` innerHTML
5. Call `dialog.show()` — Shoelace handles animation and focus trap
6. After show animation: call `mountForm(formElement)` — form renders inside
7. Register Save button click: calls `currentConfig.onSave(form.getValues())`
8. Register Cancel button click: calls `handleCloseRequest()`

### Algorithm for `handleCloseRequest()`

This fires when user presses Escape, clicks backdrop, or clicks Cancel:

1. Check if the current form has any unsaved changes — call `form.isDirty()`
2. If form is NOT dirty (user has not typed anything): close immediately, call `config.onCancel()`
3. If form IS dirty: show a Shoelace `<sl-alert>` warning inline inside the dialog: "You have unsaved changes. Close anyway?" with Confirm/Keep Editing buttons
4. If user confirms: close dialog, call `config.onCancel()`
5. If user keeps editing: dismiss alert, stay open
6. On close: node status stays `UNCONFIGURED` — no engine call is made

### Algorithm for `setTitle(nodeType)`

1. Look up the node type's display label and color from a config map
2. Set `dialog.label` property to the label (Shoelace uses this for the header)
3. Create an SVG icon element for the node type
4. Inject the icon into the `label` slot of the dialog
5. Set a CSS custom property on the dialog for the accent color: `dialog.style.setProperty('--header-color', nodeColor)`

---

## File 2 — `forms/base-form.ts`

### What this file is
An abstract base class (or TypeScript interface) that every node form must implement. This is the contract that `ModalShell` relies on to interact with forms without knowing their internals.

### Checklist
- [ ] Define `IForm` interface with these methods:
  - [ ] `render(container: HTMLElement, existingParams?: any): void` — mounts form HTML into container
  - [ ] `getValues(): any` — returns current form values as a params object
  - [ ] `isValid(): boolean` — returns true only if all required fields pass validation
  - [ ] `isDirty(): boolean` — returns true if user has changed any field from initial values
  - [ ] `onValidityChange(callback: (valid: boolean) => void): void` — fires when validity state changes
  - [ ] `destroy(): void` — removes event listeners, cleans up
- [ ] Create `BaseForm` abstract class implementing `IForm`
- [ ] `BaseForm` handles: tracking initial values for dirty checking, firing validity callbacks, common field error display pattern
- [ ] `BaseForm.setFieldError(fieldId, message)` — shows red error text below a field
- [ ] `BaseForm.clearFieldError(fieldId)` — removes error text
- [ ] `BaseForm.trackField(element)` — registers a field for dirty tracking

### Algorithm for dirty checking

Dirty means "the user has changed something from the original state":

1. In `render()`, after fields are created, snapshot the initial values: `initialValues = this.getValues()`
2. In `isDirty()`: compare `JSON.stringify(getValues())` against `JSON.stringify(initialValues)`
3. If they differ, the form is dirty
4. This works because all param values are plain serializable data

---

## File 3 — `forms/audience-form.ts`

### What this file is
The config form for Audience nodes. Requires one field: Segment Name (text input).

### Checklist
- [ ] `AudienceForm extends BaseForm`
- [ ] `render()` creates:
  - [ ] `<sl-input>` with label `"Segment Name"`, placeholder `"e.g. Inactive Users"`, `required`
  - [ ] Helper text below: `"Define which audience segment enters this workflow"`
- [ ] `getValues()` returns `{ segment: slInput.value.trim() }`
- [ ] `isValid()` returns `segment.length > 0`
- [ ] On `sl-input` event: call `onValidityChange` callback with current validity
- [ ] On `sl-invalid` event: call `setFieldError('segment', 'Segment name is required')`

### Algorithm for `render(container, existingParams?)`

1. Create a wrapper `<div>` with class `form-body`
2. Create the `<sl-input>` element: `document.createElement('sl-input')`
3. Set attributes: `label`, `placeholder`, `required`, `autocomplete="off"`
4. If `existingParams?.segment` exists, set `slInput.value = existingParams.segment` — pre-fills on re-open
5. Add `sl-input` event listener — fires on every keystroke
6. In the listener: validate, call `onValidityChange(isValid())`
7. Append to wrapper, append wrapper to container
8. Focus the input after a short delay: `setTimeout(() => slInput.focus(), 100)` — Shoelace needs time to upgrade the custom element before focus works

---

## File 4 — `forms/wait-form.ts`

### What this file is
The config form for Wait nodes. Requires two fields: Duration (number) and Unit (dropdown: Minutes, Hours, Days).

### Checklist
- [ ] `WaitForm extends BaseForm`
- [ ] `render()` creates:
  - [ ] `<sl-input>` type `"number"` with label `"Duration"`, min `"1"`, placeholder `"e.g. 2"`
  - [ ] `<sl-select>` with label `"Unit"` containing three `<sl-option>` children
  - [ ] `<sl-option value="minutes">Minutes</sl-option>`
  - [ ] `<sl-option value="hours">Hours</sl-option>`
  - [ ] `<sl-option value="days">Days</sl-option>`
  - [ ] Layout: both fields side by side using a flex row div
- [ ] `getValues()` returns `{ duration: Number(durationInput.value), unit: unitSelect.value }`
- [ ] `isValid()` returns `duration > 0 && unit is not empty`
- [ ] On either field change: re-run validation, fire `onValidityChange`
- [ ] Default unit selection: pre-select `"hours"` if no existing params

### Algorithm for side-by-side field layout

Shoelace inputs are block-level by default. To put Duration and Unit side by side:

1. Create a container `<div>` with `style="display:flex; gap:12px; align-items:flex-end"`
2. Wrap the duration input in a div with `style="flex:1"` — takes up remaining space
3. Wrap the unit select in a div with `style="flex:1"` — equal space
4. Append both wrappers to the flex container
5. `align-items:flex-end` ensures both fields align at their bottom edges even if label heights differ

---

## File 5 — `forms/filter-form.ts`

### What this file is
The config form for Filter nodes. Requires two fields: Condition (dropdown) and Value (text).

### Checklist
- [ ] `FilterForm extends BaseForm`
- [ ] `render()` creates:
  - [ ] `<sl-select>` with label `"Condition"`:
    - [ ] `<sl-option value="opened_email">Opened Email</sl-option>`
    - [ ] `<sl-option value="purchased">Purchased</sl-option>`
    - [ ] `<sl-option value="clicked_link">Clicked Link</sl-option>`
    - [ ] `<sl-option value="not_purchased">Did Not Purchase</sl-option>`
  - [ ] `<sl-input>` with label `"Value"`, placeholder changes based on condition selected
- [ ] When condition changes to `"opened_email"`: set value placeholder to `"e.g. Campaign_April"`
- [ ] When condition changes to `"purchased"`: set value placeholder to `"e.g. Product_ID_123"`
- [ ] `getValues()` returns `{ condition: conditionSelect.value, value: valueInput.value.trim() }`
- [ ] `isValid()` returns both fields non-empty
- [ ] Listen to `sl-change` on the select to update placeholder dynamically

### Algorithm for dynamic placeholder update

1. Create a `conditionPlaceholderMap`:
   ```
   opened_email  → 'e.g. Newsletter_April'
   purchased     → 'e.g. ProductSKU_001'
   clicked_link  → 'e.g. https://...'
   not_purchased → 'e.g. ProductSKU_001'
   ```
2. On `sl-change` event of the condition select:
   - Read `conditionSelect.value`
   - Look up the placeholder from the map
   - Set `valueInput.placeholder = newPlaceholder`
   - Also clear the value input if the condition changed — old value is probably irrelevant
   - Re-run validation

---

## File 6 — `forms/action-form.ts`

### What this file is
The config form for Action nodes. Requires two fields: Channel (dropdown: Email, SMS, WhatsApp) and Template ID (text).

### Checklist
- [ ] `ActionForm extends BaseForm`
- [ ] `render()` creates:
  - [ ] `<sl-select>` with label `"Channel"`:
    - [ ] `<sl-option value="email">📧 Email</sl-option>`
    - [ ] `<sl-option value="sms">💬 SMS</sl-option>`
    - [ ] `<sl-option value="whatsapp">📱 WhatsApp</sl-option>`
  - [ ] `<sl-input>` with label `"Template ID"`, placeholder `"e.g. T-101"`
  - [ ] Helper text: `"Enter the template ID from your campaign library"`
- [ ] `getValues()` returns `{ channel: channelSelect.value, templateId: templateInput.value.trim() }`
- [ ] `isValid()` returns both fields non-empty
- [ ] When channel is `"whatsapp"`: show an `<sl-alert variant="warning">` inline — `"WhatsApp requires pre-approved templates only"`
- [ ] On channel change: show/hide the warning alert accordingly

### Algorithm for the conditional WhatsApp warning

1. Create the `<sl-alert>` element with `variant="warning"` and the warning text
2. Initially set `alert.style.display = 'none'`
3. Append it below the template ID field
4. On `sl-change` of the channel select:
   - If `value === 'whatsapp'`: call `alert.show()` (Shoelace method — animated)
   - Otherwise: call `alert.hide()`

---

## File 7 — `forms/split-form.ts`

### What this file is
The config form for Split nodes. A Split branches the flow into multiple paths. Requires defining the split condition and branch labels.

### Checklist
- [ ] `SplitForm extends BaseForm`
- [ ] `render()` creates:
  - [ ] `<sl-input>` with label `"Split Condition"`, placeholder `"e.g. Preferred communication channel"`
  - [ ] A branches section with label `"Branch Labels"`
  - [ ] Two `<sl-input>` fields for Branch A and Branch B labels — default values `"Branch A"` and `"Branch B"`
  - [ ] An `<sl-button size="small" variant="text">+ Add Branch</sl-button>` below — adds a third branch input (max 4)
  - [ ] Each branch input after the first two has a remove `×` button
- [ ] `getValues()` returns `{ condition: conditionInput.value, branches: [branchA, branchB, ...] }`
- [ ] `isValid()` returns condition non-empty AND all branch labels non-empty AND minimum 2 branches
- [ ] `+ Add Branch` button disabled when branch count reaches 4

### Algorithm for dynamic branch addition

1. Keep a `branchInputs: SlInput[]` array starting with 2 inputs
2. On `+ Add Branch` click:
   - If `branchInputs.length >= 4`: return (button should be disabled anyway)
   - Create a new flex row: `<sl-input>` + `<sl-icon-button name="x">` remove button
   - Push the new input into `branchInputs`
   - Append the row to the branches container
   - Disable the Add button if count is now 4
   - Re-run validation
3. On remove button click (only shown for branches 3 and 4):
   - Remove that input from `branchInputs`
   - Remove the row from the DOM
   - Re-enable Add button
   - Re-run validation

---

## File 8 — `forms/end-form.ts`

### What this file is
End nodes have no required params. But a form still appears — it shows a confirmation summary of the workflow path that leads to this end node.

### Checklist
- [ ] `EndForm extends BaseForm`
- [ ] `render()` creates:
  - [ ] A simple info display — `<sl-alert variant="success" open>` with text `"This node marks the end of a workflow path."`
  - [ ] An optional `<sl-input>` for a path label — `"Path Label (optional)"`, placeholder `"e.g. Converted Users"`
- [ ] `getValues()` returns `{ label: labelInput.value.trim() || 'End' }`
- [ ] `isValid()` always returns `true` — no required fields
- [ ] `onValidityChange` immediately fires `true` on render — Save button enables right away

---

## File 9 — `components/field-validator.ts`

### What this file is
A reusable validation utility shared by all forms. Keeps validation logic out of form files — forms only define WHAT fields they have, not HOW to validate common patterns.

### Checklist
- [ ] `FieldValidator` static class (all static methods, no instantiation)
- [ ] `validateRequired(value: string): ValidationResult` — fails if empty after trim
- [ ] `validatePositiveNumber(value: string): ValidationResult` — fails if not a number or ≤ 0
- [ ] `validateMinLength(value: string, min: number): ValidationResult` — fails if too short
- [ ] `validateMaxLength(value: string, max: number): ValidationResult` — fails if too long
- [ ] `validateEnum(value: string, allowed: string[]): ValidationResult` — fails if not in allowed list
- [ ] `validateTemplateId(value: string): ValidationResult` — checks format `T-<alphanumeric>`
- [ ] `validateAll(rules: ValidationRule[]): ValidationResult` — runs all rules, returns first failure
- [ ] Each method returns `{ valid: boolean, message: string }`

### Algorithm for `validateAll(rules)`

1. `rules` is an array of `{ value, validator, ...args }` objects
2. Loop through each rule
3. Call the validator function with value and args
4. If any returns `valid: false`, immediately return that result — fail fast
5. If all pass, return `{ valid: true, message: '' }`
6. Forms use this to run all their field validations in one call and get the first error

---

## File 10 — `modal-manager.ts`

### What this file is
The single public entry point for all of Phase 4. Phase 3 only ever calls `ModalManager`. It never touches `ModalShell` or any form directly. ModalManager owns one `ModalShell` instance and reuses it for every node configuration.

### Checklist
- [ ] `ModalManager` class with `constructor(engine: WorkflowEngine)`
- [ ] Creates ONE `ModalShell` instance stored as `this.shell` — reused for every modal open
- [ ] Maintains `isOpen: boolean` flag — prevents double-open
- [ ] Implements `open(nodeId, nodeType, existingParams?)`:
  - [ ] If already open: close current first, then open new
  - [ ] Pick the right form class based on `nodeType`
  - [ ] Instantiate the form
  - [ ] Call `shell.open({ nodeId, nodeType, existingParams, onSave, onCancel })`
  - [ ] Pass `onValidityChange` from the form to `shell.setSaveEnabled`
- [ ] Implements `close()` — calls `shell.close()`
- [ ] The `onSave` callback:
  - [ ] Gets `params = form.getValues()`
  - [ ] Calls `engine.configureNode(nodeId, params)`
  - [ ] If engine returns error: show `<sl-alert variant="danger">` inside shell with error message, do NOT close
  - [ ] If engine returns success: call `shell.close()`
- [ ] The `onCancel` callback:
  - [ ] Calls `shell.close()` — node stays `UNCONFIGURED`
- [ ] Listen to `engine.on('node:deleted')` — if the node being configured gets deleted externally, auto-close the modal
- [ ] Implements `destroy()` — destroys shell, removes engine listeners

### Algorithm for form selection

Simple factory pattern inside `open()`:

1. Create a `formClassMap`:
   ```
   audience → AudienceForm
   wait     → WaitForm
   filter   → FilterForm
   action   → ActionForm
   split    → SplitForm
   end      → EndForm
   ```
2. Look up `formClassMap[nodeType]`
3. If not found: log error and return — should never happen
4. Instantiate: `const form = new FormClass()`
5. Call `form.render(shellFormMount, existingParams)`
6. Wire `form.onValidityChange(valid => shell.setSaveEnabled(valid))`
7. Trigger initial validity check: `shell.setSaveEnabled(form.isValid())` — handles pre-filled forms

---

## File 11 — `modal-styles.ts`

### What this file is
A TypeScript file that exports a CSS string. This is injected into the page (or Shadow DOM in Phase 5) to style the modal shell and customize Shoelace's CSS custom properties to match the C1X design system.

### Checklist
- [ ] Export a single `MODAL_STYLES` string constant
- [ ] Override Shoelace dialog width: `--width: 480px`
- [ ] Override Shoelace panel border radius: `--sl-border-radius-medium: 12px`
- [ ] Set dialog header background to match node type color (dynamic via CSS var)
- [ ] Style the `form-body` wrapper: `padding: 8px 0`, `display: flex`, `flex-direction: column`, `gap: 16px`
- [ ] Style the footer buttons: Save button uses C1X brand color (`#1A73E8`), Cancel is ghost
- [ ] Add `@keyframes` for form fields fading in on open: `opacity 0 → 1` over 150ms with stagger per field
- [ ] Style the inline error text below fields: `font-size: 12px`, `color: #D93025`
- [ ] Inject styles once via `document.head.appendChild(styleTag)` — check if already injected first

---

## How Phase 4 Connects to Other Phases

```
Phase 4 (Modal System)
│
├── Receives trigger from Phase 3
│     └── BaseWorkflowNode.onDblClick() calls ModalManager.open(nodeId, nodeType, params)
│
├── Reads/writes Phase 2 WorkflowEngine
│     └── engine.configureNode(nodeId, params)  ← on save
│     └── engine.on('node:deleted')             ← auto-close guard
│
├── Notifies Phase 3 via WorkflowEngine events (no direct call)
│     └── engine emits 'node:configured'
│     └── Phase 3 EngineSync listens → updates node visual
│
└── Consumed by Phase 5 (Web Component)
      └── new ModalManager(engine) created inside the Web Component
      └── ModalManager.destroy() called in Web Component disconnectedCallback
```

---

## Full User Interaction Trace

To make this concrete, trace a complete configure → save flow:

```
User double-clicks the Filter node on canvas
  → Phase 3: BaseWorkflowNode.onDblClick() fires
    → calls modalManager.open('n_3f9a', 'filter', undefined)
      → ModalManager picks FilterForm
      → FilterForm.render(formMount, undefined)
        → Creates <sl-select> and <sl-input>
        → isValid() = false (both empty)
        → fires onValidityChange(false)
          → shell.setSaveEnabled(false) → Save button is disabled
      → shell.open() → <sl-dialog> animates open

User selects "Purchased" from Condition dropdown
  → FilterForm sl-change fires
    → updates value placeholder to "e.g. ProductSKU_001"
    → isValid() still false (value field empty)

User types "SKU_SHOES_001" in the Value field
  → FilterForm sl-input fires
    → isValid() = true (both fields filled)
    → fires onValidityChange(true)
      → shell.setSaveEnabled(true) → Save button enables

User clicks Save
  → shell fires onSave callback
    → form.getValues() = { condition: 'purchased', value: 'SKU_SHOES_001' }
    → engine.configureNode('n_3f9a', { condition: 'purchased', value: 'SKU_SHOES_001' })
      → WorkflowEngine validates params ✓
      → graph.nodes finds n_3f9a, sets params, sets status CONFIGURED
      → emits 'node:configured'
        → Phase 3 EngineSync.onEngineNodeConfigured() fires
          → finds LiteGraph node by ID map
          → calls lgNode.markConfigured(params)
            → node redraws with green checkmark and "Purchased: SKU_SHOES_001" summary
    → shell.close() → <sl-dialog> animates closed
```

Clean. Every layer only knows about its neighbors.

---

## Testing Strategy for Phase 4

- Open modal for each of the 6 node types — verify correct fields render
- Click Save with empty fields — verify Save button is disabled, no engine call made
- Fill fields partially — verify Save stays disabled until ALL required fields are valid
- Fill all fields, click Save — verify `engine.configureNode` called with correct params shape
- Close modal without saving — verify node status remains `UNCONFIGURED`
- Re-open a configured node — verify fields pre-fill with existing params
- Delete a node while its modal is open — verify modal auto-closes
- Test the Split form add/remove branch buttons
- Test the WhatsApp warning alert shows and hides correctly

---

Ready for Phase 5 (Web Component wrapper)? Say **phase 5** and I'll build the full plan.
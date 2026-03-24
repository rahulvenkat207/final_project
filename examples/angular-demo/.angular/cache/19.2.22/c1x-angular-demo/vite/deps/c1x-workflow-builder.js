import {
  require_litegraph
} from "./chunk-TAI7Q5OT.js";
import {
  __async,
  __objRest,
  __spreadProps,
  __spreadValues,
  __superGet,
  __toESM,
  __yieldStar
} from "./chunk-2SLMQRIO.js";

// ../../dist/index.js
var import_litegraph = __toESM(require_litegraph());
var r = class {
  listeners = /* @__PURE__ */ new Map();
  on(e7, t2) {
    this.listeners.has(e7) || this.listeners.set(e7, /* @__PURE__ */ new Set()), this.listeners.get(e7)?.add(t2);
  }
  off(e7, t2) {
    let n2 = this.listeners.get(e7);
    n2 && (n2.delete(t2), n2.size === 0 && this.listeners.delete(e7));
  }
  once(e7, t2) {
    let n2 = (r2) => {
      this.off(e7, n2), t2(r2);
    };
    this.on(e7, n2);
  }
  emit(e7, t2) {
    let n2 = this.listeners.get(e7);
    if (!(!n2 || n2.size === 0)) for (let r2 of Array.from(n2)) try {
      r2(t2);
    } catch (t3) {
      console.error(`Error in event handler for event "${e7}":`, t3);
    }
  }
  clear() {
    this.listeners.clear();
  }
};
var i = class {
  undoStack = [];
  redoStack = [];
  maxHistory;
  eventBus;
  constructor(e7, t2 = 50) {
    this.eventBus = e7, this.maxHistory = t2;
  }
  push(e7) {
    this.undoStack.push(e7), this.undoStack.length > this.maxHistory && this.undoStack.shift(), this.redoStack = [], this.emitHistoryChanged();
  }
  undo(e7) {
    if (this.undoStack.length === 0) return null;
    let t2 = this.undoStack.pop();
    return this.redoStack.push(e7), this.emitHistoryChanged(), t2;
  }
  redo(e7) {
    if (this.redoStack.length === 0) return null;
    let t2 = this.redoStack.pop();
    return this.undoStack.push(e7), this.emitHistoryChanged(), t2;
  }
  clear() {
    this.undoStack = [], this.redoStack = [], this.emitHistoryChanged();
  }
  canUndo() {
    return this.undoStack.length > 0;
  }
  canRedo() {
    return this.redoStack.length > 0;
  }
  emitHistoryChanged() {
    this.eventBus.emit("history:changed", {
      canUndo: this.undoStack.length > 0,
      canRedo: this.redoStack.length > 0
    });
  }
};
function a() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (e7) => {
    let t2 = Math.random() * 16 | 0;
    return (e7 === "x" ? t2 : t2 & 3 | 8).toString(16);
  });
}
function o() {
  return typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : a();
}
function s() {
  return `n_${o().substring(0, 8)}`;
}
function c(e7, t2) {
  return `e_${e7}_${t2}`;
}
function l() {
  return `c1x_${Date.now()}_${o().substring(0, 4)}`;
}
function u(e7) {
  let t2 = /* @__PURE__ */ new Map();
  for (let n2 of e7) t2.has(n2.source) || t2.set(n2.source, []), t2.get(n2.source)?.push(n2.target);
  return t2;
}
function d(e7, t2, n2) {
  let r2 = u(n2), i2 = /* @__PURE__ */ new Set();
  function a2(t3) {
    if (t3 === e7) return true;
    if (i2.has(t3)) return false;
    i2.add(t3);
    let n3 = r2.get(t3) || [];
    for (let e8 of n3) if (a2(e8)) return true;
    return false;
  }
  return a2(t2);
}
function f(e7, t2) {
  let n2 = u(t2), r2 = /* @__PURE__ */ new Map();
  for (let t3 of e7) r2.set(t3.id, 0);
  for (let e8 of t2) {
    let t3 = r2.get(e8.target) || 0;
    r2.set(e8.target, t3 + 1);
  }
  let i2 = [];
  for (let [e8, t3] of r2.entries()) t3 === 0 && i2.push(e8);
  let a2 = [];
  for (; i2.length > 0; ) {
    let e8 = i2.shift();
    a2.push(e8);
    let t3 = n2.get(e8) || [];
    for (let e9 of t3) {
      let t4 = r2.get(e9) || 0;
      r2.set(e9, t4 - 1), r2.get(e9) === 0 && i2.push(e9);
    }
  }
  return a2.length === e7.length ? a2 : null;
}
function p(e7) {
  let t2 = /* @__PURE__ */ new Set();
  for (let n2 of e7.edges) t2.add(n2.target);
  return e7.nodes.filter((e8) => !t2.has(e8.id)).map((e8) => e8.id);
}
function m(e7) {
  let t2 = /* @__PURE__ */ new Set();
  for (let n2 of e7.edges) t2.add(n2.source);
  return e7.nodes.filter((e8) => !t2.has(e8.id)).map((e8) => e8.id);
}
function h(e7, t2) {
  let n2 = u(t2), r2 = /* @__PURE__ */ new Set(), i2 = /* @__PURE__ */ new Set(), a2 = null, o2 = [];
  function s2(e8) {
    if (i2.has(e8)) return a2 = e8, true;
    if (r2.has(e8)) return false;
    i2.add(e8), o2.push(e8);
    let t3 = n2.get(e8) || [];
    for (let e9 of t3) if (s2(e9)) return true;
    return i2.delete(e8), o2.pop(), r2.add(e8), false;
  }
  for (let t3 of e7) if (!r2.has(t3.id) && s2(t3.id)) {
    if (a2) {
      let e8 = o2.indexOf(a2);
      if (e8 !== -1) return o2.slice(e8);
    }
    return o2;
  }
  return null;
}
var g = class e2 {
  static validate(t2) {
    let n2 = [...e2.validateNoCycles(t2), ...e2.validateNodeParams(t2), ...e2.validateSingleRoot(t2), ...e2.validateEndNode(t2), ...e2.validateNoOrphanEdges(t2), ...e2.validateNoDetachedNodes(t2)];
    return {
      valid: n2.length === 0,
      errors: n2
    };
  }
  static validateNoCycles(e7) {
    if (f(e7.nodes, e7.edges) !== null) return [];
    let t2 = h(e7.nodes, e7.edges);
    return [{
      code: "CYCLE_DETECTED",
      message: `Your workflow contains a loop which is not allowed.${t2 ? ` Nodes involved: ${t2.join(" -> ")} -> ${t2[0]}` : ""}`
    }];
  }
  static validateNodeParams(e7) {
    let t2 = [];
    for (let n2 of e7.nodes) {
      if (!n2.params) {
        t2.push({
          code: "MISSING_PARAMS",
          message: "Node is missing params completely.",
          nodeId: n2.id
        });
        continue;
      }
      switch (n2.type) {
        case "audience":
          (!n2.params.segmentName || typeof n2.params.segmentName != "string" || n2.params.segmentName.trim() === "") && t2.push({
            code: "INVALID_PARAM",
            message: "Audience node must have a non-empty segmentName.",
            nodeId: n2.id
          });
          break;
        case "wait":
          (typeof n2.params.duration != "number" || n2.params.duration <= 0) && t2.push({
            code: "INVALID_PARAM",
            message: "Wait node must have a duration greater than zero.",
            nodeId: n2.id
          }), ["minutes", "hours", "days", "weeks"].includes(n2.params.unit) || t2.push({
            code: "INVALID_PARAM",
            message: "Wait node has invalid unit.",
            nodeId: n2.id
          });
          break;
        case "filter":
          (!n2.params.condition || n2.params.condition.trim() === "") && t2.push({
            code: "INVALID_PARAM",
            message: "Filter condition is missing.",
            nodeId: n2.id
          }), (!n2.params.value || n2.params.value.trim() === "") && t2.push({
            code: "INVALID_PARAM",
            message: "Filter value is missing.",
            nodeId: n2.id
          });
          break;
        case "action":
          (!n2.params.channel || n2.params.channel.trim() === "") && t2.push({
            code: "INVALID_PARAM",
            message: "Action channel is missing.",
            nodeId: n2.id
          }), (!n2.params.templateId || n2.params.templateId.trim() === "") && t2.push({
            code: "INVALID_PARAM",
            message: "Action templateId is missing.",
            nodeId: n2.id
          });
          break;
        case "split":
          (!n2.params.condition || n2.params.condition.trim() === "") && t2.push({
            code: "INVALID_PARAM",
            message: "Split node must have a condition.",
            nodeId: n2.id
          }), (!Array.isArray(n2.params.branches) || n2.params.branches.length < 2) && t2.push({
            code: "INVALID_PARAM",
            message: "Split node must have at least 2 branches.",
            nodeId: n2.id
          });
          break;
        case "end":
          break;
        default:
          let e8 = n2;
          t2.push({
            code: "UNKNOWN_NODE_TYPE",
            message: `Unknown node type: ${e8.type}`,
            nodeId: e8.id
          });
      }
    }
    return t2;
  }
  static validateSingleRoot(e7) {
    if (e7.nodes.length === 0) return [];
    let t2 = p(e7);
    return t2.length === 1 ? [] : t2.length === 0 ? [{
      code: "NO_ROOT_NODE",
      message: "The workflow has no entry point (possibly cycle)."
    }] : [{
      code: "MULTIPLE_ROOTS",
      message: "The workflow contains multiple disconnected path streams. Only one entry is allowed.",
      nodeId: t2.join(", ")
    }];
  }
  static validateEndNode(e7) {
    if (e7.nodes.length === 0) return [];
    let t2 = m(e7), n2 = [];
    for (let r2 of t2) {
      let t3 = e7.nodes.find((e8) => e8.id === r2);
      t3 && t3.type !== "end" && n2.push({
        code: "MISSING_END_NODE",
        message: "This path does not terminate in an End node.",
        nodeId: r2
      });
    }
    return n2;
  }
  static validateNoOrphanEdges(e7) {
    let t2 = new Set(e7.nodes.map((e8) => e8.id)), n2 = [];
    for (let r2 of e7.edges) (!t2.has(r2.source) || !t2.has(r2.target)) && n2.push({
      code: "ORPHAN_EDGE",
      message: "An edge exists between non-existent nodes.",
      edgeId: r2.id
    });
    return n2;
  }
  static validateNoDetachedNodes(e7) {
    if (e7.nodes.length <= 1) return [];
    let t2 = /* @__PURE__ */ new Set();
    for (let n3 of e7.edges) t2.add(n3.source), t2.add(n3.target);
    let n2 = [];
    for (let r2 of e7.nodes) t2.has(r2.id) || n2.push({
      code: "DETACHED_NODE",
      message: "This node is not connected to the workflow.",
      nodeId: r2.id
    });
    return n2;
  }
};
var _ = class e3 {
  static exportToJSON(e7, t2 = {}) {
    let {
      includePosition: n2 = false
    } = t2, r2 = {
      workflowId: e7.workflowId,
      nodes: e7.nodes.map((e8) => {
        let t3 = {
          id: e8.id,
          type: e8.type,
          params: e8.params
        };
        return n2 && (t3.position = e8.position), t3;
      }),
      edges: e7.edges.map((e8) => ({
        source: e8.source,
        target: e8.target
      }))
    };
    return JSON.stringify(r2, null, 2);
  }
  static importFromJSON(t2) {
    let n2;
    try {
      n2 = JSON.parse(t2);
    } catch (e7) {
      throw Error(`Failed to parse workflow JSON: ${e7.message}`);
    }
    if (!e3.validateJSONShape(n2)) throw Error("Invalid workflow JSON schema");
    return {
      workflowId: n2.workflowId,
      nodes: n2.nodes.map((e7, t3) => {
        let n3 = e7.position || {
          x: t3 * 100,
          y: Math.floor(t3 / 5) * 100
        };
        return {
          id: e7.id,
          type: e7.type,
          params: e7.params,
          position: n3,
          status: e7.params && Object.keys(e7.params).length > 0 ? "CONFIGURED" : "UNCONFIGURED",
          createdAt: Date.now()
        };
      }),
      edges: n2.edges.map((e7) => ({
        id: c(e7.source, e7.target),
        source: e7.source,
        target: e7.target,
        createdAt: Date.now()
      }))
    };
  }
  static validateJSONShape(e7) {
    if (typeof e7 != "object" || !e7 || typeof e7.workflowId != "string" || !Array.isArray(e7.nodes) || !Array.isArray(e7.edges)) return false;
    for (let t2 of e7.nodes) if (!t2.id || !t2.type || !t2.params) return false;
    for (let t2 of e7.edges) if (!t2.source || !t2.target) return false;
    return true;
  }
};
var v = class {
  graph;
  eventBus;
  historyManager;
  constructor(e7, t2, n2) {
    this.eventBus = e7, this.historyManager = t2, this.graph = {
      workflowId: n2 || l(),
      nodes: [],
      edges: []
    };
  }
  pushSnapshot() {
    let e7 = JSON.parse(JSON.stringify(this.graph));
    this.historyManager.push({
      timestamp: Date.now(),
      graph: e7
    });
  }
  getGraph() {
    return this.graph;
  }
  addNode(e7, t2) {
    this.pushSnapshot();
    let n2 = {
      id: s(),
      type: e7,
      position: t2,
      status: "UNCONFIGURED",
      createdAt: Date.now(),
      params: {}
    };
    return this.graph.nodes.push(n2), this.eventBus.emit("node:added", {
      node: n2
    }), n2;
  }
  configureNode(e7, t2) {
    let n2 = this.graph.nodes.find((t3) => t3.id === e7);
    if (!n2) return {
      valid: false,
      errors: [{
        code: "NODE_NOT_FOUND",
        message: `No node found with id ${e7}`,
        nodeId: e7
      }]
    };
    let r2 = JSON.parse(JSON.stringify(this.graph)), i2 = r2.nodes.find((t3) => t3.id === e7);
    i2.params = t2;
    let a2 = g.validateNodeParams(r2).filter((t3) => t3.nodeId === e7);
    return a2.length > 0 ? (this.eventBus.emit("validation:failed", {
      errors: a2
    }), {
      valid: false,
      errors: a2
    }) : (this.pushSnapshot(), n2.params = t2, n2.status = "CONFIGURED", this.eventBus.emit("node:configured", {
      nodeId: e7,
      params: t2
    }), {
      valid: true,
      errors: []
    });
  }
  deleteNode(e7) {
    let t2 = this.graph.nodes.findIndex((t3) => t3.id === e7);
    if (t2 === -1) return false;
    this.pushSnapshot();
    let n2 = this.graph.edges.filter((t3) => t3.source === e7 || t3.target === e7);
    this.graph.edges = this.graph.edges.filter((t3) => t3.source !== e7 && t3.target !== e7), this.graph.nodes.splice(t2, 1), this.eventBus.emit("node:deleted", {
      nodeId: e7
    });
    for (let e8 of n2) this.eventBus.emit("edge:deleted", {
      edgeId: e8.id
    });
    return true;
  }
  deleteEdge(e7) {
    let t2 = this.graph.edges.findIndex((t3) => t3.id === e7);
    return t2 === -1 ? {
      valid: false,
      errors: [{
        code: "EDGE_NOT_FOUND",
        message: `No edge found with id ${e7}`,
        edgeId: e7
      }]
    } : (this.pushSnapshot(), this.graph.edges.splice(t2, 1), this.eventBus.emit("edge:deleted", {
      edgeId: e7
    }), {
      valid: true,
      errors: []
    });
  }
  addEdge(e7, t2) {
    let n2 = this.graph.nodes.find((t3) => t3.id === e7), r2 = this.graph.nodes.find((e8) => e8.id === t2);
    if (!n2 || !r2) return {
      valid: false,
      errors: [{
        code: "NODE_NOT_FOUND",
        message: "Source or target node not found"
      }]
    };
    if (this.graph.edges.find((n3) => n3.source === e7 && n3.target === t2)) return {
      valid: false,
      errors: [{
        code: "DUPLICATE_EDGE",
        message: "Edge already exists"
      }]
    };
    if (d(e7, t2, this.graph.edges)) {
      let e8 = [{
        code: "CYCLE_DETECTED",
        message: "Adding this edge would create a cycle."
      }];
      return this.eventBus.emit("validation:failed", {
        errors: e8
      }), {
        valid: false,
        errors: e8
      };
    }
    this.pushSnapshot();
    let i2 = {
      id: c(e7, t2),
      source: e7,
      target: t2,
      createdAt: Date.now()
    };
    return this.graph.edges.push(i2), this.eventBus.emit("edge:added", {
      edge: i2
    }), i2;
  }
  loadGraph(e7) {
    try {
      let t2 = _.importFromJSON(e7), n2 = g.validate(t2);
      return n2.valid || this.eventBus.emit("validation:failed", {
        errors: n2.errors
      }), this.pushSnapshot(), this.graph = t2, this.eventBus.emit("graph:loaded", {
        graph: this.graph
      }), n2;
    } catch (e8) {
      return {
        valid: false,
        errors: [{
          code: "PARSE_ERROR",
          message: e8.message
        }]
      };
    }
  }
  restoreSnapshot(e7) {
    this.graph = JSON.parse(JSON.stringify(e7.graph));
  }
  clear(e7) {
    this.pushSnapshot(), this.graph = {
      workflowId: e7 || this.graph.workflowId || l(),
      nodes: [],
      edges: []
    }, this.eventBus.emit("graph:changed", {
      graph: this.graph
    });
  }
};
var y = class {
  config;
  eventBus;
  historyManager;
  store;
  destroyed = false;
  constructor(e7) {
    this.config = {
      maxHistory: e7?.maxHistory ?? 50,
      maxBranchesPerSplit: e7?.maxBranchesPerSplit,
      workflowId: e7?.workflowId
    }, this.eventBus = new r(), this.historyManager = new i(this.eventBus, this.config.maxHistory), this.store = new v(this.eventBus, this.historyManager, this.config.workflowId);
  }
  ensureNotDestroyed() {
    if (this.destroyed) throw Error("WorkflowEngine has been destroyed");
  }
  get events() {
    return this.eventBus;
  }
  getGraph() {
    return this.ensureNotDestroyed(), this.store.getGraph();
  }
  addNode(e7, t2) {
    return this.ensureNotDestroyed(), this.store.addNode(e7, t2);
  }
  configureNode(e7, t2) {
    return this.ensureNotDestroyed(), this.store.configureNode(e7, t2);
  }
  deleteNode(e7) {
    return this.ensureNotDestroyed(), this.store.deleteNode(e7);
  }
  connectNodes(e7, t2) {
    return this.ensureNotDestroyed(), this.store.addEdge(e7, t2);
  }
  deleteEdge(e7) {
    this.ensureNotDestroyed();
    let t2 = this.store.deleteEdge(e7);
    return t2.valid && this.emitHistoryState(), t2;
  }
  validate() {
    return this.ensureNotDestroyed(), g.validate(this.store.getGraph());
  }
  undo() {
    this.ensureNotDestroyed();
    let e7 = {
      timestamp: Date.now(),
      graph: JSON.parse(JSON.stringify(this.store.getGraph()))
    }, t2 = this.historyManager.undo(e7);
    t2 && (this.store.restoreSnapshot(t2), this.emitHistoryState(), this.eventBus.emit("graph:changed", {
      graph: this.store.getGraph()
    }));
  }
  redo() {
    this.ensureNotDestroyed();
    let e7 = {
      timestamp: Date.now(),
      graph: JSON.parse(JSON.stringify(this.store.getGraph()))
    }, t2 = this.historyManager.redo(e7);
    t2 && (this.store.restoreSnapshot(t2), this.emitHistoryState(), this.eventBus.emit("graph:changed", {
      graph: this.store.getGraph()
    }));
  }
  exportJSON(e7) {
    return this.ensureNotDestroyed(), _.exportToJSON(this.store.getGraph(), e7);
  }
  importJSON(e7) {
    return this.ensureNotDestroyed(), this.store.loadGraph(e7);
  }
  clear() {
    this.ensureNotDestroyed(), this.store.clear(this.config.workflowId), this.emitHistoryState();
  }
  emitHistoryState() {
    this.eventBus.emit("history:changed", {
      canUndo: this.historyManager.canUndo(),
      canRedo: this.historyManager.canRedo()
    });
  }
  destroy() {
    this.destroyed ||= (this.eventBus.clear(), this.historyManager.clear(), true);
  }
};
var ee = class {
  container;
  canvasEl;
  engine;
  onCanvasReady = null;
  lgraph;
  lcanvas;
  resizeObserver;
  constructor(r2, i2) {
    this.container = r2, this.engine = i2, this.canvasEl = document.createElement("canvas"), this.canvasEl.style.display = "block", this.canvasEl.style.width = "100%", this.canvasEl.style.height = "100%", this.canvasEl.style.cursor = "default", this.container.appendChild(this.canvasEl);
    let a2 = () => {
      let e7 = window.devicePixelRatio || 1, t2 = this.container.clientWidth || 600, n2 = this.container.clientHeight || 400;
      this.canvasEl.width = Math.floor(t2 * e7), this.canvasEl.height = Math.floor(n2 * e7), this.canvasEl.style.width = `${t2}px`, this.canvasEl.style.height = `${n2}px`;
    };
    a2(), this.lgraph = new import_litegraph.LGraph(), this.lcanvas = new import_litegraph.LGraphCanvas(this.canvasEl, this.lgraph), this.lcanvas.allow_reconnect_links = true, this.lcanvas.render_canvas_border = false, this.lcanvas.background_image = "", this.lcanvas.onBackgroundRender = null, import_litegraph.LiteGraph.node_box_coloured_by_mode = false, import_litegraph.LiteGraph.CONNECTING_LINK_COLOR = "#F97316", this.lcanvas.clear_background = true;
    let o2 = (e7, t2) => {
      this.drawGrid();
    };
    this.lcanvas.onDrawBackground = o2, this.resizeObserver = new ResizeObserver(() => {
      a2(), this.lcanvas?.resize && this.lcanvas.resize();
    }), this.resizeObserver.observe(this.container), this.lgraph.start(), requestAnimationFrame(() => {
      this.lcanvas?.resize && this.lcanvas.resize(), this.onCanvasReady && this.onCanvasReady();
    });
  }
  addNodeToCanvas(e7, t2, r2) {
    let i2 = {
      audience: "c1x/audience",
      wait: "c1x/wait",
      filter: "c1x/filter",
      action: "c1x/action",
      split: "c1x/split",
      end: "c1x/end"
    }[e7];
    if (!i2) return null;
    let a2 = import_litegraph.LiteGraph.createNode(i2);
    if (!a2) return null;
    let o2 = this.canvasEl.getBoundingClientRect(), s2 = t2 - o2.left, c2 = r2 - o2.top, l2 = this.lcanvas?.ds?.scale || 1, u2 = this.lcanvas?.ds?.offset || [0, 0];
    return a2.pos = [s2 / l2 - u2[0], c2 / l2 - u2[1]], this.lgraph.add(a2), a2.id?.toString?.() ?? null;
  }
  loadFromGraph(e7, t2) {
    let r2 = /* @__PURE__ */ new Map();
    this.lgraph.clear();
    for (let t3 of e7) {
      let e8 = import_litegraph.LiteGraph.createNode(`c1x/${t3.type}`);
      e8 && (e8.pos = [t3.position.x, t3.position.y], e8.workflowNodeId = t3.id, this.lgraph.add(e8), r2.set(t3.id, e8));
    }
    for (let e8 of t2) {
      let t3 = r2.get(e8.source), n2 = r2.get(e8.target);
      t3 && n2 && t3.connect(0, n2, 0);
    }
    this.lcanvas?.fitToView && this.lcanvas.fitToView();
  }
  removeNodeFromCanvas(e7) {
    let t2 = this.lgraph?._nodes?.find((t3) => t3.workflowNodeId === e7 || `${t3.id}` == `${e7}`);
    t2 && this.lgraph.remove(t2);
  }
  fitToScreen() {
    this.lcanvas?.fitToView && this.lcanvas.fitToView();
  }
  forceRedraw() {
    this.lgraph?.setDirtyCanvas && this.lgraph.setDirtyCanvas(true, true);
  }
  drawGrid() {
    if (!this.lcanvas?.ctx || !this.canvasEl) return;
    let e7 = this.lcanvas.ctx, t2 = this.canvasEl.width, n2 = this.canvasEl.height, r2 = this.lcanvas?.ds?.scale || 1, i2 = this.lcanvas?.ds?.offset || [0, 0], a2 = 24 * r2, o2 = 120 * r2;
    e7.save(), e7.setTransform(1, 0, 0, 1, 0, 0), e7.fillStyle = "#F8F9FA", e7.fillRect(0, 0, t2, n2);
    let s2 = (i2[0] * r2 % a2 + a2) % a2, c2 = (i2[1] * r2 % a2 + a2) % a2, l2 = (i2[0] * r2 % o2 + o2) % o2, u2 = (i2[1] * r2 % o2 + o2) % o2;
    e7.strokeStyle = "#F3F4F6", e7.lineWidth = 1;
    for (let r3 = s2; r3 < t2; r3 += a2) e7.beginPath(), e7.moveTo(r3, 0), e7.lineTo(r3, n2), e7.stroke();
    for (let r3 = c2; r3 < n2; r3 += a2) e7.beginPath(), e7.moveTo(0, r3), e7.lineTo(t2, r3), e7.stroke();
    e7.strokeStyle = "#E5E7EB";
    for (let r3 = l2; r3 < t2; r3 += o2) e7.beginPath(), e7.moveTo(r3, 0), e7.lineTo(r3, n2), e7.stroke();
    for (let r3 = u2; r3 < n2; r3 += o2) e7.beginPath(), e7.moveTo(0, r3), e7.lineTo(t2, r3), e7.stroke();
    e7.restore();
  }
  destroy() {
    this.resizeObserver.disconnect(), this.lgraph?.stop && this.lgraph.stop(), this.canvasEl.parentNode && this.canvasEl.parentNode.removeChild(this.canvasEl);
  }
};
var b = class {
  engine;
  canvasManager;
  lgraph = null;
  lcanvas = null;
  isSyncing = false;
  edgeIdMap = /* @__PURE__ */ new Map();
  constructor(e7, t2) {
    this.engine = e7, this.canvasManager = t2;
  }
  initialize() {
    this.lgraph = this.canvasManager.lgraph, this.lcanvas = this.canvasManager.lcanvas, this.configureEdgeStyles(), this.hookValidation();
  }
  setSyncing(e7) {
    this.isSyncing = e7, e7 && this.edgeIdMap.clear();
  }
  registerLinkMap(e7, t2) {
    this.edgeIdMap.set(e7, t2);
  }
  configureEdgeStyles() {
    import_litegraph.LiteGraph.LINK_RENDER_MODE = import_litegraph.LiteGraph.SPLINE_LINK;
  }
  hookValidation() {
    this.lgraph && (this.lgraph.onNodeConnectionChange = (e7, t2, n2, r2, i2) => {
      if (e7 === 1 && r2) {
        if (t2.id === r2.id) {
          this.lgraph.disconnectNodeInput(t2, n2);
          return;
        }
        if (this.isSyncing) return;
        let e8 = t2.workflowNodeId, a2 = r2.workflowNodeId;
        if (e8 && a2) {
          let t3 = this.engine.connectNodes(e8, a2);
          if ("valid" in t3 && !t3.valid) console.warn("Validation failed:", t3.errors), r2.disconnectInput(i2);
          else if (!("valid" in t3)) {
            let e9 = r2?.inputs?.[i2]?.link;
            typeof e9 == "number" && this.edgeIdMap.set(e9, t3.id);
          }
        }
      } else if (e7 === 2 && r2) {
        if (this.isSyncing) return;
        let e8 = new Set(Object.keys(this.lgraph?.links || {}).map((e9) => Number(e9)));
        for (let [t3, n3] of this.edgeIdMap.entries()) if (!e8.has(t3)) {
          this.engine.deleteEdge(n3).valid && this.edgeIdMap.delete(t3);
          break;
        }
      }
    });
  }
};
var te = class {
  engine;
  lgraph;
  lcanvas;
  nodeIdMap = /* @__PURE__ */ new Map();
  reverseNodeIdMap = /* @__PURE__ */ new Map();
  edgeIdMap = /* @__PURE__ */ new Map();
  isSyncing = false;
  edgeManager = null;
  constructor(e7, t2, n2, r2) {
    this.engine = e7, this.lgraph = t2, this.lcanvas = r2 || null, this.edgeManager = n2 || null, this.hookLiteGraphEvents(), this.hookEngineEvents();
  }
  hookLiteGraphEvents() {
    this.lgraph.onNodeAdded = (e7) => {
      if (this.isSyncing) return;
      let t2 = e7.getWorkflowNodeType ? e7.getWorkflowNodeType() : e7.type?.replace("c1x/", "");
      if (!t2) return;
      let n2 = {
        x: e7.pos[0],
        y: e7.pos[1]
      }, r2 = this.engine.addNode(t2, n2);
      e7.initialize && e7.initialize(r2.id, this.engine), this.nodeIdMap.set(e7.id, r2.id), this.reverseNodeIdMap.set(r2.id, e7.id), this.engine.events.emit("node:dblclick", {
        nodeId: r2.id,
        nodeType: t2,
        params: null
      });
    }, this.lgraph.onNodeRemoved = (e7) => {
      if (this.isSyncing) return;
      let t2 = this.nodeIdMap.get(e7.id);
      t2 && (this.engine.deleteNode(t2), this.nodeIdMap.delete(e7.id), this.reverseNodeIdMap.delete(t2));
    };
  }
  hookEngineEvents() {
    this.engine.events.on("node:configured", (e7) => {
      this.onEngineNodeConfigured(e7.nodeId, e7.params);
    }), this.engine.events.on("validation:failed", (e7) => {
      this.onEngineValidationFailed(e7.errors);
    }), this.engine.events.on("graph:changed", (e7) => {
      this.syncFullGraph(e7.graph);
    }), this.engine.events.on("graph:loaded", (e7) => {
      this.syncFullGraph(e7.graph);
    });
  }
  onEngineNodeConfigured(e7, t2) {
    let n2 = this.reverseNodeIdMap.get(e7);
    if (n2 === void 0) return;
    let r2 = this.lgraph.getNodeById(n2);
    r2 && r2.markConfigured && r2.markConfigured(t2);
  }
  onEngineValidationFailed(e7) {
    for (let t2 of e7) if (t2.nodeId) {
      let e8 = this.reverseNodeIdMap.get(t2.nodeId);
      if (e8 !== void 0) {
        let n2 = this.lgraph.getNodeById(e8);
        n2 && n2.markInvalid && n2.markInvalid([t2]);
      }
    }
  }
  syncFullGraph(e7) {
    this.isSyncing = true, this.edgeManager?.setSyncing(true);
    try {
      let t2 = /* @__PURE__ */ new Map();
      for (let e8 of this.lgraph._nodes) {
        let n2 = this.nodeIdMap.get(e8.id);
        n2 && t2.set(n2, [e8.pos[0], e8.pos[1]]);
      }
      this.lgraph.clear(), this.lgraph.start(), this.nodeIdMap.clear(), this.reverseNodeIdMap.clear(), this.edgeIdMap.clear();
      for (let r2 of e7.nodes) {
        let e8 = `c1x/${r2.type}`, i2 = import_litegraph.LiteGraph.createNode(e8);
        if (i2) {
          if (t2.has(r2.id)) {
            let e9 = t2.get(r2.id);
            i2.pos = [e9[0], e9[1]];
          } else i2.pos = [r2.position.x, r2.position.y];
          i2.initialize && i2.initialize(r2.id, this.engine), r2.status === "CONFIGURED" && i2.markConfigured(r2.params), this.lgraph.add(i2), this.nodeIdMap.set(i2.id, r2.id), this.reverseNodeIdMap.set(r2.id, i2.id);
        }
      }
      for (let t3 of e7.edges) {
        let e8 = this.reverseNodeIdMap.get(t3.source), n2 = this.reverseNodeIdMap.get(t3.target);
        if (e8 !== void 0 && n2 !== void 0) {
          let r2 = this.lgraph.getNodeById(e8), i2 = this.lgraph.getNodeById(n2);
          if (r2 && i2) {
            let e9 = r2.connect(0, i2, 0), n3 = typeof e9 == "number" ? e9 : e9?.id ?? i2?.inputs?.[0]?.link;
            typeof n3 == "number" && this.edgeManager?.registerLinkMap(n3, t3.id);
          }
        }
      }
    } catch (e8) {
      console.error("FATAL ERROR in EngineSync.syncFullGraph:", e8);
    } finally {
      this.isSyncing = false, this.edgeManager?.setSyncing(false), this.lgraph.setDirtyCanvas(true, true), this.lcanvas && this.lcanvas.draw(true, true);
    }
  }
};
var x = class {
  element;
  nodeType;
  constructor(e7, t2, n2, r2, i2) {
    this.nodeType = e7, this.element = document.createElement("div"), this.element.className = `wf-palette-item wf-palette-${e7}`, this.element.dataset.nodetype = e7, this.element.style.backgroundColor = r2, this.element.style.padding = "10px", this.element.style.margin = "0", this.element.style.borderRadius = "10px", this.element.style.cursor = "grab", this.element.style.border = "1px solid var(--c1x-border)", this.element.style.display = "flex", this.element.style.alignItems = "flex-start", this.element.style.gap = "10px", this.element.style.userSelect = "none", this.element.style.transition = "transform 0.12s ease, box-shadow 0.12s ease", this.element.style.boxShadow = "var(--c1x-shadow-sm)", this.element.innerHTML = `
      <span class="wf-palette-icon" style="font-size: 16px; width: 24px; text-align: center; line-height: 1.3;">${i2}</span>
      <span style="display:flex; flex-direction:column; gap:2px; min-width:0;">
        <span class="wf-palette-label" style="font-family: Inter, sans-serif; font-size: 13px; font-weight: 700; color: var(--c1x-text);">${t2}</span>
        <span class="wf-palette-subtitle" style="font-family: Inter, sans-serif; font-size: 11px; font-weight: 500; color: var(--c1x-text-secondary);">${n2}</span>
      </span>
      <span class="wf-drag-handle" style="margin-left:auto; font-size:14px; color:#9CA3AF; opacity:0; transition:opacity 0.12s ease;">⠿</span>
    `, this.element.addEventListener("mouseenter", () => {
      this.element.style.transform = "translateY(-2px)", this.element.style.boxShadow = "var(--c1x-shadow-md)";
      let e8 = this.element.querySelector(".wf-drag-handle");
      e8 && (e8.style.opacity = "1");
    }), this.element.addEventListener("mouseleave", () => {
      this.element.style.transform = "translateY(0)", this.element.style.boxShadow = "none";
      let e8 = this.element.querySelector(".wf-drag-handle");
      e8 && (e8.style.opacity = "0");
    }), this.element.addEventListener("pointerdown", (e8) => {
      e8.preventDefault(), this.element.dispatchEvent(new CustomEvent("palette-dragstart", {
        bubbles: true,
        composed: true,
        detail: {
          nodeType: this.nodeType
        }
      }));
    });
  }
  getElement() {
    return this.element;
  }
};
var ne = class {
  element;
  listElement;
  canvasManager;
  activeDragType = null;
  ghostEl = null;
  collapsed = false;
  constructor(e7) {
    this.canvasManager = e7, this.element = document.createElement("div"), this.element.className = "wf-sidebar workflow-sidebar", this.element.style.width = "280px", this.element.style.height = "100%", this.element.style.display = "flex", this.element.style.flexDirection = "column", this.element.style.padding = "0", this.element.style.overflowY = "hidden", this.element.style.flexShrink = "0";
    let t2 = document.createElement("div");
    t2.className = "wf-sidebar-header";
    let n2 = document.createElement("div");
    n2.className = "wf-sidebar-title-wrap";
    let r2 = document.createElement("div");
    r2.textContent = "NODES", r2.className = "wf-sidebar-title", n2.appendChild(r2);
    let i2 = document.createElement("div");
    i2.textContent = "Drag components onto the canvas", i2.className = "wf-sidebar-subtitle", n2.appendChild(i2), t2.appendChild(n2);
    let a2 = document.createElement("button");
    a2.type = "button", a2.className = "wf-sidebar-toggle", a2.setAttribute("aria-label", "Toggle sidebar"), a2.textContent = "<", a2.addEventListener("click", () => {
      this.collapsed = !this.collapsed, this.element.classList.toggle("is-collapsed", this.collapsed), this.element.style.width = this.collapsed ? "64px" : "280px", a2.textContent = this.collapsed ? ">" : "<";
    }), t2.appendChild(a2), this.element.appendChild(t2), this.listElement = document.createElement("div"), this.listElement.className = "wf-sidebar-list", this.element.appendChild(this.listElement), this.createItems(), this.setupPointerDragHandlers();
  }
  createItems() {
    for (let e7 of [{
      type: "audience",
      label: "Audience",
      subtitle: "Select Users",
      color: "#FFF7ED",
      icon: "👥"
    }, {
      type: "wait",
      label: "Wait",
      subtitle: "Delay Action",
      color: "#EEF2FF",
      icon: "⏱️"
    }, {
      type: "filter",
      label: "Filter",
      subtitle: "Apply Rules",
      color: "#FFFBEB",
      icon: "⚡"
    }, {
      type: "action",
      label: "Action",
      subtitle: "Send Message",
      color: "#ECFDF5",
      icon: "✉️"
    }, {
      type: "split",
      label: "Split",
      subtitle: "Split Flow",
      color: "#F5F3FF",
      icon: "🔀"
    }, {
      type: "end",
      label: "End",
      subtitle: "Finish workflow path",
      color: "#F9FAFB",
      icon: "🛑"
    }]) {
      let t2 = new x(e7.type, e7.label, e7.subtitle, e7.color, e7.icon);
      this.listElement.appendChild(t2.getElement());
    }
  }
  setupPointerDragHandlers() {
    this.element.addEventListener("palette-dragstart", (e7) => {
      this.activeDragType = e7.detail.nodeType, this.createGhost(), document.body.style.cursor = "grabbing";
    }), document.addEventListener("pointermove", (e7) => {
      !this.activeDragType || !this.ghostEl || (this.ghostEl.style.left = e7.clientX + 10 + "px", this.ghostEl.style.top = e7.clientY - 20 + "px");
    }), document.addEventListener("pointerup", (e7) => {
      if (!this.activeDragType) return;
      let t2 = this.activeDragType;
      this.activeDragType = null, this.removeGhost(), document.body.style.cursor = "";
      let n2 = this.canvasManager.canvasEl.getBoundingClientRect();
      e7.clientX >= n2.left && e7.clientX <= n2.right && e7.clientY >= n2.top && e7.clientY <= n2.bottom && this.canvasManager.addNodeToCanvas(t2, e7.clientX, e7.clientY);
    });
  }
  createGhost() {
    this.removeGhost(), this.ghostEl = document.createElement("div"), this.ghostEl.style.cssText = "\n      position: fixed;\n      z-index: 99999;\n      pointer-events: none;\n      background: #6366F1;\n      color: white;\n      padding: 6px 14px;\n      border-radius: 20px;\n      font-size: 13px;\n      font-family: Inter, sans-serif;\n      font-weight: 500;\n      box-shadow: 0 4px 12px rgba(0,0,0,0.2);\n      opacity: 0.85;\n    ", this.ghostEl.textContent = `+ ${this.activeDragType}`, document.body.appendChild(this.ghostEl);
  }
  removeGhost() {
    this.ghostEl && this.ghostEl.parentNode && (this.ghostEl.parentNode.removeChild(this.ghostEl), this.ghostEl = null);
  }
  getElement() {
    return this.element;
  }
};
var S = class {
  container;
  engine;
  canvasManager;
  edgeManager;
  engineSync;
  sidebar;
  wrapper;
  onNodeDblClick;
  constructor(e7, t2, n2) {
    this.container = e7, this.engine = t2, this.onNodeDblClick = n2, this.wrapper = document.createElement("div"), this.wrapper.className = "c1x-workflow-wrapper", this.wrapper.style.display = "flex", this.wrapper.style.width = "100%", this.wrapper.style.height = "100%", this.wrapper.style.overflow = "hidden";
    let r2 = document.createElement("div");
    r2.className = "c1x-canvas-container", r2.style.flex = "1", r2.style.position = "relative", r2.style.height = "100%", this.wrapper.appendChild(r2), this.container.appendChild(this.wrapper), this.canvasManager = new ee(r2, this.engine), this.edgeManager = new b(this.engine, this.canvasManager), this.edgeManager.initialize(), this.engine.events.on("node:dblclick", (e8) => {
      this.onNodeDblClick?.(e8.nodeId, e8.nodeType, e8.params);
    }), this.engineSync = new te(this.engine, this.canvasManager.lgraph, this.edgeManager, this.canvasManager.lcanvas), this.sidebar = new ne(this.canvasManager), this.canvasManager.onCanvasReady = () => {
      let e8 = this.engine.getGraph();
      e8.nodes.length > 0 && setTimeout(() => {
        this.engineSync.syncFullGraph(e8);
      }, 50);
    }, this.wrapper.prepend(this.sidebar.getElement());
  }
  fitToScreen() {
    this.canvasManager.fitToScreen();
  }
  setReadOnly(e7) {
    this.canvasManager.lgraph && (e7 ? (this.canvasManager.lcanvas.allow_interaction = false, this.canvasManager.lcanvas.allow_drag = false) : (this.canvasManager.lcanvas.allow_interaction = true, this.canvasManager.lcanvas.allow_drag = true));
  }
  destroy() {
    this.canvasManager.destroy(), this.wrapper.parentNode && this.wrapper.parentNode.removeChild(this.wrapper);
  }
};
var re = Object.defineProperty;
var ie = Object.defineProperties;
var ae = Object.getOwnPropertyDescriptor;
var oe = Object.getOwnPropertyDescriptors;
var se = Object.getOwnPropertySymbols;
var ce = Object.prototype.hasOwnProperty;
var le = Object.prototype.propertyIsEnumerable;
var ue = (e7, t2) => (t2 = Symbol[e7]) ? t2 : Symbol.for("Symbol." + e7);
var de = (e7) => {
  throw TypeError(e7);
};
var fe = (e7, t2, n2) => t2 in e7 ? re(e7, t2, {
  enumerable: true,
  configurable: true,
  writable: true,
  value: n2
}) : e7[t2] = n2;
var pe = (e7, t2) => {
  for (var n2 in t2 ||= {}) ce.call(t2, n2) && fe(e7, n2, t2[n2]);
  if (se) for (var n2 of se(t2)) le.call(t2, n2) && fe(e7, n2, t2[n2]);
  return e7;
};
var me = (e7, t2) => ie(e7, oe(t2));
var C = (e7, t2, n2, r2) => {
  for (var i2 = r2 > 1 ? void 0 : r2 ? ae(t2, n2) : t2, a2 = e7.length - 1, o2; a2 >= 0; a2--) (o2 = e7[a2]) && (i2 = (r2 ? o2(t2, n2, i2) : o2(i2)) || i2);
  return r2 && i2 && re(t2, n2, i2), i2;
};
var he = (e7, t2, n2) => t2.has(e7) || de("Cannot " + n2);
var ge = (e7, t2, n2) => (he(e7, t2, "read from private field"), n2 ? n2.call(e7) : t2.get(e7));
var _e = (e7, t2, n2) => t2.has(e7) ? de("Cannot add the same private member more than once") : t2 instanceof WeakSet ? t2.add(e7) : t2.set(e7, n2);
var ve = (e7, t2, n2, r2) => (he(e7, t2, "write to private field"), r2 ? r2.call(e7, n2) : t2.set(e7, n2), n2);
var ye = function(e7, t2) {
  this[0] = e7, this[1] = t2;
};
var be = (e7) => {
  var t2 = e7[ue("asyncIterator")], n2 = false, r2, i2 = {};
  return t2 == null ? (t2 = e7[ue("iterator")](), r2 = (e8) => i2[e8] = (n3) => t2[e8](n3)) : (t2 = t2.call(e7), r2 = (e8) => i2[e8] = (r3) => {
    if (n2) {
      if (n2 = false, e8 === "throw") throw r3;
      return r3;
    }
    return n2 = true, {
      done: false,
      value: new ye(new Promise((n3) => {
        var i3 = t2[e8](r3);
        i3 instanceof Object || de("Object expected"), n3(i3);
      }), 1)
    };
  }), i2[ue("iterator")] = () => i2, r2("next"), "throw" in t2 ? r2("throw") : i2.throw = (e8) => {
    throw e8;
  }, "return" in t2 && r2("return"), i2;
};
function* xe(e7 = document.activeElement) {
  e7 != null && (yield e7, "shadowRoot" in e7 && e7.shadowRoot && e7.shadowRoot.mode !== "closed" && (yield* __yieldStar(be(xe(e7.shadowRoot.activeElement)))));
}
function Se() {
  return [...xe()].pop();
}
var Ce = /* @__PURE__ */ new WeakMap();
function we(e7) {
  let t2 = Ce.get(e7);
  return t2 || (t2 = window.getComputedStyle(e7, null), Ce.set(e7, t2)), t2;
}
function Te(e7) {
  if (typeof e7.checkVisibility == "function") return e7.checkVisibility({
    checkOpacity: false,
    checkVisibilityCSS: true
  });
  let t2 = we(e7);
  return t2.visibility !== "hidden" && t2.display !== "none";
}
function Ee(e7) {
  let {
    overflowY: t2,
    overflowX: n2
  } = we(e7);
  return t2 === "scroll" || n2 === "scroll" ? true : t2 !== "auto" || n2 !== "auto" ? false : e7.scrollHeight > e7.clientHeight && t2 === "auto" || e7.scrollWidth > e7.clientWidth && n2 === "auto";
}
function De(e7) {
  let t2 = e7.tagName.toLowerCase(), n2 = Number(e7.getAttribute("tabindex"));
  if (e7.hasAttribute("tabindex") && (isNaN(n2) || n2 <= -1) || e7.hasAttribute("disabled") || e7.closest("[inert]")) return false;
  if (t2 === "input" && e7.getAttribute("type") === "radio") {
    let t3 = e7.getRootNode(), n3 = `input[type='radio'][name="${e7.getAttribute("name")}"]`, r2 = t3.querySelector(`${n3}:checked`);
    return r2 ? r2 === e7 : t3.querySelector(n3) === e7;
  }
  return Te(e7) ? (t2 === "audio" || t2 === "video") && e7.hasAttribute("controls") || e7.hasAttribute("tabindex") || e7.hasAttribute("contenteditable") && e7.getAttribute("contenteditable") !== "false" || ["button", "input", "select", "textarea", "a", "audio", "video", "summary", "iframe"].includes(t2) ? true : Ee(e7) : false;
}
function Oe(e7, t2) {
  return e7.getRootNode({
    composed: true
  })?.host !== t2;
}
function ke(e7) {
  let t2 = /* @__PURE__ */ new WeakMap(), n2 = [];
  function r2(i2) {
    if (i2 instanceof Element) {
      if (i2.hasAttribute("inert") || i2.closest("[inert]") || t2.has(i2)) return;
      t2.set(i2, true), !n2.includes(i2) && De(i2) && n2.push(i2), i2 instanceof HTMLSlotElement && Oe(i2, e7) && i2.assignedElements({
        flatten: true
      }).forEach((e8) => {
        r2(e8);
      }), i2.shadowRoot !== null && i2.shadowRoot.mode === "open" && r2(i2.shadowRoot);
    }
    for (let e8 of i2.children) r2(e8);
  }
  return r2(e7), n2.sort((e8, t3) => {
    let n3 = Number(e8.getAttribute("tabindex")) || 0;
    return (Number(t3.getAttribute("tabindex")) || 0) - n3;
  });
}
var Ae = [];
var je = class {
  constructor(e7) {
    this.tabDirection = "forward", this.handleFocusIn = () => {
      this.isActive() && this.checkFocus();
    }, this.handleKeyDown = (e8) => {
      var t2;
      if (e8.key !== "Tab" || this.isExternalActivated || !this.isActive()) return;
      let n2 = Se();
      if (this.previousFocus = n2, this.previousFocus && this.possiblyHasTabbableChildren(this.previousFocus)) return;
      e8.shiftKey ? this.tabDirection = "backward" : this.tabDirection = "forward";
      let r2 = ke(this.element), i2 = r2.findIndex((e9) => e9 === n2);
      this.previousFocus = this.currentFocus;
      let a2 = this.tabDirection === "forward" ? 1 : -1;
      for (; ; ) {
        i2 + a2 >= r2.length ? i2 = 0 : i2 + a2 < 0 ? i2 = r2.length - 1 : i2 += a2, this.previousFocus = this.currentFocus;
        let n3 = r2[i2];
        if (this.tabDirection === "backward" && this.previousFocus && this.possiblyHasTabbableChildren(this.previousFocus) || n3 && this.possiblyHasTabbableChildren(n3)) return;
        e8.preventDefault(), this.currentFocus = n3, (t2 = this.currentFocus) == null || t2.focus({
          preventScroll: false
        });
        let o2 = [...xe()];
        if (o2.includes(this.currentFocus) || !o2.includes(this.previousFocus)) break;
      }
      setTimeout(() => this.checkFocus());
    }, this.handleKeyUp = () => {
      this.tabDirection = "forward";
    }, this.element = e7, this.elementsWithTabbableControls = ["iframe"];
  }
  activate() {
    Ae.push(this.element), document.addEventListener("focusin", this.handleFocusIn), document.addEventListener("keydown", this.handleKeyDown), document.addEventListener("keyup", this.handleKeyUp);
  }
  deactivate() {
    Ae = Ae.filter((e7) => e7 !== this.element), this.currentFocus = null, document.removeEventListener("focusin", this.handleFocusIn), document.removeEventListener("keydown", this.handleKeyDown), document.removeEventListener("keyup", this.handleKeyUp);
  }
  isActive() {
    return Ae[Ae.length - 1] === this.element;
  }
  activateExternal() {
    this.isExternalActivated = true;
  }
  deactivateExternal() {
    this.isExternalActivated = false;
  }
  checkFocus() {
    if (this.isActive() && !this.isExternalActivated) {
      let e7 = ke(this.element);
      if (!this.element.matches(":focus-within")) {
        let t2 = e7[0], n2 = e7[e7.length - 1], r2 = this.tabDirection === "forward" ? t2 : n2;
        typeof r2?.focus == "function" && (this.currentFocus = r2, r2.focus({
          preventScroll: false
        }));
      }
    }
  }
  possiblyHasTabbableChildren(e7) {
    return this.elementsWithTabbableControls.includes(e7.tagName.toLowerCase()) || e7.hasAttribute("controls");
  }
};
function Me(e7, t2) {
  return {
    top: Math.round(e7.getBoundingClientRect().top - t2.getBoundingClientRect().top),
    left: Math.round(e7.getBoundingClientRect().left - t2.getBoundingClientRect().left)
  };
}
var Ne = /* @__PURE__ */ new Set();
function Pe() {
  let e7 = document.documentElement.clientWidth;
  return Math.abs(window.innerWidth - e7);
}
function Fe() {
  let e7 = Number(getComputedStyle(document.body).paddingRight.replace(/px/, ""));
  return isNaN(e7) || !e7 ? 0 : e7;
}
function Ie(e7) {
  if (Ne.add(e7), !document.documentElement.classList.contains("sl-scroll-lock")) {
    let e8 = Pe() + Fe(), t2 = getComputedStyle(document.documentElement).scrollbarGutter;
    (!t2 || t2 === "auto") && (t2 = "stable"), e8 < 2 && (t2 = ""), document.documentElement.style.setProperty("--sl-scroll-lock-gutter", t2), document.documentElement.classList.add("sl-scroll-lock"), document.documentElement.style.setProperty("--sl-scroll-lock-size", `${e8}px`);
  }
}
function Le(e7) {
  Ne.delete(e7), Ne.size === 0 && (document.documentElement.classList.remove("sl-scroll-lock"), document.documentElement.style.removeProperty("--sl-scroll-lock-size"));
}
function Re(e7, t2, n2 = "vertical", r2 = "smooth") {
  let i2 = Me(e7, t2), a2 = i2.top + t2.scrollTop, o2 = i2.left + t2.scrollLeft, s2 = t2.scrollLeft, c2 = t2.scrollLeft + t2.offsetWidth, l2 = t2.scrollTop, u2 = t2.scrollTop + t2.offsetHeight;
  (n2 === "horizontal" || n2 === "both") && (o2 < s2 ? t2.scrollTo({
    left: o2,
    behavior: r2
  }) : o2 + e7.clientWidth > c2 && t2.scrollTo({
    left: o2 - t2.offsetWidth + e7.clientWidth,
    behavior: r2
  })), (n2 === "vertical" || n2 === "both") && (a2 < l2 ? t2.scrollTo({
    top: a2,
    behavior: r2
  }) : a2 + e7.clientHeight > u2 && t2.scrollTo({
    top: a2 - t2.offsetHeight + e7.clientHeight,
    behavior: r2
  }));
}
var ze = globalThis;
var Be = ze.ShadowRoot && (ze.ShadyCSS === void 0 || ze.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var Ve = Symbol();
var He = /* @__PURE__ */ new WeakMap();
var Ue = class {
  constructor(e7, t2, n2) {
    if (this._$cssResult$ = true, n2 !== Ve) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e7, this.t = t2;
  }
  get styleSheet() {
    let e7 = this.o, t2 = this.t;
    if (Be && e7 === void 0) {
      let n2 = t2 !== void 0 && t2.length === 1;
      n2 && (e7 = He.get(t2)), e7 === void 0 && ((this.o = e7 = new CSSStyleSheet()).replaceSync(this.cssText), n2 && He.set(t2, e7));
    }
    return e7;
  }
  toString() {
    return this.cssText;
  }
};
var We = (e7) => new Ue(typeof e7 == "string" ? e7 : e7 + "", void 0, Ve);
var w = (e7, ...t2) => new Ue(e7.length === 1 ? e7[0] : t2.reduce((t3, n2, r2) => t3 + ((e8) => {
  if (true === e8._$cssResult$) return e8.cssText;
  if (typeof e8 == "number") return e8;
  throw Error("Value passed to 'css' function must be a 'css' function result: " + e8 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n2) + e7[r2 + 1], e7[0]), e7, Ve);
var Ge = (e7, t2) => {
  if (Be) e7.adoptedStyleSheets = t2.map((e8) => e8 instanceof CSSStyleSheet ? e8 : e8.styleSheet);
  else for (let n2 of t2) {
    let t3 = document.createElement("style"), r2 = ze.litNonce;
    r2 !== void 0 && t3.setAttribute("nonce", r2), t3.textContent = n2.cssText, e7.appendChild(t3);
  }
};
var Ke = Be ? (e7) => e7 : (e7) => e7 instanceof CSSStyleSheet ? ((e8) => {
  let t2 = "";
  for (let n2 of e8.cssRules) t2 += n2.cssText;
  return We(t2);
})(e7) : e7;
var {
  is: qe,
  defineProperty: Je,
  getOwnPropertyDescriptor: Ye,
  getOwnPropertyNames: Xe,
  getOwnPropertySymbols: Ze,
  getPrototypeOf: Qe
} = Object;
var $e = globalThis;
var et = $e.trustedTypes;
var tt = et ? et.emptyScript : "";
var nt = $e.reactiveElementPolyfillSupport;
var rt = (e7, t2) => e7;
var it = {
  toAttribute(e7, t2) {
    switch (t2) {
      case Boolean:
        e7 = e7 ? tt : null;
        break;
      case Object:
      case Array:
        e7 = e7 == null ? e7 : JSON.stringify(e7);
    }
    return e7;
  },
  fromAttribute(e7, t2) {
    let n2 = e7;
    switch (t2) {
      case Boolean:
        n2 = e7 !== null;
        break;
      case Number:
        n2 = e7 === null ? null : Number(e7);
        break;
      case Object:
      case Array:
        try {
          n2 = JSON.parse(e7);
        } catch {
          n2 = null;
        }
    }
    return n2;
  }
};
var at = (e7, t2) => !qe(e7, t2);
var ot = {
  attribute: true,
  type: String,
  converter: it,
  reflect: false,
  useDefault: false,
  hasChanged: at
};
Symbol.metadata ??= Symbol("metadata"), $e.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var st = class extends HTMLElement {
  static addInitializer(e7) {
    this._$Ei(), (this.l ??= []).push(e7);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e7, t2 = ot) {
    if (t2.state && (t2.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(e7) && ((t2 = Object.create(t2)).wrapped = true), this.elementProperties.set(e7, t2), !t2.noAccessor) {
      let n2 = Symbol(), r2 = this.getPropertyDescriptor(e7, n2, t2);
      r2 !== void 0 && Je(this.prototype, e7, r2);
    }
  }
  static getPropertyDescriptor(e7, t2, n2) {
    let {
      get: r2,
      set: i2
    } = Ye(this.prototype, e7) ?? {
      get() {
        return this[t2];
      },
      set(e8) {
        this[t2] = e8;
      }
    };
    return {
      get: r2,
      set(t3) {
        let a2 = r2?.call(this);
        i2?.call(this, t3), this.requestUpdate(e7, a2, n2);
      },
      configurable: true,
      enumerable: true
    };
  }
  static getPropertyOptions(e7) {
    return this.elementProperties.get(e7) ?? ot;
  }
  static _$Ei() {
    if (this.hasOwnProperty(rt("elementProperties"))) return;
    let e7 = Qe(this);
    e7.finalize(), e7.l !== void 0 && (this.l = [...e7.l]), this.elementProperties = new Map(e7.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(rt("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(rt("properties"))) {
      let e8 = this.properties, t2 = [...Xe(e8), ...Ze(e8)];
      for (let n2 of t2) this.createProperty(n2, e8[n2]);
    }
    let e7 = this[Symbol.metadata];
    if (e7 !== null) {
      let t2 = litPropertyMetadata.get(e7);
      if (t2 !== void 0) for (let [e8, n2] of t2) this.elementProperties.set(e8, n2);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (let [e8, t2] of this.elementProperties) {
      let n2 = this._$Eu(e8, t2);
      n2 !== void 0 && this._$Eh.set(n2, e8);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e7) {
    let t2 = [];
    if (Array.isArray(e7)) {
      let n2 = new Set(e7.flat(Infinity).reverse());
      for (let e8 of n2) t2.unshift(Ke(e8));
    } else e7 !== void 0 && t2.push(Ke(e7));
    return t2;
  }
  static _$Eu(e7, t2) {
    let n2 = t2.attribute;
    return false === n2 ? void 0 : typeof n2 == "string" ? n2 : typeof e7 == "string" ? e7.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((e7) => this.enableUpdating = e7), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e7) => e7(this));
  }
  addController(e7) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(e7), this.renderRoot !== void 0 && this.isConnected && e7.hostConnected?.();
  }
  removeController(e7) {
    this._$EO?.delete(e7);
  }
  _$E_() {
    let e7 = /* @__PURE__ */ new Map(), t2 = this.constructor.elementProperties;
    for (let n2 of t2.keys()) this.hasOwnProperty(n2) && (e7.set(n2, this[n2]), delete this[n2]);
    e7.size > 0 && (this._$Ep = e7);
  }
  createRenderRoot() {
    let e7 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ge(e7, this.constructor.elementStyles), e7;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(true), this._$EO?.forEach((e7) => e7.hostConnected?.());
  }
  enableUpdating(e7) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e7) => e7.hostDisconnected?.());
  }
  attributeChangedCallback(e7, t2, n2) {
    this._$AK(e7, n2);
  }
  _$ET(e7, t2) {
    let n2 = this.constructor.elementProperties.get(e7), r2 = this.constructor._$Eu(e7, n2);
    if (r2 !== void 0 && true === n2.reflect) {
      let i2 = (n2.converter?.toAttribute === void 0 ? it : n2.converter).toAttribute(t2, n2.type);
      this._$Em = e7, i2 == null ? this.removeAttribute(r2) : this.setAttribute(r2, i2), this._$Em = null;
    }
  }
  _$AK(e7, t2) {
    let n2 = this.constructor, r2 = n2._$Eh.get(e7);
    if (r2 !== void 0 && this._$Em !== r2) {
      let e8 = n2.getPropertyOptions(r2), i2 = typeof e8.converter == "function" ? {
        fromAttribute: e8.converter
      } : e8.converter?.fromAttribute === void 0 ? it : e8.converter;
      this._$Em = r2;
      let a2 = i2.fromAttribute(t2, e8.type);
      this[r2] = a2 ?? this._$Ej?.get(r2) ?? a2, this._$Em = null;
    }
  }
  requestUpdate(e7, t2, n2, r2 = false, i2) {
    if (e7 !== void 0) {
      let a2 = this.constructor;
      if (false === r2 && (i2 = this[e7]), n2 ??= a2.getPropertyOptions(e7), !((n2.hasChanged ?? at)(i2, t2) || n2.useDefault && n2.reflect && i2 === this._$Ej?.get(e7) && !this.hasAttribute(a2._$Eu(e7, n2)))) return;
      this.C(e7, t2, n2);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(e7, t2, {
    useDefault: n2,
    reflect: r2,
    wrapped: i2
  }, a2) {
    n2 && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e7) && (this._$Ej.set(e7, a2 ?? t2 ?? this[e7]), true !== i2 || a2 !== void 0) || (this._$AL.has(e7) || (this.hasUpdated || n2 || (t2 = void 0), this._$AL.set(e7, t2)), true === r2 && this._$Em !== e7 && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e7));
  }
  _$EP() {
    return __async(this, null, function* () {
      this.isUpdatePending = true;
      try {
        yield this._$ES;
      } catch (e8) {
        Promise.reject(e8);
      }
      let e7 = this.scheduleUpdate();
      return e7 != null && (yield e7), !this.isUpdatePending;
    });
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (let [e9, t3] of this._$Ep) this[e9] = t3;
        this._$Ep = void 0;
      }
      let e8 = this.constructor.elementProperties;
      if (e8.size > 0) for (let [t3, n2] of e8) {
        let {
          wrapped: e9
        } = n2, r2 = this[t3];
        true !== e9 || this._$AL.has(t3) || r2 === void 0 || this.C(t3, void 0, n2, r2);
      }
    }
    let e7 = false, t2 = this._$AL;
    try {
      e7 = this.shouldUpdate(t2), e7 ? (this.willUpdate(t2), this._$EO?.forEach((e8) => e8.hostUpdate?.()), this.update(t2)) : this._$EM();
    } catch (t3) {
      throw e7 = false, this._$EM(), t3;
    }
    e7 && this._$AE(t2);
  }
  willUpdate(e7) {
  }
  _$AE(e7) {
    this._$EO?.forEach((e8) => e8.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(e7)), this.updated(e7);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e7) {
    return true;
  }
  update(e7) {
    this._$Eq &&= this._$Eq.forEach((e8) => this._$ET(e8, this[e8])), this._$EM();
  }
  updated(e7) {
  }
  firstUpdated(e7) {
  }
};
st.elementStyles = [], st.shadowRootOptions = {
  mode: "open"
}, st[rt("elementProperties")] = /* @__PURE__ */ new Map(), st[rt("finalized")] = /* @__PURE__ */ new Map(), nt?.({
  ReactiveElement: st
}), ($e.reactiveElementVersions ??= []).push("2.1.2");
var ct = globalThis;
var lt = (e7) => e7;
var ut = ct.trustedTypes;
var dt = ut ? ut.createPolicy("lit-html", {
  createHTML: (e7) => e7
}) : void 0;
var ft = "$lit$";
var pt = `lit$${Math.random().toFixed(9).slice(2)}$`;
var mt = "?" + pt;
var ht = `<${mt}>`;
var gt = document;
var _t = () => gt.createComment("");
var vt = (e7) => e7 === null || typeof e7 != "object" && typeof e7 != "function";
var yt = Array.isArray;
var bt = (e7) => yt(e7) || typeof e7?.[Symbol.iterator] == "function";
var xt = "[ 	\n\f\r]";
var St = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var Ct = /-->/g;
var wt = />/g;
var Tt = RegExp(`>|${xt}(?:([^\\s"'>=/]+)(${xt}*=${xt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var Et = /'/g;
var Dt = /"/g;
var Ot = /^(?:script|style|textarea|title)$/i;
var T = /* @__PURE__ */ ((e7) => (t2, ...n2) => ({
  _$litType$: e7,
  strings: t2,
  values: n2
}))(1);
var E = Symbol.for("lit-noChange");
var D = Symbol.for("lit-nothing");
var kt = /* @__PURE__ */ new WeakMap();
var At = gt.createTreeWalker(gt, 129);
function jt(e7, t2) {
  if (!yt(e7) || !e7.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return dt === void 0 ? t2 : dt.createHTML(t2);
}
var Mt = (e7, t2) => {
  let n2 = e7.length - 1, r2 = [], i2, a2 = t2 === 2 ? "<svg>" : t2 === 3 ? "<math>" : "", o2 = St;
  for (let t3 = 0; t3 < n2; t3++) {
    let n3 = e7[t3], s2, c2, l2 = -1, u2 = 0;
    for (; u2 < n3.length && (o2.lastIndex = u2, c2 = o2.exec(n3), c2 !== null); ) u2 = o2.lastIndex, o2 === St ? c2[1] === "!--" ? o2 = Ct : c2[1] === void 0 ? c2[2] === void 0 ? c2[3] !== void 0 && (o2 = Tt) : (Ot.test(c2[2]) && (i2 = RegExp("</" + c2[2], "g")), o2 = Tt) : o2 = wt : o2 === Tt ? c2[0] === ">" ? (o2 = i2 ?? St, l2 = -1) : c2[1] === void 0 ? l2 = -2 : (l2 = o2.lastIndex - c2[2].length, s2 = c2[1], o2 = c2[3] === void 0 ? Tt : c2[3] === '"' ? Dt : Et) : o2 === Dt || o2 === Et ? o2 = Tt : o2 === Ct || o2 === wt ? o2 = St : (o2 = Tt, i2 = void 0);
    let d2 = o2 === Tt && e7[t3 + 1].startsWith("/>") ? " " : "";
    a2 += o2 === St ? n3 + ht : l2 >= 0 ? (r2.push(s2), n3.slice(0, l2) + ft + n3.slice(l2) + pt + d2) : n3 + pt + (l2 === -2 ? t3 : d2);
  }
  return [jt(e7, a2 + (e7[n2] || "<?>") + (t2 === 2 ? "</svg>" : t2 === 3 ? "</math>" : "")), r2];
};
var Nt = class e4 {
  constructor({
    strings: t2,
    _$litType$: n2
  }, r2) {
    let i2;
    this.parts = [];
    let a2 = 0, o2 = 0, s2 = t2.length - 1, c2 = this.parts, [l2, u2] = Mt(t2, n2);
    if (this.el = e4.createElement(l2, r2), At.currentNode = this.el.content, n2 === 2 || n2 === 3) {
      let e7 = this.el.content.firstChild;
      e7.replaceWith(...e7.childNodes);
    }
    for (; (i2 = At.nextNode()) !== null && c2.length < s2; ) {
      if (i2.nodeType === 1) {
        if (i2.hasAttributes()) for (let e7 of i2.getAttributeNames()) if (e7.endsWith(ft)) {
          let t3 = u2[o2++], n3 = i2.getAttribute(e7).split(pt), r3 = /([.?@])?(.*)/.exec(t3);
          c2.push({
            type: 1,
            index: a2,
            name: r3[2],
            strings: n3,
            ctor: r3[1] === "." ? Rt : r3[1] === "?" ? zt : r3[1] === "@" ? Bt : Lt
          }), i2.removeAttribute(e7);
        } else e7.startsWith(pt) && (c2.push({
          type: 6,
          index: a2
        }), i2.removeAttribute(e7));
        if (Ot.test(i2.tagName)) {
          let e7 = i2.textContent.split(pt), t3 = e7.length - 1;
          if (t3 > 0) {
            i2.textContent = ut ? ut.emptyScript : "";
            for (let n3 = 0; n3 < t3; n3++) i2.append(e7[n3], _t()), At.nextNode(), c2.push({
              type: 2,
              index: ++a2
            });
            i2.append(e7[t3], _t());
          }
        }
      } else if (i2.nodeType === 8) if (i2.data === mt) c2.push({
        type: 2,
        index: a2
      });
      else {
        let e7 = -1;
        for (; (e7 = i2.data.indexOf(pt, e7 + 1)) !== -1; ) c2.push({
          type: 7,
          index: a2
        }), e7 += pt.length - 1;
      }
      a2++;
    }
  }
  static createElement(e7, t2) {
    let n2 = gt.createElement("template");
    return n2.innerHTML = e7, n2;
  }
};
function Pt(e7, t2, n2 = e7, r2) {
  if (t2 === E) return t2;
  let i2 = r2 === void 0 ? n2._$Cl : n2._$Co?.[r2], a2 = vt(t2) ? void 0 : t2._$litDirective$;
  return i2?.constructor !== a2 && (i2?._$AO?.(false), a2 === void 0 ? i2 = void 0 : (i2 = new a2(e7), i2._$AT(e7, n2, r2)), r2 === void 0 ? n2._$Cl = i2 : (n2._$Co ??= [])[r2] = i2), i2 !== void 0 && (t2 = Pt(e7, i2._$AS(e7, t2.values), i2, r2)), t2;
}
var Ft = class {
  constructor(e7, t2) {
    this._$AV = [], this._$AN = void 0, this._$AD = e7, this._$AM = t2;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e7) {
    let {
      el: {
        content: t2
      },
      parts: n2
    } = this._$AD, r2 = (e7?.creationScope ?? gt).importNode(t2, true);
    At.currentNode = r2;
    let i2 = At.nextNode(), a2 = 0, o2 = 0, s2 = n2[0];
    for (; s2 !== void 0; ) {
      if (a2 === s2.index) {
        let t3;
        s2.type === 2 ? t3 = new It(i2, i2.nextSibling, this, e7) : s2.type === 1 ? t3 = new s2.ctor(i2, s2.name, s2.strings, this, e7) : s2.type === 6 && (t3 = new Vt(i2, this, e7)), this._$AV.push(t3), s2 = n2[++o2];
      }
      a2 !== s2?.index && (i2 = At.nextNode(), a2++);
    }
    return At.currentNode = gt, r2;
  }
  p(e7) {
    let t2 = 0;
    for (let n2 of this._$AV) n2 !== void 0 && (n2.strings === void 0 ? n2._$AI(e7[t2]) : (n2._$AI(e7, n2, t2), t2 += n2.strings.length - 2)), t2++;
  }
};
var It = class e5 {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e7, t2, n2, r2) {
    this.type = 2, this._$AH = D, this._$AN = void 0, this._$AA = e7, this._$AB = t2, this._$AM = n2, this.options = r2, this._$Cv = r2?.isConnected ?? true;
  }
  get parentNode() {
    let e7 = this._$AA.parentNode, t2 = this._$AM;
    return t2 !== void 0 && e7?.nodeType === 11 && (e7 = t2.parentNode), e7;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e7, t2 = this) {
    e7 = Pt(this, e7, t2), vt(e7) ? e7 === D || e7 == null || e7 === "" ? (this._$AH !== D && this._$AR(), this._$AH = D) : e7 !== this._$AH && e7 !== E && this._(e7) : e7._$litType$ === void 0 ? e7.nodeType === void 0 ? bt(e7) ? this.k(e7) : this._(e7) : this.T(e7) : this.$(e7);
  }
  O(e7) {
    return this._$AA.parentNode.insertBefore(e7, this._$AB);
  }
  T(e7) {
    this._$AH !== e7 && (this._$AR(), this._$AH = this.O(e7));
  }
  _(e7) {
    this._$AH !== D && vt(this._$AH) ? this._$AA.nextSibling.data = e7 : this.T(gt.createTextNode(e7)), this._$AH = e7;
  }
  $(e7) {
    let {
      values: t2,
      _$litType$: n2
    } = e7, r2 = typeof n2 == "number" ? this._$AC(e7) : (n2.el === void 0 && (n2.el = Nt.createElement(jt(n2.h, n2.h[0]), this.options)), n2);
    if (this._$AH?._$AD === r2) this._$AH.p(t2);
    else {
      let e8 = new Ft(r2, this), n3 = e8.u(this.options);
      e8.p(t2), this.T(n3), this._$AH = e8;
    }
  }
  _$AC(e7) {
    let t2 = kt.get(e7.strings);
    return t2 === void 0 && kt.set(e7.strings, t2 = new Nt(e7)), t2;
  }
  k(t2) {
    yt(this._$AH) || (this._$AH = [], this._$AR());
    let n2 = this._$AH, r2, i2 = 0;
    for (let a2 of t2) i2 === n2.length ? n2.push(r2 = new e5(this.O(_t()), this.O(_t()), this, this.options)) : r2 = n2[i2], r2._$AI(a2), i2++;
    i2 < n2.length && (this._$AR(r2 && r2._$AB.nextSibling, i2), n2.length = i2);
  }
  _$AR(e7 = this._$AA.nextSibling, t2) {
    for (this._$AP?.(false, true, t2); e7 !== this._$AB; ) {
      let t3 = lt(e7).nextSibling;
      lt(e7).remove(), e7 = t3;
    }
  }
  setConnected(e7) {
    this._$AM === void 0 && (this._$Cv = e7, this._$AP?.(e7));
  }
};
var Lt = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e7, t2, n2, r2, i2) {
    this.type = 1, this._$AH = D, this._$AN = void 0, this.element = e7, this.name = t2, this._$AM = r2, this.options = i2, n2.length > 2 || n2[0] !== "" || n2[1] !== "" ? (this._$AH = Array(n2.length - 1).fill(new String()), this.strings = n2) : this._$AH = D;
  }
  _$AI(e7, t2 = this, n2, r2) {
    let i2 = this.strings, a2 = false;
    if (i2 === void 0) e7 = Pt(this, e7, t2, 0), a2 = !vt(e7) || e7 !== this._$AH && e7 !== E, a2 && (this._$AH = e7);
    else {
      let r3 = e7, o2, s2;
      for (e7 = i2[0], o2 = 0; o2 < i2.length - 1; o2++) s2 = Pt(this, r3[n2 + o2], t2, o2), s2 === E && (s2 = this._$AH[o2]), a2 ||= !vt(s2) || s2 !== this._$AH[o2], s2 === D ? e7 = D : e7 !== D && (e7 += (s2 ?? "") + i2[o2 + 1]), this._$AH[o2] = s2;
    }
    a2 && !r2 && this.j(e7);
  }
  j(e7) {
    e7 === D ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e7 ?? "");
  }
};
var Rt = class extends Lt {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e7) {
    this.element[this.name] = e7 === D ? void 0 : e7;
  }
};
var zt = class extends Lt {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e7) {
    this.element.toggleAttribute(this.name, !!e7 && e7 !== D);
  }
};
var Bt = class extends Lt {
  constructor(e7, t2, n2, r2, i2) {
    super(e7, t2, n2, r2, i2), this.type = 5;
  }
  _$AI(e7, t2 = this) {
    if ((e7 = Pt(this, e7, t2, 0) ?? D) === E) return;
    let n2 = this._$AH, r2 = e7 === D && n2 !== D || e7.capture !== n2.capture || e7.once !== n2.once || e7.passive !== n2.passive, i2 = e7 !== D && (n2 === D || r2);
    r2 && this.element.removeEventListener(this.name, this, n2), i2 && this.element.addEventListener(this.name, this, e7), this._$AH = e7;
  }
  handleEvent(e7) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e7) : this._$AH.handleEvent(e7);
  }
};
var Vt = class {
  constructor(e7, t2, n2) {
    this.element = e7, this.type = 6, this._$AN = void 0, this._$AM = t2, this.options = n2;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e7) {
    Pt(this, e7);
  }
};
var Ht = {
  M: ft,
  P: pt,
  A: mt,
  C: 1,
  L: Mt,
  R: Ft,
  D: bt,
  V: Pt,
  I: It,
  H: Lt,
  N: zt,
  U: Bt,
  B: Rt,
  F: Vt
};
var Ut = ct.litHtmlPolyfillSupport;
Ut?.(Nt, It), (ct.litHtmlVersions ??= []).push("3.3.2");
var Wt = (e7, t2, n2) => {
  let r2 = n2?.renderBefore ?? t2, i2 = r2._$litPart$;
  if (i2 === void 0) {
    let e8 = n2?.renderBefore ?? null;
    r2._$litPart$ = i2 = new It(t2.insertBefore(_t(), e8), e8, void 0, n2 ?? {});
  }
  return i2._$AI(e7), i2;
};
var Gt = globalThis;
var Kt = class extends st {
  constructor() {
    super(...arguments), this.renderOptions = {
      host: this
    }, this._$Do = void 0;
  }
  createRenderRoot() {
    let e7 = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e7.firstChild, e7;
  }
  update(e7) {
    let t2 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e7), this._$Do = Wt(t2, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
Kt._$litElement$ = true, Kt.finalized = true, Gt.litElementHydrateSupport?.({
  LitElement: Kt
});
var qt = Gt.litElementPolyfillSupport;
qt?.({
  LitElement: Kt
}), (Gt.litElementVersions ??= []).push("4.2.2");
var Jt = w`
  :host {
    --width: 31rem;
    --header-spacing: var(--sl-spacing-large);
    --body-spacing: var(--sl-spacing-large);
    --footer-spacing: var(--sl-spacing-large);

    display: contents;
  }

  .dialog {
    display: flex;
    align-items: center;
    justify-content: center;
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: var(--sl-z-index-dialog);
  }

  .dialog__panel {
    display: flex;
    flex-direction: column;
    z-index: 2;
    width: var(--width);
    max-width: calc(100% - var(--sl-spacing-2x-large));
    max-height: calc(100% - var(--sl-spacing-2x-large));
    background-color: var(--sl-panel-background-color);
    border-radius: var(--sl-border-radius-medium);
    box-shadow: var(--sl-shadow-x-large);
  }

  .dialog__panel:focus {
    outline: none;
  }

  /* Ensure there's enough vertical padding for phones that don't update vh when chrome appears (e.g. iPhone) */
  @media screen and (max-width: 420px) {
    .dialog__panel {
      max-height: 80vh;
    }
  }

  .dialog--open .dialog__panel {
    display: flex;
    opacity: 1;
  }

  .dialog__header {
    flex: 0 0 auto;
    display: flex;
  }

  .dialog__title {
    flex: 1 1 auto;
    font: inherit;
    font-size: var(--sl-font-size-large);
    line-height: var(--sl-line-height-dense);
    padding: var(--header-spacing);
    margin: 0;
  }

  .dialog__header-actions {
    flex-shrink: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: end;
    gap: var(--sl-spacing-2x-small);
    padding: 0 var(--header-spacing);
  }

  .dialog__header-actions sl-icon-button,
  .dialog__header-actions ::slotted(sl-icon-button) {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    font-size: var(--sl-font-size-medium);
  }

  .dialog__body {
    flex: 1 1 auto;
    display: block;
    padding: var(--body-spacing);
    overflow: auto;
    -webkit-overflow-scrolling: touch;
  }

  .dialog__footer {
    flex: 0 0 auto;
    text-align: right;
    padding: var(--footer-spacing);
  }

  .dialog__footer ::slotted(sl-button:not(:first-of-type)) {
    margin-inline-start: var(--sl-spacing-x-small);
  }

  .dialog:not(.dialog--has-footer) .dialog__footer {
    display: none;
  }

  .dialog__overlay {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background-color: var(--sl-overlay-background-color);
  }

  @media (forced-colors: active) {
    .dialog__panel {
      border: solid 1px var(--sl-color-neutral-0);
    }
  }
`;
var Yt = (e7) => {
  var t2;
  let {
    activeElement: n2
  } = document;
  n2 && e7.contains(n2) && ((t2 = document.activeElement) == null || t2.blur());
};
var Xt = w`
  :host {
    display: inline-block;
    color: var(--sl-color-neutral-600);
  }

  .icon-button {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    background: none;
    border: none;
    border-radius: var(--sl-border-radius-medium);
    font-size: inherit;
    color: inherit;
    padding: var(--sl-spacing-x-small);
    cursor: pointer;
    transition: var(--sl-transition-x-fast) color;
    -webkit-appearance: none;
  }

  .icon-button:hover:not(.icon-button--disabled),
  .icon-button:focus-visible:not(.icon-button--disabled) {
    color: var(--sl-color-primary-600);
  }

  .icon-button:active:not(.icon-button--disabled) {
    color: var(--sl-color-primary-700);
  }

  .icon-button:focus {
    outline: none;
  }

  .icon-button--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .icon-button:focus-visible {
    outline: var(--sl-focus-ring);
    outline-offset: var(--sl-focus-ring-offset);
  }

  .icon-button__icon {
    pointer-events: none;
  }
`;
var Zt = "";
function Qt(e7) {
  Zt = e7;
}
function $t(e7 = "") {
  if (!Zt) {
    let e8 = [...document.getElementsByTagName("script")], t2 = e8.find((e9) => e9.hasAttribute("data-shoelace"));
    if (t2) Qt(t2.getAttribute("data-shoelace"));
    else {
      let t3 = e8.find((e9) => /shoelace(\.min)?\.js($|\?)/.test(e9.src) || /shoelace-autoloader(\.min)?\.js($|\?)/.test(e9.src)), n2 = "";
      t3 && (n2 = t3.getAttribute("src")), Qt(n2.split("/").slice(0, -1).join("/"));
    }
  }
  return Zt.replace(/\/$/, "") + (e7 ? `/${e7.replace(/^\//, "")}` : "");
}
var en = {
  name: "default",
  resolver: (e7) => $t(`assets/icons/${e7}.svg`)
};
var tn = {
  caret: '\n    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n      <polyline points="6 9 12 15 18 9"></polyline>\n    </svg>\n  ',
  check: '\n    <svg part="checked-icon" class="checkbox__icon" viewBox="0 0 16 16">\n      <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round">\n        <g stroke="currentColor">\n          <g transform="translate(3.428571, 3.428571)">\n            <path d="M0,5.71428571 L3.42857143,9.14285714"></path>\n            <path d="M9.14285714,0 L3.42857143,9.14285714"></path>\n          </g>\n        </g>\n      </g>\n    </svg>\n  ',
  "chevron-down": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-chevron-down" viewBox="0 0 16 16">\n      <path fill-rule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"/>\n    </svg>\n  ',
  "chevron-left": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-chevron-left" viewBox="0 0 16 16">\n      <path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/>\n    </svg>\n  ',
  "chevron-right": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-chevron-right" viewBox="0 0 16 16">\n      <path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"/>\n    </svg>\n  ',
  copy: '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-copy" viewBox="0 0 16 16">\n      <path fill-rule="evenodd" d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V2Zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H6ZM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1H2Z"/>\n    </svg>\n  ',
  eye: '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye" viewBox="0 0 16 16">\n      <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z"/>\n      <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"/>\n    </svg>\n  ',
  "eye-slash": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-slash" viewBox="0 0 16 16">\n      <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7.028 7.028 0 0 0-2.79.588l.77.771A5.944 5.944 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.134 13.134 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755-.165.165-.337.328-.517.486l.708.709z"/>\n      <path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829l.822.822zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829z"/>\n      <path d="M3.35 5.47c-.18.16-.353.322-.518.487A13.134 13.134 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7.029 7.029 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12-.708.708z"/>\n    </svg>\n  ',
  eyedropper: '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eyedropper" viewBox="0 0 16 16">\n      <path d="M13.354.646a1.207 1.207 0 0 0-1.708 0L8.5 3.793l-.646-.647a.5.5 0 1 0-.708.708L8.293 5l-7.147 7.146A.5.5 0 0 0 1 12.5v1.793l-.854.853a.5.5 0 1 0 .708.707L1.707 15H3.5a.5.5 0 0 0 .354-.146L11 7.707l1.146 1.147a.5.5 0 0 0 .708-.708l-.647-.646 3.147-3.146a1.207 1.207 0 0 0 0-1.708l-2-2zM2 12.707l7-7L10.293 7l-7 7H2v-1.293z"></path>\n    </svg>\n  ',
  "grip-vertical": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-grip-vertical" viewBox="0 0 16 16">\n      <path d="M7 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"></path>\n    </svg>\n  ',
  indeterminate: '\n    <svg part="indeterminate-icon" class="checkbox__icon" viewBox="0 0 16 16">\n      <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round">\n        <g stroke="currentColor" stroke-width="2">\n          <g transform="translate(2.285714, 6.857143)">\n            <path d="M10.2857143,1.14285714 L1.14285714,1.14285714"></path>\n          </g>\n        </g>\n      </g>\n    </svg>\n  ',
  "person-fill": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-person-fill" viewBox="0 0 16 16">\n      <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H3zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>\n    </svg>\n  ',
  "play-fill": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-play-fill" viewBox="0 0 16 16">\n      <path d="m11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393z"></path>\n    </svg>\n  ',
  "pause-fill": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pause-fill" viewBox="0 0 16 16">\n      <path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5zm5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5z"></path>\n    </svg>\n  ',
  radio: '\n    <svg part="checked-icon" class="radio__icon" viewBox="0 0 16 16">\n      <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">\n        <g fill="currentColor">\n          <circle cx="8" cy="8" r="3.42857143"></circle>\n        </g>\n      </g>\n    </svg>\n  ',
  "star-fill": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-star-fill" viewBox="0 0 16 16">\n      <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>\n    </svg>\n  ',
  "x-lg": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x-lg" viewBox="0 0 16 16">\n      <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/>\n    </svg>\n  ',
  "x-circle-fill": '\n    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x-circle-fill" viewBox="0 0 16 16">\n      <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM5.354 4.646a.5.5 0 1 0-.708.708L7.293 8l-2.647 2.646a.5.5 0 0 0 .708.708L8 8.707l2.646 2.647a.5.5 0 0 0 .708-.708L8.707 8l2.647-2.646a.5.5 0 0 0-.708-.708L8 7.293 5.354 4.646z"></path>\n    </svg>\n  '
};
var nn = [en, {
  name: "system",
  resolver: (e7) => e7 in tn ? `data:image/svg+xml,${encodeURIComponent(tn[e7])}` : ""
}];
var rn = [];
function an(e7) {
  rn.push(e7);
}
function on(e7) {
  rn = rn.filter((t2) => t2 !== e7);
}
function sn(e7) {
  return nn.find((t2) => t2.name === e7);
}
var cn = w`
  :host {
    display: inline-block;
    width: 1em;
    height: 1em;
    box-sizing: content-box !important;
  }

  svg {
    display: block;
    height: 100%;
    width: 100%;
  }
`;
function O(e7, t2) {
  let n2 = pe({
    waitUntilFirstUpdate: false
  }, t2);
  return (t3, r2) => {
    let {
      update: i2
    } = t3, a2 = Array.isArray(e7) ? e7 : [e7];
    t3.update = function(e8) {
      a2.forEach((t4) => {
        let i3 = t4;
        if (e8.has(i3)) {
          let t5 = e8.get(i3), a3 = this[i3];
          t5 !== a3 && (!n2.waitUntilFirstUpdate || this.hasUpdated) && this[r2](t5, a3);
        }
      }), i2.call(this, e8);
    };
  };
}
var k = w`
  :host {
    box-sizing: border-box;
  }

  :host *,
  :host *::before,
  :host *::after {
    box-sizing: inherit;
  }

  [hidden] {
    display: none !important;
  }
`;
var ln = {
  attribute: true,
  type: String,
  converter: it,
  reflect: false,
  hasChanged: at
};
var un = (e7 = ln, t2, n2) => {
  let {
    kind: r2,
    metadata: i2
  } = n2, a2 = globalThis.litPropertyMetadata.get(i2);
  if (a2 === void 0 && globalThis.litPropertyMetadata.set(i2, a2 = /* @__PURE__ */ new Map()), r2 === "setter" && ((e7 = Object.create(e7)).wrapped = true), a2.set(n2.name, e7), r2 === "accessor") {
    let {
      name: r3
    } = n2;
    return {
      set(n3) {
        let i3 = t2.get.call(this);
        t2.set.call(this, n3), this.requestUpdate(r3, i3, e7, true, n3);
      },
      init(t3) {
        return t3 !== void 0 && this.C(r3, void 0, e7, t3), t3;
      }
    };
  }
  if (r2 === "setter") {
    let {
      name: r3
    } = n2;
    return function(n3) {
      let i3 = this[r3];
      t2.call(this, n3), this.requestUpdate(r3, i3, e7, true, n3);
    };
  }
  throw Error("Unsupported decorator location: " + r2);
};
function A(e7) {
  return (t2, n2) => typeof n2 == "object" ? un(e7, t2, n2) : ((e8, t3, n3) => {
    let r2 = t3.hasOwnProperty(n3);
    return t3.constructor.createProperty(n3, e8), r2 ? Object.getOwnPropertyDescriptor(t3, n3) : void 0;
  })(e7, t2, n2);
}
function j(e7) {
  return A(__spreadProps(__spreadValues({}, e7), {
    state: true,
    attribute: false
  }));
}
var dn = (e7, t2, n2) => (n2.configurable = true, n2.enumerable = true, Reflect.decorate && typeof t2 != "object" && Object.defineProperty(e7, t2, n2), n2);
function M(e7, t2) {
  return (n2, r2, i2) => {
    let a2 = (t3) => t3.renderRoot?.querySelector(e7) ?? null;
    if (t2) {
      let {
        get: e8,
        set: t3
      } = typeof r2 == "object" ? n2 : i2 ?? (() => {
        let e9 = Symbol();
        return {
          get() {
            return this[e9];
          },
          set(t4) {
            this[e9] = t4;
          }
        };
      })();
      return dn(n2, r2, {
        get() {
          let n3 = e8.call(this);
          return n3 === void 0 && (n3 = a2(this), (n3 !== null || this.hasUpdated) && t3.call(this, n3)), n3;
        }
      });
    }
    return dn(n2, r2, {
      get() {
        return a2(this);
      }
    });
  };
}
var fn;
var N = class extends Kt {
  constructor() {
    super(), _e(this, fn, false), this.initialReflectedProperties = /* @__PURE__ */ new Map(), Object.entries(this.constructor.dependencies).forEach(([e7, t2]) => {
      this.constructor.define(e7, t2);
    });
  }
  emit(e7, t2) {
    let n2 = new CustomEvent(e7, pe({
      bubbles: true,
      cancelable: false,
      composed: true,
      detail: {}
    }, t2));
    return this.dispatchEvent(n2), n2;
  }
  static define(e7, t2 = this, n2 = {}) {
    let r2 = customElements.get(e7);
    if (!r2) {
      try {
        customElements.define(e7, t2, n2);
      } catch {
        customElements.define(e7, class extends t2 {
        }, n2);
      }
      return;
    }
    let i2 = " (unknown version)", a2 = i2;
    "version" in t2 && t2.version && (i2 = " v" + t2.version), "version" in r2 && r2.version && (a2 = " v" + r2.version), !(i2 && a2 && i2 === a2) && console.warn(`Attempted to register <${e7}>${i2}, but <${e7}>${a2} has already been registered.`);
  }
  attributeChangedCallback(e7, t2, n2) {
    ge(this, fn) || (this.constructor.elementProperties.forEach((e8, t3) => {
      e8.reflect && this[t3] != null && this.initialReflectedProperties.set(t3, this[t3]);
    }), ve(this, fn, true)), super.attributeChangedCallback(e7, t2, n2);
  }
  willUpdate(e7) {
    super.willUpdate(e7), this.initialReflectedProperties.forEach((t2, n2) => {
      e7.has(n2) && this[n2] == null && (this[n2] = t2);
    });
  }
};
fn = /* @__PURE__ */ new WeakMap(), N.version = "2.20.1", N.dependencies = {}, C([A()], N.prototype, "dir", 2), C([A()], N.prototype, "lang", 2);
var {
  I: pn
} = Ht;
var mn = (e7, t2) => t2 === void 0 ? e7?._$litType$ !== void 0 : e7?._$litType$ === t2;
var hn = (e7) => e7.strings === void 0;
var gn = {};
var _n = (e7, t2 = gn) => e7._$AH = t2;
var vn = Symbol();
var yn = Symbol();
var bn;
var xn = /* @__PURE__ */ new Map();
var P = class extends N {
  constructor() {
    super(...arguments), this.initialRender = false, this.svg = null, this.label = "", this.library = "default";
  }
  resolveIcon(e7, t2) {
    return __async(this, null, function* () {
      let n2;
      if (t2?.spriteSheet) return this.svg = T`<svg part="svg">
        <use part="use" href="${e7}"></use>
      </svg>`, this.svg;
      try {
        if (n2 = yield fetch(e7, {
          mode: "cors"
        }), !n2.ok) return n2.status === 410 ? vn : yn;
      } catch {
        return yn;
      }
      try {
        let e8 = document.createElement("div");
        e8.innerHTML = yield n2.text();
        let t3 = e8.firstElementChild;
        if (t3?.tagName?.toLowerCase() !== "svg") return vn;
        bn ||= new DOMParser();
        let r2 = bn.parseFromString(t3.outerHTML, "text/html").body.querySelector("svg");
        return r2 ? (r2.part.add("svg"), document.adoptNode(r2)) : vn;
      } catch {
        return vn;
      }
    });
  }
  connectedCallback() {
    super.connectedCallback(), an(this);
  }
  firstUpdated() {
    this.initialRender = true, this.setIcon();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), on(this);
  }
  getIconSource() {
    let e7 = sn(this.library);
    return this.name && e7 ? {
      url: e7.resolver(this.name),
      fromLibrary: true
    } : {
      url: this.src,
      fromLibrary: false
    };
  }
  handleLabelChange() {
    typeof this.label == "string" && this.label.length > 0 ? (this.setAttribute("role", "img"), this.setAttribute("aria-label", this.label), this.removeAttribute("aria-hidden")) : (this.removeAttribute("role"), this.removeAttribute("aria-label"), this.setAttribute("aria-hidden", "true"));
  }
  setIcon() {
    return __async(this, null, function* () {
      var e7;
      let {
        url: t2,
        fromLibrary: n2
      } = this.getIconSource(), r2 = n2 ? sn(this.library) : void 0;
      if (!t2) {
        this.svg = null;
        return;
      }
      let i2 = xn.get(t2);
      if (i2 || (i2 = this.resolveIcon(t2, r2), xn.set(t2, i2)), !this.initialRender) return;
      let a2 = yield i2;
      if (a2 === yn && xn.delete(t2), t2 === this.getIconSource().url) {
        if (mn(a2)) {
          if (this.svg = a2, r2) {
            yield this.updateComplete;
            let e8 = this.shadowRoot.querySelector("[part='svg']");
            typeof r2.mutator == "function" && e8 && r2.mutator(e8);
          }
          return;
        }
        switch (a2) {
          case yn:
          case vn:
            this.svg = null, this.emit("sl-error");
            break;
          default:
            this.svg = a2.cloneNode(true), (e7 = r2?.mutator) == null || e7.call(r2, this.svg), this.emit("sl-load");
        }
      }
    });
  }
  render() {
    return this.svg;
  }
};
P.styles = [k, cn], C([j()], P.prototype, "svg", 2), C([A({
  reflect: true
})], P.prototype, "name", 2), C([A()], P.prototype, "src", 2), C([A()], P.prototype, "label", 2), C([A({
  reflect: true
})], P.prototype, "library", 2), C([O("label")], P.prototype, "handleLabelChange", 1), C([O(["name", "src", "library"])], P.prototype, "setIcon", 1);
var Sn = {
  ATTRIBUTE: 1,
  CHILD: 2,
  PROPERTY: 3,
  BOOLEAN_ATTRIBUTE: 4,
  EVENT: 5,
  ELEMENT: 6
};
var Cn = (e7) => (...t2) => ({
  _$litDirective$: e7,
  values: t2
});
var wn = class {
  constructor(e7) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e7, t2, n2) {
    this._$Ct = e7, this._$AM = t2, this._$Ci = n2;
  }
  _$AS(e7, t2) {
    return this.update(e7, t2);
  }
  update(e7, t2) {
    return this.render(...t2);
  }
};
var F = Cn(class extends wn {
  constructor(e7) {
    if (super(e7), e7.type !== Sn.ATTRIBUTE || e7.name !== "class" || e7.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
  }
  render(e7) {
    return " " + Object.keys(e7).filter((t2) => e7[t2]).join(" ") + " ";
  }
  update(e7, [t2]) {
    if (this.st === void 0) {
      this.st = /* @__PURE__ */ new Set(), e7.strings !== void 0 && (this.nt = new Set(e7.strings.join(" ").split(/\s/).filter((e8) => e8 !== "")));
      for (let e8 in t2) t2[e8] && !this.nt?.has(e8) && this.st.add(e8);
      return this.render(t2);
    }
    let n2 = e7.element.classList;
    for (let e8 of this.st) e8 in t2 || (n2.remove(e8), this.st.delete(e8));
    for (let e8 in t2) {
      let r2 = !!t2[e8];
      r2 === this.st.has(e8) || this.nt?.has(e8) || (r2 ? (n2.add(e8), this.st.add(e8)) : (n2.remove(e8), this.st.delete(e8)));
    }
    return E;
  }
});
var Tn = Symbol.for("");
var En = (e7) => {
  if (e7?.r === Tn) return e7?._$litStatic$;
};
var Dn = (e7, ...t2) => ({
  _$litStatic$: t2.reduce((t3, n2, r2) => t3 + ((e8) => {
    if (e8._$litStatic$ !== void 0) return e8._$litStatic$;
    throw Error(`Value passed to 'literal' function must be a 'literal' result: ${e8}. Use 'unsafeStatic' to pass non-literal values, but
            take care to ensure page security.`);
  })(n2) + e7[r2 + 1], e7[0]),
  r: Tn
});
var On = /* @__PURE__ */ new Map();
var kn = /* @__PURE__ */ ((e7) => (t2, ...n2) => {
  let r2 = n2.length, i2, a2, o2 = [], s2 = [], c2, l2 = 0, u2 = false;
  for (; l2 < r2; ) {
    for (c2 = t2[l2]; l2 < r2 && (a2 = n2[l2], i2 = En(a2)) !== void 0; ) c2 += i2 + t2[++l2], u2 = true;
    l2 !== r2 && s2.push(a2), o2.push(c2), l2++;
  }
  if (l2 === r2 && o2.push(t2[r2]), u2) {
    let e8 = o2.join("$$lit$$");
    (t2 = On.get(e8)) === void 0 && (o2.raw = o2, On.set(e8, t2 = o2)), n2 = s2;
  }
  return e7(t2, ...n2);
})(T);
var I = (e7) => e7 ?? D;
var L = class extends N {
  constructor() {
    super(...arguments), this.hasFocus = false, this.label = "", this.disabled = false;
  }
  handleBlur() {
    this.hasFocus = false, this.emit("sl-blur");
  }
  handleFocus() {
    this.hasFocus = true, this.emit("sl-focus");
  }
  handleClick(e7) {
    this.disabled && (e7.preventDefault(), e7.stopPropagation());
  }
  click() {
    this.button.click();
  }
  focus(e7) {
    this.button.focus(e7);
  }
  blur() {
    this.button.blur();
  }
  render() {
    let e7 = !!this.href, t2 = e7 ? Dn`a` : Dn`button`;
    return kn`
      <${t2}
        part="base"
        class=${F({
      "icon-button": true,
      "icon-button--disabled": !e7 && this.disabled,
      "icon-button--focused": this.hasFocus
    })}
        ?disabled=${I(e7 ? void 0 : this.disabled)}
        type=${I(e7 ? void 0 : "button")}
        href=${I(e7 ? this.href : void 0)}
        target=${I(e7 ? this.target : void 0)}
        download=${I(e7 ? this.download : void 0)}
        rel=${I(e7 && this.target ? "noreferrer noopener" : void 0)}
        role=${I(e7 ? void 0 : "button")}
        aria-disabled=${this.disabled ? "true" : "false"}
        aria-label="${this.label}"
        tabindex=${this.disabled ? "-1" : "0"}
        @blur=${this.handleBlur}
        @focus=${this.handleFocus}
        @click=${this.handleClick}
      >
        <sl-icon
          class="icon-button__icon"
          name=${I(this.name)}
          library=${I(this.library)}
          src=${I(this.src)}
          aria-hidden="true"
        ></sl-icon>
      </${t2}>
    `;
  }
};
L.styles = [k, Xt], L.dependencies = {
  "sl-icon": P
}, C([M(".icon-button")], L.prototype, "button", 2), C([j()], L.prototype, "hasFocus", 2), C([A()], L.prototype, "name", 2), C([A()], L.prototype, "library", 2), C([A()], L.prototype, "src", 2), C([A()], L.prototype, "href", 2), C([A()], L.prototype, "target", 2), C([A()], L.prototype, "download", 2), C([A()], L.prototype, "label", 2), C([A({
  type: Boolean,
  reflect: true
})], L.prototype, "disabled", 2);
var An = /* @__PURE__ */ new Map();
var jn = /* @__PURE__ */ new WeakMap();
function Mn(e7) {
  return e7 ?? {
    keyframes: [],
    options: {
      duration: 0
    }
  };
}
function Nn(e7, t2) {
  return t2.toLowerCase() === "rtl" ? {
    keyframes: e7.rtlKeyframes || e7.keyframes,
    options: e7.options
  } : e7;
}
function Pn(e7, t2) {
  An.set(e7, Mn(t2));
}
function Fn(e7, t2, n2) {
  let r2 = jn.get(e7);
  if (r2?.[t2]) return Nn(r2[t2], n2.dir);
  let i2 = An.get(t2);
  return i2 ? Nn(i2, n2.dir) : {
    keyframes: [],
    options: {
      duration: 0
    }
  };
}
function In(e7, t2) {
  return new Promise((n2) => {
    function r2(i2) {
      i2.target === e7 && (e7.removeEventListener(t2, r2), n2());
    }
    e7.addEventListener(t2, r2);
  });
}
function Ln(e7, t2, n2) {
  return new Promise((r2) => {
    if (n2?.duration === Infinity) throw Error("Promise-based animations must be finite.");
    let i2 = e7.animate(t2, me(pe({}, n2), {
      duration: Rn() ? 0 : n2.duration
    }));
    i2.addEventListener("cancel", r2, {
      once: true
    }), i2.addEventListener("finish", r2, {
      once: true
    });
  });
}
function Rn() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function zn(e7) {
  return Promise.all(e7.getAnimations().map((e8) => new Promise((t2) => {
    e8.cancel(), requestAnimationFrame(t2);
  })));
}
var Bn = class {
  constructor(e7, ...t2) {
    this.slotNames = [], this.handleSlotChange = (e8) => {
      let t3 = e8.target;
      (this.slotNames.includes("[default]") && !t3.name || t3.name && this.slotNames.includes(t3.name)) && this.host.requestUpdate();
    }, (this.host = e7).addController(this), this.slotNames = t2;
  }
  hasDefaultSlot() {
    return [...this.host.childNodes].some((e7) => {
      if (e7.nodeType === e7.TEXT_NODE && e7.textContent.trim() !== "") return true;
      if (e7.nodeType === e7.ELEMENT_NODE) {
        let t2 = e7;
        if (t2.tagName.toLowerCase() === "sl-visually-hidden") return false;
        if (!t2.hasAttribute("slot")) return true;
      }
      return false;
    });
  }
  hasNamedSlot(e7) {
    return this.host.querySelector(`:scope > [slot="${e7}"]`) !== null;
  }
  test(e7) {
    return e7 === "[default]" ? this.hasDefaultSlot() : this.hasNamedSlot(e7);
  }
  hostConnected() {
    this.host.shadowRoot.addEventListener("slotchange", this.handleSlotChange);
  }
  hostDisconnected() {
    this.host.shadowRoot.removeEventListener("slotchange", this.handleSlotChange);
  }
};
var Vn = /* @__PURE__ */ new Set();
var Hn = /* @__PURE__ */ new Map();
var Un;
var Wn = "ltr";
var Gn = "en";
var Kn = typeof MutationObserver < "u" && typeof document < "u" && document.documentElement !== void 0;
if (Kn) {
  let e7 = new MutationObserver(Jn);
  Wn = document.documentElement.dir || "ltr", Gn = document.documentElement.lang || navigator.language, e7.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["dir", "lang"]
  });
}
function qn(...e7) {
  e7.map((e8) => {
    let t2 = e8.$code.toLowerCase();
    Hn.has(t2) ? Hn.set(t2, Object.assign(Object.assign({}, Hn.get(t2)), e8)) : Hn.set(t2, e8), Un ||= e8;
  }), Jn();
}
function Jn() {
  Kn && (Wn = document.documentElement.dir || "ltr", Gn = document.documentElement.lang || navigator.language), [...Vn.keys()].map((e7) => {
    typeof e7.requestUpdate == "function" && e7.requestUpdate();
  });
}
var Yn = class {
  constructor(e7) {
    this.host = e7, this.host.addController(this);
  }
  hostConnected() {
    Vn.add(this.host);
  }
  hostDisconnected() {
    Vn.delete(this.host);
  }
  dir() {
    return `${this.host.dir || Wn}`.toLowerCase();
  }
  lang() {
    return `${this.host.lang || Gn}`.toLowerCase();
  }
  getTranslationData(e7) {
    let t2 = new Intl.Locale(e7.replace(/_/g, "-")), n2 = t2?.language.toLowerCase(), r2 = t2?.region?.toLowerCase() ?? "";
    return {
      locale: t2,
      language: n2,
      region: r2,
      primary: Hn.get(`${n2}-${r2}`),
      secondary: Hn.get(n2)
    };
  }
  exists(e7, t2) {
    let {
      primary: n2,
      secondary: r2
    } = this.getTranslationData(t2.lang ?? this.lang());
    return t2 = Object.assign({
      includeFallback: false
    }, t2), !!(n2 && n2[e7] || r2 && r2[e7] || t2.includeFallback && Un && Un[e7]);
  }
  term(e7, ...t2) {
    let {
      primary: n2,
      secondary: r2
    } = this.getTranslationData(this.lang()), i2;
    if (n2 && n2[e7]) i2 = n2[e7];
    else if (r2 && r2[e7]) i2 = r2[e7];
    else if (Un && Un[e7]) i2 = Un[e7];
    else return console.error(`No translation found for: ${String(e7)}`), String(e7);
    return typeof i2 == "function" ? i2(...t2) : i2;
  }
  date(e7, t2) {
    return e7 = new Date(e7), new Intl.DateTimeFormat(this.lang(), t2).format(e7);
  }
  number(e7, t2) {
    return e7 = Number(e7), isNaN(e7) ? "" : new Intl.NumberFormat(this.lang(), t2).format(e7);
  }
  relativeTime(e7, t2, n2) {
    return new Intl.RelativeTimeFormat(this.lang(), n2).format(e7, t2);
  }
};
var Xn = {
  $code: "en",
  $name: "English",
  $dir: "ltr",
  carousel: "Carousel",
  clearEntry: "Clear entry",
  close: "Close",
  copied: "Copied",
  copy: "Copy",
  currentValue: "Current value",
  error: "Error",
  goToSlide: (e7, t2) => `Go to slide ${e7} of ${t2}`,
  hidePassword: "Hide password",
  loading: "Loading",
  nextSlide: "Next slide",
  numOptionsSelected: (e7) => e7 === 0 ? "No options selected" : e7 === 1 ? "1 option selected" : `${e7} options selected`,
  previousSlide: "Previous slide",
  progress: "Progress",
  remove: "Remove",
  resize: "Resize",
  scrollToEnd: "Scroll to end",
  scrollToStart: "Scroll to start",
  selectAColorFromTheScreen: "Select a color from the screen",
  showPassword: "Show password",
  slideNum: (e7) => `Slide ${e7}`,
  toggleColorFormat: "Toggle color format"
};
qn(Xn);
var Zn = Xn;
var Qn = class extends Yn {
};
qn(Zn);
var R = class extends N {
  constructor() {
    super(...arguments), this.hasSlotController = new Bn(this, "footer"), this.localize = new Qn(this), this.modal = new je(this), this.open = false, this.label = "", this.noHeader = false, this.handleDocumentKeyDown = (e7) => {
      e7.key === "Escape" && this.modal.isActive() && this.open && (e7.stopPropagation(), this.requestClose("keyboard"));
    };
  }
  firstUpdated() {
    this.dialog.hidden = !this.open, this.open && (this.addOpenListeners(), this.modal.activate(), Ie(this));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.modal.deactivate(), Le(this), this.removeOpenListeners();
  }
  requestClose(e7) {
    if (this.emit("sl-request-close", {
      cancelable: true,
      detail: {
        source: e7
      }
    }).defaultPrevented) {
      let e8 = Fn(this, "dialog.denyClose", {
        dir: this.localize.dir()
      });
      Ln(this.panel, e8.keyframes, e8.options);
      return;
    }
    this.hide();
  }
  addOpenListeners() {
    var e7;
    "CloseWatcher" in window ? ((e7 = this.closeWatcher) == null || e7.destroy(), this.closeWatcher = new CloseWatcher(), this.closeWatcher.onclose = () => this.requestClose("keyboard")) : document.addEventListener("keydown", this.handleDocumentKeyDown);
  }
  removeOpenListeners() {
    var e7;
    (e7 = this.closeWatcher) == null || e7.destroy(), document.removeEventListener("keydown", this.handleDocumentKeyDown);
  }
  handleOpenChange() {
    return __async(this, null, function* () {
      if (this.open) {
        this.emit("sl-show"), this.addOpenListeners(), this.originalTrigger = document.activeElement, this.modal.activate(), Ie(this);
        let e7 = this.querySelector("[autofocus]");
        e7 && e7.removeAttribute("autofocus"), yield Promise.all([zn(this.dialog), zn(this.overlay)]), this.dialog.hidden = false, requestAnimationFrame(() => {
          this.emit("sl-initial-focus", {
            cancelable: true
          }).defaultPrevented || (e7 ? e7.focus({
            preventScroll: true
          }) : this.panel.focus({
            preventScroll: true
          })), e7 && e7.setAttribute("autofocus", "");
        });
        let t2 = Fn(this, "dialog.show", {
          dir: this.localize.dir()
        }), n2 = Fn(this, "dialog.overlay.show", {
          dir: this.localize.dir()
        });
        yield Promise.all([Ln(this.panel, t2.keyframes, t2.options), Ln(this.overlay, n2.keyframes, n2.options)]), this.emit("sl-after-show");
      } else {
        Yt(this), this.emit("sl-hide"), this.removeOpenListeners(), this.modal.deactivate(), yield Promise.all([zn(this.dialog), zn(this.overlay)]);
        let e7 = Fn(this, "dialog.hide", {
          dir: this.localize.dir()
        }), t2 = Fn(this, "dialog.overlay.hide", {
          dir: this.localize.dir()
        });
        yield Promise.all([Ln(this.overlay, t2.keyframes, t2.options).then(() => {
          this.overlay.hidden = true;
        }), Ln(this.panel, e7.keyframes, e7.options).then(() => {
          this.panel.hidden = true;
        })]), this.dialog.hidden = true, this.overlay.hidden = false, this.panel.hidden = false, Le(this);
        let n2 = this.originalTrigger;
        typeof n2?.focus == "function" && setTimeout(() => n2.focus()), this.emit("sl-after-hide");
      }
    });
  }
  show() {
    return __async(this, null, function* () {
      if (!this.open) return this.open = true, In(this, "sl-after-show");
    });
  }
  hide() {
    return __async(this, null, function* () {
      if (this.open) return this.open = false, In(this, "sl-after-hide");
    });
  }
  render() {
    return T`
      <div
        part="base"
        class=${F({
      dialog: true,
      "dialog--open": this.open,
      "dialog--has-footer": this.hasSlotController.test("footer")
    })}
      >
        <div part="overlay" class="dialog__overlay" @click=${() => this.requestClose("overlay")} tabindex="-1"></div>

        <div
          part="panel"
          class="dialog__panel"
          role="dialog"
          aria-modal="true"
          aria-hidden=${this.open ? "false" : "true"}
          aria-label=${I(this.noHeader ? this.label : void 0)}
          aria-labelledby=${I(this.noHeader ? void 0 : "title")}
          tabindex="-1"
        >
          ${this.noHeader ? "" : T`
                <header part="header" class="dialog__header">
                  <h2 part="title" class="dialog__title" id="title">
                    <slot name="label"> ${this.label.length > 0 ? this.label : "\uFEFF"} </slot>
                  </h2>
                  <div part="header-actions" class="dialog__header-actions">
                    <slot name="header-actions"></slot>
                    <sl-icon-button
                      part="close-button"
                      exportparts="base:close-button__base"
                      class="dialog__close"
                      name="x-lg"
                      label=${this.localize.term("close")}
                      library="system"
                      @click="${() => this.requestClose("close-button")}"
                    ></sl-icon-button>
                  </div>
                </header>
              `}
          ${""}
          <div part="body" class="dialog__body" tabindex="-1"><slot></slot></div>

          <footer part="footer" class="dialog__footer">
            <slot name="footer"></slot>
          </footer>
        </div>
      </div>
    `;
  }
};
R.styles = [k, Jt], R.dependencies = {
  "sl-icon-button": L
}, C([M(".dialog")], R.prototype, "dialog", 2), C([M(".dialog__panel")], R.prototype, "panel", 2), C([M(".dialog__overlay")], R.prototype, "overlay", 2), C([A({
  type: Boolean,
  reflect: true
})], R.prototype, "open", 2), C([A({
  reflect: true
})], R.prototype, "label", 2), C([A({
  attribute: "no-header",
  type: Boolean,
  reflect: true
})], R.prototype, "noHeader", 2), C([O("open", {
  waitUntilFirstUpdate: true
})], R.prototype, "handleOpenChange", 1), Pn("dialog.show", {
  keyframes: [{
    opacity: 0,
    scale: 0.8
  }, {
    opacity: 1,
    scale: 1
  }],
  options: {
    duration: 250,
    easing: "ease"
  }
}), Pn("dialog.hide", {
  keyframes: [{
    opacity: 1,
    scale: 1
  }, {
    opacity: 0,
    scale: 0.8
  }],
  options: {
    duration: 250,
    easing: "ease"
  }
}), Pn("dialog.denyClose", {
  keyframes: [{
    scale: 1
  }, {
    scale: 1.02
  }, {
    scale: 1
  }],
  options: {
    duration: 250
  }
}), Pn("dialog.overlay.show", {
  keyframes: [{
    opacity: 0
  }, {
    opacity: 1
  }],
  options: {
    duration: 250
  }
}), Pn("dialog.overlay.hide", {
  keyframes: [{
    opacity: 1
  }, {
    opacity: 0
  }],
  options: {
    duration: 250
  }
}), R.define("sl-dialog");
var $n = w`
  :host {
    --track-width: 2px;
    --track-color: rgb(128 128 128 / 25%);
    --indicator-color: var(--sl-color-primary-600);
    --speed: 2s;

    display: inline-flex;
    width: 1em;
    height: 1em;
    flex: none;
  }

  .spinner {
    flex: 1 1 auto;
    height: 100%;
    width: 100%;
  }

  .spinner__track,
  .spinner__indicator {
    fill: none;
    stroke-width: var(--track-width);
    r: calc(0.5em - var(--track-width) / 2);
    cx: 0.5em;
    cy: 0.5em;
    transform-origin: 50% 50%;
  }

  .spinner__track {
    stroke: var(--track-color);
    transform-origin: 0% 0%;
  }

  .spinner__indicator {
    stroke: var(--indicator-color);
    stroke-linecap: round;
    stroke-dasharray: 150% 75%;
    animation: spin var(--speed) linear infinite;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
      stroke-dasharray: 0.05em, 3em;
    }

    50% {
      transform: rotate(450deg);
      stroke-dasharray: 1.375em, 1.375em;
    }

    100% {
      transform: rotate(1080deg);
      stroke-dasharray: 0.05em, 3em;
    }
  }
`;
var er = class extends N {
  constructor() {
    super(...arguments), this.localize = new Qn(this);
  }
  render() {
    return T`
      <svg part="base" class="spinner" role="progressbar" aria-label=${this.localize.term("loading")}>
        <circle class="spinner__track"></circle>
        <circle class="spinner__indicator"></circle>
      </svg>
    `;
  }
};
er.styles = [k, $n];
var tr = /* @__PURE__ */ new WeakMap();
var nr = /* @__PURE__ */ new WeakMap();
var rr = /* @__PURE__ */ new WeakMap();
var ir = /* @__PURE__ */ new WeakSet();
var ar = /* @__PURE__ */ new WeakMap();
var or = class {
  constructor(e7, t2) {
    this.handleFormData = (e8) => {
      let t3 = this.options.disabled(this.host), n2 = this.options.name(this.host), r2 = this.options.value(this.host), i2 = this.host.tagName.toLowerCase() === "sl-button";
      this.host.isConnected && !t3 && !i2 && typeof n2 == "string" && n2.length > 0 && r2 !== void 0 && (Array.isArray(r2) ? r2.forEach((t4) => {
        e8.formData.append(n2, t4.toString());
      }) : e8.formData.append(n2, r2.toString()));
    }, this.handleFormSubmit = (e8) => {
      var t3;
      let n2 = this.options.disabled(this.host), r2 = this.options.reportValidity;
      this.form && !this.form.noValidate && ((t3 = tr.get(this.form)) == null || t3.forEach((e9) => {
        this.setUserInteracted(e9, true);
      })), this.form && !this.form.noValidate && !n2 && !r2(this.host) && (e8.preventDefault(), e8.stopImmediatePropagation());
    }, this.handleFormReset = () => {
      this.options.setValue(this.host, this.options.defaultValue(this.host)), this.setUserInteracted(this.host, false), ar.set(this.host, []);
    }, this.handleInteraction = (e8) => {
      let t3 = ar.get(this.host);
      t3.includes(e8.type) || t3.push(e8.type), t3.length === this.options.assumeInteractionOn.length && this.setUserInteracted(this.host, true);
    }, this.checkFormValidity = () => {
      if (this.form && !this.form.noValidate) {
        let e8 = this.form.querySelectorAll("*");
        for (let t3 of e8) if (typeof t3.checkValidity == "function" && !t3.checkValidity()) return false;
      }
      return true;
    }, this.reportFormValidity = () => {
      if (this.form && !this.form.noValidate) {
        let e8 = this.form.querySelectorAll("*");
        for (let t3 of e8) if (typeof t3.reportValidity == "function" && !t3.reportValidity()) return false;
      }
      return true;
    }, (this.host = e7).addController(this), this.options = pe({
      form: (e8) => {
        let t3 = e8.form;
        if (t3) {
          let n2 = e8.getRootNode().querySelector(`#${t3}`);
          if (n2) return n2;
        }
        return e8.closest("form");
      },
      name: (e8) => e8.name,
      value: (e8) => e8.value,
      defaultValue: (e8) => e8.defaultValue,
      disabled: (e8) => e8.disabled ?? false,
      reportValidity: (e8) => typeof e8.reportValidity == "function" ? e8.reportValidity() : true,
      checkValidity: (e8) => typeof e8.checkValidity == "function" ? e8.checkValidity() : true,
      setValue: (e8, t3) => e8.value = t3,
      assumeInteractionOn: ["sl-input"]
    }, t2);
  }
  hostConnected() {
    let e7 = this.options.form(this.host);
    e7 && this.attachForm(e7), ar.set(this.host, []), this.options.assumeInteractionOn.forEach((e8) => {
      this.host.addEventListener(e8, this.handleInteraction);
    });
  }
  hostDisconnected() {
    this.detachForm(), ar.delete(this.host), this.options.assumeInteractionOn.forEach((e7) => {
      this.host.removeEventListener(e7, this.handleInteraction);
    });
  }
  hostUpdated() {
    let e7 = this.options.form(this.host);
    e7 || this.detachForm(), e7 && this.form !== e7 && (this.detachForm(), this.attachForm(e7)), this.host.hasUpdated && this.setValidity(this.host.validity.valid);
  }
  attachForm(e7) {
    e7 ? (this.form = e7, tr.has(this.form) ? tr.get(this.form).add(this.host) : tr.set(this.form, /* @__PURE__ */ new Set([this.host])), this.form.addEventListener("formdata", this.handleFormData), this.form.addEventListener("submit", this.handleFormSubmit), this.form.addEventListener("reset", this.handleFormReset), nr.has(this.form) || (nr.set(this.form, this.form.reportValidity), this.form.reportValidity = () => this.reportFormValidity()), rr.has(this.form) || (rr.set(this.form, this.form.checkValidity), this.form.checkValidity = () => this.checkFormValidity())) : this.form = void 0;
  }
  detachForm() {
    if (!this.form) return;
    let e7 = tr.get(this.form);
    e7 && (e7.delete(this.host), e7.size <= 0 && (this.form.removeEventListener("formdata", this.handleFormData), this.form.removeEventListener("submit", this.handleFormSubmit), this.form.removeEventListener("reset", this.handleFormReset), nr.has(this.form) && (this.form.reportValidity = nr.get(this.form), nr.delete(this.form)), rr.has(this.form) && (this.form.checkValidity = rr.get(this.form), rr.delete(this.form)), this.form = void 0));
  }
  setUserInteracted(e7, t2) {
    t2 ? ir.add(e7) : ir.delete(e7), e7.requestUpdate();
  }
  doAction(e7, t2) {
    if (this.form) {
      let n2 = document.createElement("button");
      n2.type = e7, n2.style.position = "absolute", n2.style.width = "0", n2.style.height = "0", n2.style.clipPath = "inset(50%)", n2.style.overflow = "hidden", n2.style.whiteSpace = "nowrap", t2 && (n2.name = t2.name, n2.value = t2.value, ["formaction", "formenctype", "formmethod", "formnovalidate", "formtarget"].forEach((e8) => {
        t2.hasAttribute(e8) && n2.setAttribute(e8, t2.getAttribute(e8));
      })), this.form.append(n2), n2.click(), n2.remove();
    }
  }
  getForm() {
    return this.form ?? null;
  }
  reset(e7) {
    this.doAction("reset", e7);
  }
  submit(e7) {
    this.doAction("submit", e7);
  }
  setValidity(e7) {
    let t2 = this.host, n2 = !!ir.has(t2), r2 = !!t2.required;
    t2.toggleAttribute("data-required", r2), t2.toggleAttribute("data-optional", !r2), t2.toggleAttribute("data-invalid", !e7), t2.toggleAttribute("data-valid", e7), t2.toggleAttribute("data-user-invalid", !e7 && n2), t2.toggleAttribute("data-user-valid", e7 && n2);
  }
  updateValidity() {
    let e7 = this.host;
    this.setValidity(e7.validity.valid);
  }
  emitInvalidEvent(e7) {
    let t2 = new CustomEvent("sl-invalid", {
      bubbles: false,
      composed: false,
      cancelable: true,
      detail: {}
    });
    e7 || t2.preventDefault(), this.host.dispatchEvent(t2) || e7?.preventDefault();
  }
};
var sr = Object.freeze({
  badInput: false,
  customError: false,
  patternMismatch: false,
  rangeOverflow: false,
  rangeUnderflow: false,
  stepMismatch: false,
  tooLong: false,
  tooShort: false,
  typeMismatch: false,
  valid: true,
  valueMissing: false
});
Object.freeze(me(pe({}, sr), {
  valid: false,
  valueMissing: true
})), Object.freeze(me(pe({}, sr), {
  valid: false,
  customError: true
}));
var cr = w`
  :host {
    display: inline-block;
    position: relative;
    width: auto;
    cursor: pointer;
  }

  .button {
    display: inline-flex;
    align-items: stretch;
    justify-content: center;
    width: 100%;
    border-style: solid;
    border-width: var(--sl-input-border-width);
    font-family: var(--sl-input-font-family);
    font-weight: var(--sl-font-weight-semibold);
    text-decoration: none;
    user-select: none;
    -webkit-user-select: none;
    white-space: nowrap;
    vertical-align: middle;
    padding: 0;
    transition:
      var(--sl-transition-x-fast) background-color,
      var(--sl-transition-x-fast) color,
      var(--sl-transition-x-fast) border,
      var(--sl-transition-x-fast) box-shadow;
    cursor: inherit;
  }

  .button::-moz-focus-inner {
    border: 0;
  }

  .button:focus {
    outline: none;
  }

  .button:focus-visible {
    outline: var(--sl-focus-ring);
    outline-offset: var(--sl-focus-ring-offset);
  }

  .button--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* When disabled, prevent mouse events from bubbling up from children */
  .button--disabled * {
    pointer-events: none;
  }

  .button__prefix,
  .button__suffix {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    pointer-events: none;
  }

  .button__label {
    display: inline-block;
  }

  .button__label::slotted(sl-icon) {
    vertical-align: -2px;
  }

  /*
   * Standard buttons
   */

  /* Default */
  .button--standard.button--default {
    background-color: var(--sl-color-neutral-0);
    border-color: var(--sl-input-border-color);
    color: var(--sl-color-neutral-700);
  }

  .button--standard.button--default:hover:not(.button--disabled) {
    background-color: var(--sl-color-primary-50);
    border-color: var(--sl-color-primary-300);
    color: var(--sl-color-primary-700);
  }

  .button--standard.button--default:active:not(.button--disabled) {
    background-color: var(--sl-color-primary-100);
    border-color: var(--sl-color-primary-400);
    color: var(--sl-color-primary-700);
  }

  /* Primary */
  .button--standard.button--primary {
    background-color: var(--sl-color-primary-600);
    border-color: var(--sl-color-primary-600);
    color: var(--sl-color-neutral-0);
  }

  .button--standard.button--primary:hover:not(.button--disabled) {
    background-color: var(--sl-color-primary-500);
    border-color: var(--sl-color-primary-500);
    color: var(--sl-color-neutral-0);
  }

  .button--standard.button--primary:active:not(.button--disabled) {
    background-color: var(--sl-color-primary-600);
    border-color: var(--sl-color-primary-600);
    color: var(--sl-color-neutral-0);
  }

  /* Success */
  .button--standard.button--success {
    background-color: var(--sl-color-success-600);
    border-color: var(--sl-color-success-600);
    color: var(--sl-color-neutral-0);
  }

  .button--standard.button--success:hover:not(.button--disabled) {
    background-color: var(--sl-color-success-500);
    border-color: var(--sl-color-success-500);
    color: var(--sl-color-neutral-0);
  }

  .button--standard.button--success:active:not(.button--disabled) {
    background-color: var(--sl-color-success-600);
    border-color: var(--sl-color-success-600);
    color: var(--sl-color-neutral-0);
  }

  /* Neutral */
  .button--standard.button--neutral {
    background-color: var(--sl-color-neutral-600);
    border-color: var(--sl-color-neutral-600);
    color: var(--sl-color-neutral-0);
  }

  .button--standard.button--neutral:hover:not(.button--disabled) {
    background-color: var(--sl-color-neutral-500);
    border-color: var(--sl-color-neutral-500);
    color: var(--sl-color-neutral-0);
  }

  .button--standard.button--neutral:active:not(.button--disabled) {
    background-color: var(--sl-color-neutral-600);
    border-color: var(--sl-color-neutral-600);
    color: var(--sl-color-neutral-0);
  }

  /* Warning */
  .button--standard.button--warning {
    background-color: var(--sl-color-warning-600);
    border-color: var(--sl-color-warning-600);
    color: var(--sl-color-neutral-0);
  }
  .button--standard.button--warning:hover:not(.button--disabled) {
    background-color: var(--sl-color-warning-500);
    border-color: var(--sl-color-warning-500);
    color: var(--sl-color-neutral-0);
  }

  .button--standard.button--warning:active:not(.button--disabled) {
    background-color: var(--sl-color-warning-600);
    border-color: var(--sl-color-warning-600);
    color: var(--sl-color-neutral-0);
  }

  /* Danger */
  .button--standard.button--danger {
    background-color: var(--sl-color-danger-600);
    border-color: var(--sl-color-danger-600);
    color: var(--sl-color-neutral-0);
  }

  .button--standard.button--danger:hover:not(.button--disabled) {
    background-color: var(--sl-color-danger-500);
    border-color: var(--sl-color-danger-500);
    color: var(--sl-color-neutral-0);
  }

  .button--standard.button--danger:active:not(.button--disabled) {
    background-color: var(--sl-color-danger-600);
    border-color: var(--sl-color-danger-600);
    color: var(--sl-color-neutral-0);
  }

  /*
   * Outline buttons
   */

  .button--outline {
    background: none;
    border: solid 1px;
  }

  /* Default */
  .button--outline.button--default {
    border-color: var(--sl-input-border-color);
    color: var(--sl-color-neutral-700);
  }

  .button--outline.button--default:hover:not(.button--disabled),
  .button--outline.button--default.button--checked:not(.button--disabled) {
    border-color: var(--sl-color-primary-600);
    background-color: var(--sl-color-primary-600);
    color: var(--sl-color-neutral-0);
  }

  .button--outline.button--default:active:not(.button--disabled) {
    border-color: var(--sl-color-primary-700);
    background-color: var(--sl-color-primary-700);
    color: var(--sl-color-neutral-0);
  }

  /* Primary */
  .button--outline.button--primary {
    border-color: var(--sl-color-primary-600);
    color: var(--sl-color-primary-600);
  }

  .button--outline.button--primary:hover:not(.button--disabled),
  .button--outline.button--primary.button--checked:not(.button--disabled) {
    background-color: var(--sl-color-primary-600);
    color: var(--sl-color-neutral-0);
  }

  .button--outline.button--primary:active:not(.button--disabled) {
    border-color: var(--sl-color-primary-700);
    background-color: var(--sl-color-primary-700);
    color: var(--sl-color-neutral-0);
  }

  /* Success */
  .button--outline.button--success {
    border-color: var(--sl-color-success-600);
    color: var(--sl-color-success-600);
  }

  .button--outline.button--success:hover:not(.button--disabled),
  .button--outline.button--success.button--checked:not(.button--disabled) {
    background-color: var(--sl-color-success-600);
    color: var(--sl-color-neutral-0);
  }

  .button--outline.button--success:active:not(.button--disabled) {
    border-color: var(--sl-color-success-700);
    background-color: var(--sl-color-success-700);
    color: var(--sl-color-neutral-0);
  }

  /* Neutral */
  .button--outline.button--neutral {
    border-color: var(--sl-color-neutral-600);
    color: var(--sl-color-neutral-600);
  }

  .button--outline.button--neutral:hover:not(.button--disabled),
  .button--outline.button--neutral.button--checked:not(.button--disabled) {
    background-color: var(--sl-color-neutral-600);
    color: var(--sl-color-neutral-0);
  }

  .button--outline.button--neutral:active:not(.button--disabled) {
    border-color: var(--sl-color-neutral-700);
    background-color: var(--sl-color-neutral-700);
    color: var(--sl-color-neutral-0);
  }

  /* Warning */
  .button--outline.button--warning {
    border-color: var(--sl-color-warning-600);
    color: var(--sl-color-warning-600);
  }

  .button--outline.button--warning:hover:not(.button--disabled),
  .button--outline.button--warning.button--checked:not(.button--disabled) {
    background-color: var(--sl-color-warning-600);
    color: var(--sl-color-neutral-0);
  }

  .button--outline.button--warning:active:not(.button--disabled) {
    border-color: var(--sl-color-warning-700);
    background-color: var(--sl-color-warning-700);
    color: var(--sl-color-neutral-0);
  }

  /* Danger */
  .button--outline.button--danger {
    border-color: var(--sl-color-danger-600);
    color: var(--sl-color-danger-600);
  }

  .button--outline.button--danger:hover:not(.button--disabled),
  .button--outline.button--danger.button--checked:not(.button--disabled) {
    background-color: var(--sl-color-danger-600);
    color: var(--sl-color-neutral-0);
  }

  .button--outline.button--danger:active:not(.button--disabled) {
    border-color: var(--sl-color-danger-700);
    background-color: var(--sl-color-danger-700);
    color: var(--sl-color-neutral-0);
  }

  @media (forced-colors: active) {
    .button.button--outline.button--checked:not(.button--disabled) {
      outline: solid 2px transparent;
    }
  }

  /*
   * Text buttons
   */

  .button--text {
    background-color: transparent;
    border-color: transparent;
    color: var(--sl-color-primary-600);
  }

  .button--text:hover:not(.button--disabled) {
    background-color: transparent;
    border-color: transparent;
    color: var(--sl-color-primary-500);
  }

  .button--text:focus-visible:not(.button--disabled) {
    background-color: transparent;
    border-color: transparent;
    color: var(--sl-color-primary-500);
  }

  .button--text:active:not(.button--disabled) {
    background-color: transparent;
    border-color: transparent;
    color: var(--sl-color-primary-700);
  }

  /*
   * Size modifiers
   */

  .button--small {
    height: auto;
    min-height: var(--sl-input-height-small);
    font-size: var(--sl-button-font-size-small);
    line-height: calc(var(--sl-input-height-small) - var(--sl-input-border-width) * 2);
    border-radius: var(--sl-input-border-radius-small);
  }

  .button--medium {
    height: auto;
    min-height: var(--sl-input-height-medium);
    font-size: var(--sl-button-font-size-medium);
    line-height: calc(var(--sl-input-height-medium) - var(--sl-input-border-width) * 2);
    border-radius: var(--sl-input-border-radius-medium);
  }

  .button--large {
    height: auto;
    min-height: var(--sl-input-height-large);
    font-size: var(--sl-button-font-size-large);
    line-height: calc(var(--sl-input-height-large) - var(--sl-input-border-width) * 2);
    border-radius: var(--sl-input-border-radius-large);
  }

  /*
   * Pill modifier
   */

  .button--pill.button--small {
    border-radius: var(--sl-input-height-small);
  }

  .button--pill.button--medium {
    border-radius: var(--sl-input-height-medium);
  }

  .button--pill.button--large {
    border-radius: var(--sl-input-height-large);
  }

  /*
   * Circle modifier
   */

  .button--circle {
    padding-left: 0;
    padding-right: 0;
  }

  .button--circle.button--small {
    width: var(--sl-input-height-small);
    border-radius: 50%;
  }

  .button--circle.button--medium {
    width: var(--sl-input-height-medium);
    border-radius: 50%;
  }

  .button--circle.button--large {
    width: var(--sl-input-height-large);
    border-radius: 50%;
  }

  .button--circle .button__prefix,
  .button--circle .button__suffix,
  .button--circle .button__caret {
    display: none;
  }

  /*
   * Caret modifier
   */

  .button--caret .button__suffix {
    display: none;
  }

  .button--caret .button__caret {
    height: auto;
  }

  /*
   * Loading modifier
   */

  .button--loading {
    position: relative;
    cursor: wait;
  }

  .button--loading .button__prefix,
  .button--loading .button__label,
  .button--loading .button__suffix,
  .button--loading .button__caret {
    visibility: hidden;
  }

  .button--loading sl-spinner {
    --indicator-color: currentColor;
    position: absolute;
    font-size: 1em;
    height: 1em;
    width: 1em;
    top: calc(50% - 0.5em);
    left: calc(50% - 0.5em);
  }

  /*
   * Badges
   */

  .button ::slotted(sl-badge) {
    position: absolute;
    top: 0;
    right: 0;
    translate: 50% -50%;
    pointer-events: none;
  }

  .button--rtl ::slotted(sl-badge) {
    right: auto;
    left: 0;
    translate: -50% -50%;
  }

  /*
   * Button spacing
   */

  .button--has-label.button--small .button__label {
    padding: 0 var(--sl-spacing-small);
  }

  .button--has-label.button--medium .button__label {
    padding: 0 var(--sl-spacing-medium);
  }

  .button--has-label.button--large .button__label {
    padding: 0 var(--sl-spacing-large);
  }

  .button--has-prefix.button--small {
    padding-inline-start: var(--sl-spacing-x-small);
  }

  .button--has-prefix.button--small .button__label {
    padding-inline-start: var(--sl-spacing-x-small);
  }

  .button--has-prefix.button--medium {
    padding-inline-start: var(--sl-spacing-small);
  }

  .button--has-prefix.button--medium .button__label {
    padding-inline-start: var(--sl-spacing-small);
  }

  .button--has-prefix.button--large {
    padding-inline-start: var(--sl-spacing-small);
  }

  .button--has-prefix.button--large .button__label {
    padding-inline-start: var(--sl-spacing-small);
  }

  .button--has-suffix.button--small,
  .button--caret.button--small {
    padding-inline-end: var(--sl-spacing-x-small);
  }

  .button--has-suffix.button--small .button__label,
  .button--caret.button--small .button__label {
    padding-inline-end: var(--sl-spacing-x-small);
  }

  .button--has-suffix.button--medium,
  .button--caret.button--medium {
    padding-inline-end: var(--sl-spacing-small);
  }

  .button--has-suffix.button--medium .button__label,
  .button--caret.button--medium .button__label {
    padding-inline-end: var(--sl-spacing-small);
  }

  .button--has-suffix.button--large,
  .button--caret.button--large {
    padding-inline-end: var(--sl-spacing-small);
  }

  .button--has-suffix.button--large .button__label,
  .button--caret.button--large .button__label {
    padding-inline-end: var(--sl-spacing-small);
  }

  /*
   * Button groups support a variety of button types (e.g. buttons with tooltips, buttons as dropdown triggers, etc.).
   * This means buttons aren't always direct descendants of the button group, thus we can't target them with the
   * ::slotted selector. To work around this, the button group component does some magic to add these special classes to
   * buttons and we style them here instead.
   */

  :host([data-sl-button-group__button--first]:not([data-sl-button-group__button--last])) .button {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  :host([data-sl-button-group__button--inner]) .button {
    border-radius: 0;
  }

  :host([data-sl-button-group__button--last]:not([data-sl-button-group__button--first])) .button {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  /* All except the first */
  :host([data-sl-button-group__button]:not([data-sl-button-group__button--first])) {
    margin-inline-start: calc(-1 * var(--sl-input-border-width));
  }

  /* Add a visual separator between solid buttons */
  :host(
      [data-sl-button-group__button]:not(
          [data-sl-button-group__button--first],
          [data-sl-button-group__button--radio],
          [variant='default']
        ):not(:hover)
    )
    .button:after {
    content: '';
    position: absolute;
    top: 0;
    inset-inline-start: 0;
    bottom: 0;
    border-left: solid 1px rgb(128 128 128 / 33%);
    mix-blend-mode: multiply;
  }

  /* Bump hovered, focused, and checked buttons up so their focus ring isn't clipped */
  :host([data-sl-button-group__button--hover]) {
    z-index: 1;
  }

  /* Focus and checked are always on top */
  :host([data-sl-button-group__button--focus]),
  :host([data-sl-button-group__button][checked]) {
    z-index: 2;
  }
`;
var z = class extends N {
  constructor() {
    super(...arguments), this.formControlController = new or(this, {
      assumeInteractionOn: ["click"]
    }), this.hasSlotController = new Bn(this, "[default]", "prefix", "suffix"), this.localize = new Qn(this), this.hasFocus = false, this.invalid = false, this.title = "", this.variant = "default", this.size = "medium", this.caret = false, this.disabled = false, this.loading = false, this.outline = false, this.pill = false, this.circle = false, this.type = "button", this.name = "", this.value = "", this.href = "", this.rel = "noreferrer noopener";
  }
  get validity() {
    return this.isButton() ? this.button.validity : sr;
  }
  get validationMessage() {
    return this.isButton() ? this.button.validationMessage : "";
  }
  firstUpdated() {
    this.isButton() && this.formControlController.updateValidity();
  }
  handleBlur() {
    this.hasFocus = false, this.emit("sl-blur");
  }
  handleFocus() {
    this.hasFocus = true, this.emit("sl-focus");
  }
  handleClick() {
    this.type === "submit" && this.formControlController.submit(this), this.type === "reset" && this.formControlController.reset(this);
  }
  handleInvalid(e7) {
    this.formControlController.setValidity(false), this.formControlController.emitInvalidEvent(e7);
  }
  isButton() {
    return !this.href;
  }
  isLink() {
    return !!this.href;
  }
  handleDisabledChange() {
    this.isButton() && this.formControlController.setValidity(this.disabled);
  }
  click() {
    this.button.click();
  }
  focus(e7) {
    this.button.focus(e7);
  }
  blur() {
    this.button.blur();
  }
  checkValidity() {
    return this.isButton() ? this.button.checkValidity() : true;
  }
  getForm() {
    return this.formControlController.getForm();
  }
  reportValidity() {
    return this.isButton() ? this.button.reportValidity() : true;
  }
  setCustomValidity(e7) {
    this.isButton() && (this.button.setCustomValidity(e7), this.formControlController.updateValidity());
  }
  render() {
    let e7 = this.isLink(), t2 = e7 ? Dn`a` : Dn`button`;
    return kn`
      <${t2}
        part="base"
        class=${F({
      button: true,
      "button--default": this.variant === "default",
      "button--primary": this.variant === "primary",
      "button--success": this.variant === "success",
      "button--neutral": this.variant === "neutral",
      "button--warning": this.variant === "warning",
      "button--danger": this.variant === "danger",
      "button--text": this.variant === "text",
      "button--small": this.size === "small",
      "button--medium": this.size === "medium",
      "button--large": this.size === "large",
      "button--caret": this.caret,
      "button--circle": this.circle,
      "button--disabled": this.disabled,
      "button--focused": this.hasFocus,
      "button--loading": this.loading,
      "button--standard": !this.outline,
      "button--outline": this.outline,
      "button--pill": this.pill,
      "button--rtl": this.localize.dir() === "rtl",
      "button--has-label": this.hasSlotController.test("[default]"),
      "button--has-prefix": this.hasSlotController.test("prefix"),
      "button--has-suffix": this.hasSlotController.test("suffix")
    })}
        ?disabled=${I(e7 ? void 0 : this.disabled)}
        type=${I(e7 ? void 0 : this.type)}
        title=${this.title}
        name=${I(e7 ? void 0 : this.name)}
        value=${I(e7 ? void 0 : this.value)}
        href=${I(e7 && !this.disabled ? this.href : void 0)}
        target=${I(e7 ? this.target : void 0)}
        download=${I(e7 ? this.download : void 0)}
        rel=${I(e7 ? this.rel : void 0)}
        role=${I(e7 ? void 0 : "button")}
        aria-disabled=${this.disabled ? "true" : "false"}
        tabindex=${this.disabled ? "-1" : "0"}
        @blur=${this.handleBlur}
        @focus=${this.handleFocus}
        @invalid=${this.isButton() ? this.handleInvalid : null}
        @click=${this.handleClick}
      >
        <slot name="prefix" part="prefix" class="button__prefix"></slot>
        <slot part="label" class="button__label"></slot>
        <slot name="suffix" part="suffix" class="button__suffix"></slot>
        ${this.caret ? kn` <sl-icon part="caret" class="button__caret" library="system" name="caret"></sl-icon> ` : ""}
        ${this.loading ? kn`<sl-spinner part="spinner"></sl-spinner>` : ""}
      </${t2}>
    `;
  }
};
z.styles = [k, cr], z.dependencies = {
  "sl-icon": P,
  "sl-spinner": er
}, C([M(".button")], z.prototype, "button", 2), C([j()], z.prototype, "hasFocus", 2), C([j()], z.prototype, "invalid", 2), C([A()], z.prototype, "title", 2), C([A({
  reflect: true
})], z.prototype, "variant", 2), C([A({
  reflect: true
})], z.prototype, "size", 2), C([A({
  type: Boolean,
  reflect: true
})], z.prototype, "caret", 2), C([A({
  type: Boolean,
  reflect: true
})], z.prototype, "disabled", 2), C([A({
  type: Boolean,
  reflect: true
})], z.prototype, "loading", 2), C([A({
  type: Boolean,
  reflect: true
})], z.prototype, "outline", 2), C([A({
  type: Boolean,
  reflect: true
})], z.prototype, "pill", 2), C([A({
  type: Boolean,
  reflect: true
})], z.prototype, "circle", 2), C([A()], z.prototype, "type", 2), C([A()], z.prototype, "name", 2), C([A()], z.prototype, "value", 2), C([A()], z.prototype, "href", 2), C([A()], z.prototype, "target", 2), C([A()], z.prototype, "rel", 2), C([A()], z.prototype, "download", 2), C([A()], z.prototype, "form", 2), C([A({
  attribute: "formaction"
})], z.prototype, "formAction", 2), C([A({
  attribute: "formenctype"
})], z.prototype, "formEnctype", 2), C([A({
  attribute: "formmethod"
})], z.prototype, "formMethod", 2), C([A({
  attribute: "formnovalidate",
  type: Boolean
})], z.prototype, "formNoValidate", 2), C([A({
  attribute: "formtarget"
})], z.prototype, "formTarget", 2), C([O("disabled", {
  waitUntilFirstUpdate: true
})], z.prototype, "handleDisabledChange", 1), z.define("sl-button"), P.define("sl-icon");
var lr = w`
  :host {
    display: contents;

    /* For better DX, we'll reset the margin here so the base part can inherit it */
    margin: 0;
  }

  .alert {
    position: relative;
    display: flex;
    align-items: stretch;
    background-color: var(--sl-panel-background-color);
    border: solid var(--sl-panel-border-width) var(--sl-panel-border-color);
    border-top-width: calc(var(--sl-panel-border-width) * 3);
    border-radius: var(--sl-border-radius-medium);
    font-family: var(--sl-font-sans);
    font-size: var(--sl-font-size-small);
    font-weight: var(--sl-font-weight-normal);
    line-height: 1.6;
    color: var(--sl-color-neutral-700);
    margin: inherit;
    overflow: hidden;
  }

  .alert:not(.alert--has-icon) .alert__icon,
  .alert:not(.alert--closable) .alert__close-button {
    display: none;
  }

  .alert__icon {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    font-size: var(--sl-font-size-large);
    padding-inline-start: var(--sl-spacing-large);
  }

  .alert--has-countdown {
    border-bottom: none;
  }

  .alert--primary {
    border-top-color: var(--sl-color-primary-600);
  }

  .alert--primary .alert__icon {
    color: var(--sl-color-primary-600);
  }

  .alert--success {
    border-top-color: var(--sl-color-success-600);
  }

  .alert--success .alert__icon {
    color: var(--sl-color-success-600);
  }

  .alert--neutral {
    border-top-color: var(--sl-color-neutral-600);
  }

  .alert--neutral .alert__icon {
    color: var(--sl-color-neutral-600);
  }

  .alert--warning {
    border-top-color: var(--sl-color-warning-600);
  }

  .alert--warning .alert__icon {
    color: var(--sl-color-warning-600);
  }

  .alert--danger {
    border-top-color: var(--sl-color-danger-600);
  }

  .alert--danger .alert__icon {
    color: var(--sl-color-danger-600);
  }

  .alert__message {
    flex: 1 1 auto;
    display: block;
    padding: var(--sl-spacing-large);
    overflow: hidden;
  }

  .alert__close-button {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    font-size: var(--sl-font-size-medium);
    margin-inline-end: var(--sl-spacing-medium);
    align-self: center;
  }

  .alert__countdown {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: calc(var(--sl-panel-border-width) * 3);
    background-color: var(--sl-panel-border-color);
    display: flex;
  }

  .alert__countdown--ltr {
    justify-content: flex-end;
  }

  .alert__countdown .alert__countdown-elapsed {
    height: 100%;
    width: 0;
  }

  .alert--primary .alert__countdown-elapsed {
    background-color: var(--sl-color-primary-600);
  }

  .alert--success .alert__countdown-elapsed {
    background-color: var(--sl-color-success-600);
  }

  .alert--neutral .alert__countdown-elapsed {
    background-color: var(--sl-color-neutral-600);
  }

  .alert--warning .alert__countdown-elapsed {
    background-color: var(--sl-color-warning-600);
  }

  .alert--danger .alert__countdown-elapsed {
    background-color: var(--sl-color-danger-600);
  }

  .alert__timer {
    display: none;
  }
`;
var B = class e6 extends N {
  constructor() {
    super(...arguments), this.hasSlotController = new Bn(this, "icon", "suffix"), this.localize = new Qn(this), this.open = false, this.closable = false, this.variant = "primary", this.duration = Infinity, this.remainingTime = this.duration;
  }
  static get toastStack() {
    return this.currentToastStack ||= Object.assign(document.createElement("div"), {
      className: "sl-toast-stack"
    }), this.currentToastStack;
  }
  firstUpdated() {
    this.base.hidden = !this.open;
  }
  restartAutoHide() {
    this.handleCountdownChange(), clearTimeout(this.autoHideTimeout), clearInterval(this.remainingTimeInterval), this.open && this.duration < Infinity && (this.autoHideTimeout = window.setTimeout(() => this.hide(), this.duration), this.remainingTime = this.duration, this.remainingTimeInterval = window.setInterval(() => {
      this.remainingTime -= 100;
    }, 100));
  }
  pauseAutoHide() {
    var e7;
    (e7 = this.countdownAnimation) == null || e7.pause(), clearTimeout(this.autoHideTimeout), clearInterval(this.remainingTimeInterval);
  }
  resumeAutoHide() {
    var e7;
    this.duration < Infinity && (this.autoHideTimeout = window.setTimeout(() => this.hide(), this.remainingTime), this.remainingTimeInterval = window.setInterval(() => {
      this.remainingTime -= 100;
    }, 100), (e7 = this.countdownAnimation) == null || e7.play());
  }
  handleCountdownChange() {
    if (this.open && this.duration < Infinity && this.countdown) {
      let {
        countdownElement: e7
      } = this;
      this.countdownAnimation = e7.animate([{
        width: "100%"
      }, {
        width: "0"
      }], {
        duration: this.duration,
        easing: "linear"
      });
    }
  }
  handleCloseClick() {
    this.hide();
  }
  handleOpenChange() {
    return __async(this, null, function* () {
      if (this.open) {
        this.emit("sl-show"), this.duration < Infinity && this.restartAutoHide(), yield zn(this.base), this.base.hidden = false;
        let {
          keyframes: e7,
          options: t2
        } = Fn(this, "alert.show", {
          dir: this.localize.dir()
        });
        yield Ln(this.base, e7, t2), this.emit("sl-after-show");
      } else {
        Yt(this), this.emit("sl-hide"), clearTimeout(this.autoHideTimeout), clearInterval(this.remainingTimeInterval), yield zn(this.base);
        let {
          keyframes: e7,
          options: t2
        } = Fn(this, "alert.hide", {
          dir: this.localize.dir()
        });
        yield Ln(this.base, e7, t2), this.base.hidden = true, this.emit("sl-after-hide");
      }
    });
  }
  handleDurationChange() {
    this.restartAutoHide();
  }
  show() {
    return __async(this, null, function* () {
      if (!this.open) return this.open = true, In(this, "sl-after-show");
    });
  }
  hide() {
    return __async(this, null, function* () {
      if (this.open) return this.open = false, In(this, "sl-after-hide");
    });
  }
  toast() {
    return __async(this, null, function* () {
      return new Promise((t2) => {
        this.handleCountdownChange(), e6.toastStack.parentElement === null && document.body.append(e6.toastStack), e6.toastStack.appendChild(this), requestAnimationFrame(() => {
          this.clientWidth, this.show();
        }), this.addEventListener("sl-after-hide", () => {
          e6.toastStack.removeChild(this), t2(), e6.toastStack.querySelector("sl-alert") === null && e6.toastStack.remove();
        }, {
          once: true
        });
      });
    });
  }
  render() {
    return T`
      <div
        part="base"
        class=${F({
      alert: true,
      "alert--open": this.open,
      "alert--closable": this.closable,
      "alert--has-countdown": !!this.countdown,
      "alert--has-icon": this.hasSlotController.test("icon"),
      "alert--primary": this.variant === "primary",
      "alert--success": this.variant === "success",
      "alert--neutral": this.variant === "neutral",
      "alert--warning": this.variant === "warning",
      "alert--danger": this.variant === "danger"
    })}
        role="alert"
        aria-hidden=${this.open ? "false" : "true"}
        @mouseenter=${this.pauseAutoHide}
        @mouseleave=${this.resumeAutoHide}
      >
        <div part="icon" class="alert__icon">
          <slot name="icon"></slot>
        </div>

        <div part="message" class="alert__message" aria-live="polite">
          <slot></slot>
        </div>

        ${this.closable ? T`
              <sl-icon-button
                part="close-button"
                exportparts="base:close-button__base"
                class="alert__close-button"
                name="x-lg"
                library="system"
                label=${this.localize.term("close")}
                @click=${this.handleCloseClick}
              ></sl-icon-button>
            ` : ""}

        <div role="timer" class="alert__timer">${this.remainingTime}</div>

        ${this.countdown ? T`
              <div
                class=${F({
      alert__countdown: true,
      "alert__countdown--ltr": this.countdown === "ltr"
    })}
              >
                <div class="alert__countdown-elapsed"></div>
              </div>
            ` : ""}
      </div>
    `;
  }
};
B.styles = [k, lr], B.dependencies = {
  "sl-icon-button": L
}, C([M('[part~="base"]')], B.prototype, "base", 2), C([M(".alert__countdown-elapsed")], B.prototype, "countdownElement", 2), C([A({
  type: Boolean,
  reflect: true
})], B.prototype, "open", 2), C([A({
  type: Boolean,
  reflect: true
})], B.prototype, "closable", 2), C([A({
  reflect: true
})], B.prototype, "variant", 2), C([A({
  type: Number
})], B.prototype, "duration", 2), C([A({
  type: String,
  reflect: true
})], B.prototype, "countdown", 2), C([j()], B.prototype, "remainingTime", 2), C([O("open", {
  waitUntilFirstUpdate: true
})], B.prototype, "handleOpenChange", 1), C([O("duration")], B.prototype, "handleDurationChange", 1);
var ur = B;
Pn("alert.show", {
  keyframes: [{
    opacity: 0,
    scale: 0.8
  }, {
    opacity: 1,
    scale: 1
  }],
  options: {
    duration: 250,
    easing: "ease"
  }
}), Pn("alert.hide", {
  keyframes: [{
    opacity: 1,
    scale: 1
  }, {
    opacity: 0,
    scale: 0.8
  }],
  options: {
    duration: 250,
    easing: "ease"
  }
}), ur.define("sl-alert");
var dr = "\n/* C1X Shoelace Overrides */\n:host {\n  --sl-border-radius-medium: 12px;\n  --sl-color-primary-600: #f97316;\n  --sl-color-primary-500: #fb923c;\n  --sl-input-border-color-focus: #f97316;\n  --sl-focus-ring-color: rgba(249, 115, 22, 0.4);\n  --header-color: #f97316;\n}\n\n/* Custom width for modal */\nsl-dialog::part(panel) {\n  width: 520px;\n  max-width: 90vw;\n  border-top: 6px solid var(--header-color);\n  border-radius: 14px;\n  box-shadow: 0 20px 48px rgba(17, 24, 39, 0.24);\n  border: 1px solid #fdba74;\n  background: #fff;\n}\n\n/* Header typography */\nsl-dialog::part(header) {\n  padding-bottom: 10px;\n  border-bottom: 1px solid #ffedd5;\n}\n\nsl-dialog::part(title) {\n  font-family: Inter, sans-serif;\n  font-weight: 700;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 17px;\n  color: #111827;\n}\n\nsl-dialog::part(body) {\n  background: #fff;\n}\n\nsl-dialog::part(footer) {\n  border-top: 1px solid #ffedd5;\n  background: #fff7ed;\n}\n\nsl-button::part(base) {\n  border-radius: 10px;\n  font-weight: 600;\n}\n\nsl-button[variant='primary']::part(base) {\n  background: #f97316;\n  border-color: #f97316;\n}\n\nsl-button[variant='primary']::part(base):hover {\n  background: #ea580c;\n  border-color: #ea580c;\n}\n\n/* Form body layout */\n.form-body {\n  padding: 8px 0 4px 0;\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n}\n\n/* Error text below fields */\n.field-error {\n  font-family: Inter, sans-serif;\n  font-size: 12px;\n  color: #dc2626;\n  margin-top: 4px;\n}\n\n/* Branch input row layout used in Split Node */\n.branch-row {\n  display: flex;\n  align-items: flex-end;\n  gap: 8px;\n}\n";
function fr() {
  if (document.getElementById("c1x-modal-styles")) return;
  let e7 = document.createElement("style");
  e7.id = "c1x-modal-styles", e7.innerHTML = dr, document.head.appendChild(e7);
}
var pr = class {
  dialog;
  formMount;
  titleHint;
  saveBtn;
  cancelBtn;
  currentConfig = null;
  alertContainer;
  constructor() {
    fr(), this.dialog = document.createElement("sl-dialog"), document.body.appendChild(this.dialog), this.titleHint = document.createElement("div"), this.titleHint.className = "c1x-modal-title-hint", this.titleHint.style.cssText = "font-family: Inter, sans-serif; font-size: 20px; font-weight: 700; color: #111827; margin-bottom: 10px;", this.dialog.appendChild(this.titleHint), this.formMount = document.createElement("div"), this.formMount.id = "c1x-form-mount", this.dialog.appendChild(this.formMount);
    let e7 = document.createElement("div");
    e7.slot = "footer", this.cancelBtn = document.createElement("sl-button"), this.cancelBtn.textContent = "Cancel", this.cancelBtn.variant = "default", this.saveBtn = document.createElement("sl-button"), this.saveBtn.textContent = "Save", this.saveBtn.variant = "primary", this.saveBtn.disabled = true, e7.appendChild(this.cancelBtn), e7.appendChild(this.saveBtn), this.dialog.appendChild(e7), this.alertContainer = document.createElement("div"), this.dialog.appendChild(this.alertContainer), this.setupListeners();
  }
  setupListeners() {
    this.dialog.addEventListener("sl-request-close", (e7) => {
      e7.preventDefault(), this.handleCloseRequest("backdrop");
    }), this.cancelBtn.addEventListener("click", () => {
      this.handleCloseRequest("cancelBtn");
    }), this.saveBtn.addEventListener("click", () => {
      if (this.currentConfig && this.currentConfig.formInstance.isValid()) {
        let e7 = this.currentConfig.formInstance.getValues();
        this.currentConfig.onSave(e7);
      }
    });
  }
  handleCloseRequest(e7) {
    this.currentConfig && (this.currentConfig.formInstance.isDirty() ? this.showUnsavedWarning() : this.closeWithoutChecking());
  }
  showUnsavedWarning() {
    this.alertContainer.innerHTML = "";
    let e7 = document.createElement("sl-alert");
    e7.variant = "warning", e7.open = true, e7.closable = false, e7.innerHTML = '\n      <sl-icon slot="icon" name="exclamation-triangle"></sl-icon>\n      <strong>Unsaved Changes</strong><br>\n      You have unsaved changes.\n      <div style="margin-top: 12px; display: flex; gap: 8px;">\n        <sl-button size="small" variant="warning" class="confirm-close">Close</sl-button>\n        <sl-button size="small" variant="default" class="keep-editing">Keep Editing</sl-button>\n      </div>\n    ', this.alertContainer.appendChild(e7), e7.querySelector(".confirm-close").addEventListener("click", () => {
      this.alertContainer.innerHTML = "", this.closeWithoutChecking();
    }), e7.querySelector(".keep-editing").addEventListener("click", () => {
      this.alertContainer.innerHTML = "";
    });
  }
  closeWithoutChecking() {
    this.currentConfig && this.currentConfig.onCancel(), this.dialog.hide();
  }
  open(e7) {
    this.currentConfig = e7, this.alertContainer.innerHTML = "", this.setTitleAndColor(e7.nodeType), this.setSaveEnabled(false), this.formMount.innerHTML = "", this.dialog.show(), setTimeout(() => {
      this.currentConfig?.formInstance.render(this.formMount, this.currentConfig.existingParams), this.currentConfig?.formInstance.isValid() && this.setSaveEnabled(true);
    }, 50);
  }
  close() {
    this.dialog.hide();
  }
  setSaveEnabled(e7) {
    this.saveBtn.disabled = !e7;
  }
  showError(e7) {
    this.alertContainer.innerHTML = "";
    let t2 = document.createElement("sl-alert");
    t2.variant = "danger", t2.open = true, t2.closable = true, t2.innerHTML = `
      <sl-icon slot="icon" name="exclamation-octagon"></sl-icon>
      <strong>Could not save configuration</strong><br>
      ${e7}
    `, this.alertContainer.appendChild(t2);
  }
  setTitleAndColor(e7) {
    let t2 = {
      audience: {
        label: "Audience configuration",
        color: "#F97316",
        icon: "people",
        subtitle: "Edit Audience Details"
      },
      wait: {
        label: "Wait configuration",
        color: "#6366F1",
        icon: "clock",
        subtitle: "Edit Wait Details"
      },
      filter: {
        label: "Filter configuration",
        color: "#F59E0B",
        icon: "lightning-charge",
        subtitle: "Edit Filter Details"
      },
      action: {
        label: "Action configuration",
        color: "#10B981",
        icon: "envelope",
        subtitle: "Edit Action Details"
      },
      split: {
        label: "Split configuration",
        color: "#8B5CF6",
        icon: "shuffle",
        subtitle: "Edit Split Details"
      },
      end: {
        label: "End configuration",
        color: "#6B7280",
        icon: "stop-circle",
        subtitle: "Edit End Details"
      }
    }[e7] || {
      label: "Node configuration",
      color: "#94A3B8",
      icon: "gear",
      subtitle: "Edit Node Details"
    };
    this.dialog.label = t2.label, this.titleHint.textContent = t2.subtitle, this.dialog.style.setProperty("--header-color", t2.color);
  }
  destroy() {
    this.dialog.parentNode && this.dialog.parentNode.removeChild(this.dialog);
  }
};
var mr = w`
  :host {
    display: block;
  }

  .input {
    flex: 1 1 auto;
    display: inline-flex;
    align-items: stretch;
    justify-content: start;
    position: relative;
    width: 100%;
    font-family: var(--sl-input-font-family);
    font-weight: var(--sl-input-font-weight);
    letter-spacing: var(--sl-input-letter-spacing);
    vertical-align: middle;
    overflow: hidden;
    cursor: text;
    transition:
      var(--sl-transition-fast) color,
      var(--sl-transition-fast) border,
      var(--sl-transition-fast) box-shadow,
      var(--sl-transition-fast) background-color;
  }

  /* Standard inputs */
  .input--standard {
    background-color: var(--sl-input-background-color);
    border: solid var(--sl-input-border-width) var(--sl-input-border-color);
  }

  .input--standard:hover:not(.input--disabled) {
    background-color: var(--sl-input-background-color-hover);
    border-color: var(--sl-input-border-color-hover);
  }

  .input--standard.input--focused:not(.input--disabled) {
    background-color: var(--sl-input-background-color-focus);
    border-color: var(--sl-input-border-color-focus);
    box-shadow: 0 0 0 var(--sl-focus-ring-width) var(--sl-input-focus-ring-color);
  }

  .input--standard.input--focused:not(.input--disabled) .input__control {
    color: var(--sl-input-color-focus);
  }

  .input--standard.input--disabled {
    background-color: var(--sl-input-background-color-disabled);
    border-color: var(--sl-input-border-color-disabled);
    opacity: 0.5;
    cursor: not-allowed;
  }

  .input--standard.input--disabled .input__control {
    color: var(--sl-input-color-disabled);
  }

  .input--standard.input--disabled .input__control::placeholder {
    color: var(--sl-input-placeholder-color-disabled);
  }

  /* Filled inputs */
  .input--filled {
    border: none;
    background-color: var(--sl-input-filled-background-color);
    color: var(--sl-input-color);
  }

  .input--filled:hover:not(.input--disabled) {
    background-color: var(--sl-input-filled-background-color-hover);
  }

  .input--filled.input--focused:not(.input--disabled) {
    background-color: var(--sl-input-filled-background-color-focus);
    outline: var(--sl-focus-ring);
    outline-offset: var(--sl-focus-ring-offset);
  }

  .input--filled.input--disabled {
    background-color: var(--sl-input-filled-background-color-disabled);
    opacity: 0.5;
    cursor: not-allowed;
  }

  .input__control {
    flex: 1 1 auto;
    font-family: inherit;
    font-size: inherit;
    font-weight: inherit;
    min-width: 0;
    height: 100%;
    color: var(--sl-input-color);
    border: none;
    background: inherit;
    box-shadow: none;
    padding: 0;
    margin: 0;
    cursor: inherit;
    -webkit-appearance: none;
  }

  .input__control::-webkit-search-decoration,
  .input__control::-webkit-search-cancel-button,
  .input__control::-webkit-search-results-button,
  .input__control::-webkit-search-results-decoration {
    -webkit-appearance: none;
  }

  .input__control:-webkit-autofill,
  .input__control:-webkit-autofill:hover,
  .input__control:-webkit-autofill:focus,
  .input__control:-webkit-autofill:active {
    box-shadow: 0 0 0 var(--sl-input-height-large) var(--sl-input-background-color-hover) inset !important;
    -webkit-text-fill-color: var(--sl-color-primary-500);
    caret-color: var(--sl-input-color);
  }

  .input--filled .input__control:-webkit-autofill,
  .input--filled .input__control:-webkit-autofill:hover,
  .input--filled .input__control:-webkit-autofill:focus,
  .input--filled .input__control:-webkit-autofill:active {
    box-shadow: 0 0 0 var(--sl-input-height-large) var(--sl-input-filled-background-color) inset !important;
  }

  .input__control::placeholder {
    color: var(--sl-input-placeholder-color);
    user-select: none;
    -webkit-user-select: none;
  }

  .input:hover:not(.input--disabled) .input__control {
    color: var(--sl-input-color-hover);
  }

  .input__control:focus {
    outline: none;
  }

  .input__prefix,
  .input__suffix {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    cursor: default;
  }

  .input__prefix ::slotted(sl-icon),
  .input__suffix ::slotted(sl-icon) {
    color: var(--sl-input-icon-color);
  }

  /*
   * Size modifiers
   */

  .input--small {
    border-radius: var(--sl-input-border-radius-small);
    font-size: var(--sl-input-font-size-small);
    height: var(--sl-input-height-small);
  }

  .input--small .input__control {
    height: calc(var(--sl-input-height-small) - var(--sl-input-border-width) * 2);
    padding: 0 var(--sl-input-spacing-small);
  }

  .input--small .input__clear,
  .input--small .input__password-toggle {
    width: calc(1em + var(--sl-input-spacing-small) * 2);
  }

  .input--small .input__prefix ::slotted(*) {
    margin-inline-start: var(--sl-input-spacing-small);
  }

  .input--small .input__suffix ::slotted(*) {
    margin-inline-end: var(--sl-input-spacing-small);
  }

  .input--medium {
    border-radius: var(--sl-input-border-radius-medium);
    font-size: var(--sl-input-font-size-medium);
    height: var(--sl-input-height-medium);
  }

  .input--medium .input__control {
    height: calc(var(--sl-input-height-medium) - var(--sl-input-border-width) * 2);
    padding: 0 var(--sl-input-spacing-medium);
  }

  .input--medium .input__clear,
  .input--medium .input__password-toggle {
    width: calc(1em + var(--sl-input-spacing-medium) * 2);
  }

  .input--medium .input__prefix ::slotted(*) {
    margin-inline-start: var(--sl-input-spacing-medium);
  }

  .input--medium .input__suffix ::slotted(*) {
    margin-inline-end: var(--sl-input-spacing-medium);
  }

  .input--large {
    border-radius: var(--sl-input-border-radius-large);
    font-size: var(--sl-input-font-size-large);
    height: var(--sl-input-height-large);
  }

  .input--large .input__control {
    height: calc(var(--sl-input-height-large) - var(--sl-input-border-width) * 2);
    padding: 0 var(--sl-input-spacing-large);
  }

  .input--large .input__clear,
  .input--large .input__password-toggle {
    width: calc(1em + var(--sl-input-spacing-large) * 2);
  }

  .input--large .input__prefix ::slotted(*) {
    margin-inline-start: var(--sl-input-spacing-large);
  }

  .input--large .input__suffix ::slotted(*) {
    margin-inline-end: var(--sl-input-spacing-large);
  }

  /*
   * Pill modifier
   */

  .input--pill.input--small {
    border-radius: var(--sl-input-height-small);
  }

  .input--pill.input--medium {
    border-radius: var(--sl-input-height-medium);
  }

  .input--pill.input--large {
    border-radius: var(--sl-input-height-large);
  }

  /*
   * Clearable + Password Toggle
   */

  .input__clear,
  .input__password-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: inherit;
    color: var(--sl-input-icon-color);
    border: none;
    background: none;
    padding: 0;
    transition: var(--sl-transition-fast) color;
    cursor: pointer;
  }

  .input__clear:hover,
  .input__password-toggle:hover {
    color: var(--sl-input-icon-color-hover);
  }

  .input__clear:focus,
  .input__password-toggle:focus {
    outline: none;
  }

  /* Don't show the browser's password toggle in Edge */
  ::-ms-reveal {
    display: none;
  }

  /* Hide the built-in number spinner */
  .input--no-spin-buttons input[type='number']::-webkit-outer-spin-button,
  .input--no-spin-buttons input[type='number']::-webkit-inner-spin-button {
    -webkit-appearance: none;
    display: none;
  }

  .input--no-spin-buttons input[type='number'] {
    -moz-appearance: textfield;
  }
`;
var hr = (e7 = "value") => (t2, n2) => {
  let r2 = t2.constructor, i2 = r2.prototype.attributeChangedCallback;
  r2.prototype.attributeChangedCallback = function(t3, a2, o2) {
    let s2 = r2.getPropertyOptions(e7);
    if (t3 === (typeof s2.attribute == "string" ? s2.attribute : e7)) {
      let t4 = s2.converter || it, r3 = (typeof t4 == "function" ? t4 : t4?.fromAttribute ?? it.fromAttribute)(o2, s2.type);
      this[e7] !== r3 && (this[n2] = r3);
    }
    i2.call(this, t3, a2, o2);
  };
};
var gr = w`
  .form-control .form-control__label {
    display: none;
  }

  .form-control .form-control__help-text {
    display: none;
  }

  /* Label */
  .form-control--has-label .form-control__label {
    display: inline-block;
    color: var(--sl-input-label-color);
    margin-bottom: var(--sl-spacing-3x-small);
  }

  .form-control--has-label.form-control--small .form-control__label {
    font-size: var(--sl-input-label-font-size-small);
  }

  .form-control--has-label.form-control--medium .form-control__label {
    font-size: var(--sl-input-label-font-size-medium);
  }

  .form-control--has-label.form-control--large .form-control__label {
    font-size: var(--sl-input-label-font-size-large);
  }

  :host([required]) .form-control--has-label .form-control__label::after {
    content: var(--sl-input-required-content);
    margin-inline-start: var(--sl-input-required-content-offset);
    color: var(--sl-input-required-content-color);
  }

  /* Help text */
  .form-control--has-help-text .form-control__help-text {
    display: block;
    color: var(--sl-input-help-text-color);
    margin-top: var(--sl-spacing-3x-small);
  }

  .form-control--has-help-text.form-control--small .form-control__help-text {
    font-size: var(--sl-input-help-text-font-size-small);
  }

  .form-control--has-help-text.form-control--medium .form-control__help-text {
    font-size: var(--sl-input-help-text-font-size-medium);
  }

  .form-control--has-help-text.form-control--large .form-control__help-text {
    font-size: var(--sl-input-help-text-font-size-large);
  }

  .form-control--has-help-text.form-control--radio-group .form-control__help-text {
    margin-top: var(--sl-spacing-2x-small);
  }
`;
var _r = Cn(class extends wn {
  constructor(e7) {
    if (super(e7), e7.type !== Sn.PROPERTY && e7.type !== Sn.ATTRIBUTE && e7.type !== Sn.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
    if (!hn(e7)) throw Error("`live` bindings can only contain a single expression");
  }
  render(e7) {
    return e7;
  }
  update(e7, [t2]) {
    if (t2 === E || t2 === D) return t2;
    let n2 = e7.element, r2 = e7.name;
    if (e7.type === Sn.PROPERTY) {
      if (t2 === n2[r2]) return E;
    } else if (e7.type === Sn.BOOLEAN_ATTRIBUTE) {
      if (!!t2 === n2.hasAttribute(r2)) return E;
    } else if (e7.type === Sn.ATTRIBUTE && n2.getAttribute(r2) === t2 + "") return E;
    return _n(e7), t2;
  }
});
var V = class extends N {
  constructor() {
    super(...arguments), this.formControlController = new or(this, {
      assumeInteractionOn: ["sl-blur", "sl-input"]
    }), this.hasSlotController = new Bn(this, "help-text", "label"), this.localize = new Qn(this), this.hasFocus = false, this.title = "", this.__numberInput = Object.assign(document.createElement("input"), {
      type: "number"
    }), this.__dateInput = Object.assign(document.createElement("input"), {
      type: "date"
    }), this.type = "text", this.name = "", this.value = "", this.defaultValue = "", this.size = "medium", this.filled = false, this.pill = false, this.label = "", this.helpText = "", this.clearable = false, this.disabled = false, this.placeholder = "", this.readonly = false, this.passwordToggle = false, this.passwordVisible = false, this.noSpinButtons = false, this.form = "", this.required = false, this.spellcheck = true;
  }
  get valueAsDate() {
    return this.__dateInput.type = this.type, this.__dateInput.value = this.value, this.input?.valueAsDate || this.__dateInput.valueAsDate;
  }
  set valueAsDate(e7) {
    this.__dateInput.type = this.type, this.__dateInput.valueAsDate = e7, this.value = this.__dateInput.value;
  }
  get valueAsNumber() {
    return this.__numberInput.value = this.value, this.input?.valueAsNumber || this.__numberInput.valueAsNumber;
  }
  set valueAsNumber(e7) {
    this.__numberInput.valueAsNumber = e7, this.value = this.__numberInput.value;
  }
  get validity() {
    return this.input.validity;
  }
  get validationMessage() {
    return this.input.validationMessage;
  }
  firstUpdated() {
    this.formControlController.updateValidity();
  }
  handleBlur() {
    this.hasFocus = false, this.emit("sl-blur");
  }
  handleChange() {
    this.value = this.input.value, this.emit("sl-change");
  }
  handleClearClick(e7) {
    e7.preventDefault(), this.value !== "" && (this.value = "", this.emit("sl-clear"), this.emit("sl-input"), this.emit("sl-change")), this.input.focus();
  }
  handleFocus() {
    this.hasFocus = true, this.emit("sl-focus");
  }
  handleInput() {
    this.value = this.input.value, this.formControlController.updateValidity(), this.emit("sl-input");
  }
  handleInvalid(e7) {
    this.formControlController.setValidity(false), this.formControlController.emitInvalidEvent(e7);
  }
  handleKeyDown(e7) {
    let t2 = e7.metaKey || e7.ctrlKey || e7.shiftKey || e7.altKey;
    e7.key === "Enter" && !t2 && setTimeout(() => {
      !e7.defaultPrevented && !e7.isComposing && this.formControlController.submit();
    });
  }
  handlePasswordToggle() {
    this.passwordVisible = !this.passwordVisible;
  }
  handleDisabledChange() {
    this.formControlController.setValidity(this.disabled);
  }
  handleStepChange() {
    this.input.step = String(this.step), this.formControlController.updateValidity();
  }
  handleValueChange() {
    return __async(this, null, function* () {
      yield this.updateComplete, this.formControlController.updateValidity();
    });
  }
  focus(e7) {
    this.input.focus(e7);
  }
  blur() {
    this.input.blur();
  }
  select() {
    this.input.select();
  }
  setSelectionRange(e7, t2, n2 = "none") {
    this.input.setSelectionRange(e7, t2, n2);
  }
  setRangeText(e7, t2, n2, r2 = "preserve") {
    let i2 = t2 ?? this.input.selectionStart, a2 = n2 ?? this.input.selectionEnd;
    this.input.setRangeText(e7, i2, a2, r2), this.value !== this.input.value && (this.value = this.input.value);
  }
  showPicker() {
    "showPicker" in HTMLInputElement.prototype && this.input.showPicker();
  }
  stepUp() {
    this.input.stepUp(), this.value !== this.input.value && (this.value = this.input.value);
  }
  stepDown() {
    this.input.stepDown(), this.value !== this.input.value && (this.value = this.input.value);
  }
  checkValidity() {
    return this.input.checkValidity();
  }
  getForm() {
    return this.formControlController.getForm();
  }
  reportValidity() {
    return this.input.reportValidity();
  }
  setCustomValidity(e7) {
    this.input.setCustomValidity(e7), this.formControlController.updateValidity();
  }
  render() {
    let e7 = this.hasSlotController.test("label"), t2 = this.hasSlotController.test("help-text"), n2 = this.label ? true : !!e7, r2 = this.helpText ? true : !!t2, i2 = this.clearable && !this.disabled && !this.readonly && (typeof this.value == "number" || this.value.length > 0);
    return T`
      <div
        part="form-control"
        class=${F({
      "form-control": true,
      "form-control--small": this.size === "small",
      "form-control--medium": this.size === "medium",
      "form-control--large": this.size === "large",
      "form-control--has-label": n2,
      "form-control--has-help-text": r2
    })}
      >
        <label
          part="form-control-label"
          class="form-control__label"
          for="input"
          aria-hidden=${n2 ? "false" : "true"}
        >
          <slot name="label">${this.label}</slot>
        </label>

        <div part="form-control-input" class="form-control-input">
          <div
            part="base"
            class=${F({
      input: true,
      "input--small": this.size === "small",
      "input--medium": this.size === "medium",
      "input--large": this.size === "large",
      "input--pill": this.pill,
      "input--standard": !this.filled,
      "input--filled": this.filled,
      "input--disabled": this.disabled,
      "input--focused": this.hasFocus,
      "input--empty": !this.value,
      "input--no-spin-buttons": this.noSpinButtons
    })}
          >
            <span part="prefix" class="input__prefix">
              <slot name="prefix"></slot>
            </span>

            <input
              part="input"
              id="input"
              class="input__control"
              type=${this.type === "password" && this.passwordVisible ? "text" : this.type}
              title=${this.title}
              name=${I(this.name)}
              ?disabled=${this.disabled}
              ?readonly=${this.readonly}
              ?required=${this.required}
              placeholder=${I(this.placeholder)}
              minlength=${I(this.minlength)}
              maxlength=${I(this.maxlength)}
              min=${I(this.min)}
              max=${I(this.max)}
              step=${I(this.step)}
              .value=${_r(this.value)}
              autocapitalize=${I(this.autocapitalize)}
              autocomplete=${I(this.autocomplete)}
              autocorrect=${I(this.autocorrect)}
              ?autofocus=${this.autofocus}
              spellcheck=${this.spellcheck}
              pattern=${I(this.pattern)}
              enterkeyhint=${I(this.enterkeyhint)}
              inputmode=${I(this.inputmode)}
              aria-describedby="help-text"
              @change=${this.handleChange}
              @input=${this.handleInput}
              @invalid=${this.handleInvalid}
              @keydown=${this.handleKeyDown}
              @focus=${this.handleFocus}
              @blur=${this.handleBlur}
            />

            ${i2 ? T`
                  <button
                    part="clear-button"
                    class="input__clear"
                    type="button"
                    aria-label=${this.localize.term("clearEntry")}
                    @click=${this.handleClearClick}
                    tabindex="-1"
                  >
                    <slot name="clear-icon">
                      <sl-icon name="x-circle-fill" library="system"></sl-icon>
                    </slot>
                  </button>
                ` : ""}
            ${this.passwordToggle && !this.disabled ? T`
                  <button
                    part="password-toggle-button"
                    class="input__password-toggle"
                    type="button"
                    aria-label=${this.localize.term(this.passwordVisible ? "hidePassword" : "showPassword")}
                    @click=${this.handlePasswordToggle}
                    tabindex="-1"
                  >
                    ${this.passwordVisible ? T`
                          <slot name="show-password-icon">
                            <sl-icon name="eye-slash" library="system"></sl-icon>
                          </slot>
                        ` : T`
                          <slot name="hide-password-icon">
                            <sl-icon name="eye" library="system"></sl-icon>
                          </slot>
                        `}
                  </button>
                ` : ""}

            <span part="suffix" class="input__suffix">
              <slot name="suffix"></slot>
            </span>
          </div>
        </div>

        <div
          part="form-control-help-text"
          id="help-text"
          class="form-control__help-text"
          aria-hidden=${r2 ? "false" : "true"}
        >
          <slot name="help-text">${this.helpText}</slot>
        </div>
      </div>
    `;
  }
};
V.styles = [k, gr, mr], V.dependencies = {
  "sl-icon": P
}, C([M(".input__control")], V.prototype, "input", 2), C([j()], V.prototype, "hasFocus", 2), C([A()], V.prototype, "title", 2), C([A({
  reflect: true
})], V.prototype, "type", 2), C([A()], V.prototype, "name", 2), C([A()], V.prototype, "value", 2), C([hr()], V.prototype, "defaultValue", 2), C([A({
  reflect: true
})], V.prototype, "size", 2), C([A({
  type: Boolean,
  reflect: true
})], V.prototype, "filled", 2), C([A({
  type: Boolean,
  reflect: true
})], V.prototype, "pill", 2), C([A()], V.prototype, "label", 2), C([A({
  attribute: "help-text"
})], V.prototype, "helpText", 2), C([A({
  type: Boolean
})], V.prototype, "clearable", 2), C([A({
  type: Boolean,
  reflect: true
})], V.prototype, "disabled", 2), C([A()], V.prototype, "placeholder", 2), C([A({
  type: Boolean,
  reflect: true
})], V.prototype, "readonly", 2), C([A({
  attribute: "password-toggle",
  type: Boolean
})], V.prototype, "passwordToggle", 2), C([A({
  attribute: "password-visible",
  type: Boolean
})], V.prototype, "passwordVisible", 2), C([A({
  attribute: "no-spin-buttons",
  type: Boolean
})], V.prototype, "noSpinButtons", 2), C([A({
  reflect: true
})], V.prototype, "form", 2), C([A({
  type: Boolean,
  reflect: true
})], V.prototype, "required", 2), C([A()], V.prototype, "pattern", 2), C([A({
  type: Number
})], V.prototype, "minlength", 2), C([A({
  type: Number
})], V.prototype, "maxlength", 2), C([A()], V.prototype, "min", 2), C([A()], V.prototype, "max", 2), C([A()], V.prototype, "step", 2), C([A()], V.prototype, "autocapitalize", 2), C([A()], V.prototype, "autocorrect", 2), C([A()], V.prototype, "autocomplete", 2), C([A({
  type: Boolean
})], V.prototype, "autofocus", 2), C([A()], V.prototype, "enterkeyhint", 2), C([A({
  type: Boolean,
  converter: {
    fromAttribute: (e7) => !(!e7 || e7 === "false"),
    toAttribute: (e7) => e7 ? "true" : "false"
  }
})], V.prototype, "spellcheck", 2), C([A()], V.prototype, "inputmode", 2), C([O("disabled", {
  waitUntilFirstUpdate: true
})], V.prototype, "handleDisabledChange", 1), C([O("step", {
  waitUntilFirstUpdate: true
})], V.prototype, "handleStepChange", 1), C([O("value", {
  waitUntilFirstUpdate: true
})], V.prototype, "handleValueChange", 1), V.define("sl-input");
var vr = w`
  :host {
    display: inline-block;
  }

  .tag {
    display: flex;
    align-items: center;
    border: solid 1px;
    line-height: 1;
    white-space: nowrap;
    user-select: none;
    -webkit-user-select: none;
  }

  .tag__remove::part(base) {
    color: inherit;
    padding: 0;
  }

  /*
   * Variant modifiers
   */

  .tag--primary {
    background-color: var(--sl-color-primary-50);
    border-color: var(--sl-color-primary-200);
    color: var(--sl-color-primary-800);
  }

  .tag--primary:active > sl-icon-button {
    color: var(--sl-color-primary-600);
  }

  .tag--success {
    background-color: var(--sl-color-success-50);
    border-color: var(--sl-color-success-200);
    color: var(--sl-color-success-800);
  }

  .tag--success:active > sl-icon-button {
    color: var(--sl-color-success-600);
  }

  .tag--neutral {
    background-color: var(--sl-color-neutral-50);
    border-color: var(--sl-color-neutral-200);
    color: var(--sl-color-neutral-800);
  }

  .tag--neutral:active > sl-icon-button {
    color: var(--sl-color-neutral-600);
  }

  .tag--warning {
    background-color: var(--sl-color-warning-50);
    border-color: var(--sl-color-warning-200);
    color: var(--sl-color-warning-800);
  }

  .tag--warning:active > sl-icon-button {
    color: var(--sl-color-warning-600);
  }

  .tag--danger {
    background-color: var(--sl-color-danger-50);
    border-color: var(--sl-color-danger-200);
    color: var(--sl-color-danger-800);
  }

  .tag--danger:active > sl-icon-button {
    color: var(--sl-color-danger-600);
  }

  /*
   * Size modifiers
   */

  .tag--small {
    font-size: var(--sl-button-font-size-small);
    height: calc(var(--sl-input-height-small) * 0.8);
    line-height: calc(var(--sl-input-height-small) - var(--sl-input-border-width) * 2);
    border-radius: var(--sl-input-border-radius-small);
    padding: 0 var(--sl-spacing-x-small);
  }

  .tag--medium {
    font-size: var(--sl-button-font-size-medium);
    height: calc(var(--sl-input-height-medium) * 0.8);
    line-height: calc(var(--sl-input-height-medium) - var(--sl-input-border-width) * 2);
    border-radius: var(--sl-input-border-radius-medium);
    padding: 0 var(--sl-spacing-small);
  }

  .tag--large {
    font-size: var(--sl-button-font-size-large);
    height: calc(var(--sl-input-height-large) * 0.8);
    line-height: calc(var(--sl-input-height-large) - var(--sl-input-border-width) * 2);
    border-radius: var(--sl-input-border-radius-large);
    padding: 0 var(--sl-spacing-medium);
  }

  .tag__remove {
    margin-inline-start: var(--sl-spacing-x-small);
  }

  /*
   * Pill modifier
   */

  .tag--pill {
    border-radius: var(--sl-border-radius-pill);
  }
`;
var yr = class extends N {
  constructor() {
    super(...arguments), this.localize = new Qn(this), this.variant = "neutral", this.size = "medium", this.pill = false, this.removable = false;
  }
  handleRemoveClick() {
    this.emit("sl-remove");
  }
  render() {
    return T`
      <span
        part="base"
        class=${F({
      tag: true,
      "tag--primary": this.variant === "primary",
      "tag--success": this.variant === "success",
      "tag--neutral": this.variant === "neutral",
      "tag--warning": this.variant === "warning",
      "tag--danger": this.variant === "danger",
      "tag--text": this.variant === "text",
      "tag--small": this.size === "small",
      "tag--medium": this.size === "medium",
      "tag--large": this.size === "large",
      "tag--pill": this.pill,
      "tag--removable": this.removable
    })}
      >
        <slot part="content" class="tag__content"></slot>

        ${this.removable ? T`
              <sl-icon-button
                part="remove-button"
                exportparts="base:remove-button__base"
                name="x-lg"
                library="system"
                label=${this.localize.term("remove")}
                class="tag__remove"
                @click=${this.handleRemoveClick}
                tabindex="-1"
              ></sl-icon-button>
            ` : ""}
      </span>
    `;
  }
};
yr.styles = [k, vr], yr.dependencies = {
  "sl-icon-button": L
}, C([A({
  reflect: true
})], yr.prototype, "variant", 2), C([A({
  reflect: true
})], yr.prototype, "size", 2), C([A({
  type: Boolean,
  reflect: true
})], yr.prototype, "pill", 2), C([A({
  type: Boolean
})], yr.prototype, "removable", 2);
var br = w`
  :host {
    display: block;
  }

  /** The popup */
  .select {
    flex: 1 1 auto;
    display: inline-flex;
    width: 100%;
    position: relative;
    vertical-align: middle;
  }

  .select::part(popup) {
    z-index: var(--sl-z-index-dropdown);
  }

  .select[data-current-placement^='top']::part(popup) {
    transform-origin: bottom;
  }

  .select[data-current-placement^='bottom']::part(popup) {
    transform-origin: top;
  }

  /* Combobox */
  .select__combobox {
    flex: 1;
    display: flex;
    width: 100%;
    min-width: 0;
    position: relative;
    align-items: center;
    justify-content: start;
    font-family: var(--sl-input-font-family);
    font-weight: var(--sl-input-font-weight);
    letter-spacing: var(--sl-input-letter-spacing);
    vertical-align: middle;
    overflow: hidden;
    cursor: pointer;
    transition:
      var(--sl-transition-fast) color,
      var(--sl-transition-fast) border,
      var(--sl-transition-fast) box-shadow,
      var(--sl-transition-fast) background-color;
  }

  .select__display-input {
    position: relative;
    width: 100%;
    font: inherit;
    border: none;
    background: none;
    color: var(--sl-input-color);
    cursor: inherit;
    overflow: hidden;
    padding: 0;
    margin: 0;
    -webkit-appearance: none;
  }

  .select__display-input::placeholder {
    color: var(--sl-input-placeholder-color);
  }

  .select:not(.select--disabled):hover .select__display-input {
    color: var(--sl-input-color-hover);
  }

  .select__display-input:focus {
    outline: none;
  }

  /* Visually hide the display input when multiple is enabled */
  .select--multiple:not(.select--placeholder-visible) .select__display-input {
    position: absolute;
    z-index: -1;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
  }

  .select__value-input {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    padding: 0;
    margin: 0;
    opacity: 0;
    z-index: -1;
  }

  .select__tags {
    display: flex;
    flex: 1;
    align-items: center;
    flex-wrap: wrap;
    margin-inline-start: var(--sl-spacing-2x-small);
  }

  .select__tags::slotted(sl-tag) {
    cursor: pointer !important;
  }

  .select--disabled .select__tags,
  .select--disabled .select__tags::slotted(sl-tag) {
    cursor: not-allowed !important;
  }

  /* Standard selects */
  .select--standard .select__combobox {
    background-color: var(--sl-input-background-color);
    border: solid var(--sl-input-border-width) var(--sl-input-border-color);
  }

  .select--standard.select--disabled .select__combobox {
    background-color: var(--sl-input-background-color-disabled);
    border-color: var(--sl-input-border-color-disabled);
    color: var(--sl-input-color-disabled);
    opacity: 0.5;
    cursor: not-allowed;
    outline: none;
  }

  .select--standard:not(.select--disabled).select--open .select__combobox,
  .select--standard:not(.select--disabled).select--focused .select__combobox {
    background-color: var(--sl-input-background-color-focus);
    border-color: var(--sl-input-border-color-focus);
    box-shadow: 0 0 0 var(--sl-focus-ring-width) var(--sl-input-focus-ring-color);
  }

  /* Filled selects */
  .select--filled .select__combobox {
    border: none;
    background-color: var(--sl-input-filled-background-color);
    color: var(--sl-input-color);
  }

  .select--filled:hover:not(.select--disabled) .select__combobox {
    background-color: var(--sl-input-filled-background-color-hover);
  }

  .select--filled.select--disabled .select__combobox {
    background-color: var(--sl-input-filled-background-color-disabled);
    opacity: 0.5;
    cursor: not-allowed;
  }

  .select--filled:not(.select--disabled).select--open .select__combobox,
  .select--filled:not(.select--disabled).select--focused .select__combobox {
    background-color: var(--sl-input-filled-background-color-focus);
    outline: var(--sl-focus-ring);
  }

  /* Sizes */
  .select--small .select__combobox {
    border-radius: var(--sl-input-border-radius-small);
    font-size: var(--sl-input-font-size-small);
    min-height: var(--sl-input-height-small);
    padding-block: 0;
    padding-inline: var(--sl-input-spacing-small);
  }

  .select--small .select__clear {
    margin-inline-start: var(--sl-input-spacing-small);
  }

  .select--small .select__prefix::slotted(*) {
    margin-inline-end: var(--sl-input-spacing-small);
  }

  .select--small.select--multiple:not(.select--placeholder-visible) .select__prefix::slotted(*) {
    margin-inline-start: var(--sl-input-spacing-small);
  }

  .select--small.select--multiple:not(.select--placeholder-visible) .select__combobox {
    padding-block: 2px;
    padding-inline-start: 0;
  }

  .select--small .select__tags {
    gap: 2px;
  }

  .select--medium .select__combobox {
    border-radius: var(--sl-input-border-radius-medium);
    font-size: var(--sl-input-font-size-medium);
    min-height: var(--sl-input-height-medium);
    padding-block: 0;
    padding-inline: var(--sl-input-spacing-medium);
  }

  .select--medium .select__clear {
    margin-inline-start: var(--sl-input-spacing-medium);
  }

  .select--medium .select__prefix::slotted(*) {
    margin-inline-end: var(--sl-input-spacing-medium);
  }

  .select--medium.select--multiple:not(.select--placeholder-visible) .select__prefix::slotted(*) {
    margin-inline-start: var(--sl-input-spacing-medium);
  }

  .select--medium.select--multiple:not(.select--placeholder-visible) .select__combobox {
    padding-inline-start: 0;
    padding-block: 3px;
  }

  .select--medium .select__tags {
    gap: 3px;
  }

  .select--large .select__combobox {
    border-radius: var(--sl-input-border-radius-large);
    font-size: var(--sl-input-font-size-large);
    min-height: var(--sl-input-height-large);
    padding-block: 0;
    padding-inline: var(--sl-input-spacing-large);
  }

  .select--large .select__clear {
    margin-inline-start: var(--sl-input-spacing-large);
  }

  .select--large .select__prefix::slotted(*) {
    margin-inline-end: var(--sl-input-spacing-large);
  }

  .select--large.select--multiple:not(.select--placeholder-visible) .select__prefix::slotted(*) {
    margin-inline-start: var(--sl-input-spacing-large);
  }

  .select--large.select--multiple:not(.select--placeholder-visible) .select__combobox {
    padding-inline-start: 0;
    padding-block: 4px;
  }

  .select--large .select__tags {
    gap: 4px;
  }

  /* Pills */
  .select--pill.select--small .select__combobox {
    border-radius: var(--sl-input-height-small);
  }

  .select--pill.select--medium .select__combobox {
    border-radius: var(--sl-input-height-medium);
  }

  .select--pill.select--large .select__combobox {
    border-radius: var(--sl-input-height-large);
  }

  /* Prefix and Suffix */
  .select__prefix,
  .select__suffix {
    flex: 0;
    display: inline-flex;
    align-items: center;
    color: var(--sl-input-placeholder-color);
  }

  .select__suffix::slotted(*) {
    margin-inline-start: var(--sl-spacing-small);
  }

  /* Clear button */
  .select__clear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: inherit;
    color: var(--sl-input-icon-color);
    border: none;
    background: none;
    padding: 0;
    transition: var(--sl-transition-fast) color;
    cursor: pointer;
  }

  .select__clear:hover {
    color: var(--sl-input-icon-color-hover);
  }

  .select__clear:focus {
    outline: none;
  }

  /* Expand icon */
  .select__expand-icon {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    transition: var(--sl-transition-medium) rotate ease;
    rotate: 0;
    margin-inline-start: var(--sl-spacing-small);
  }

  .select--open .select__expand-icon {
    rotate: -180deg;
  }

  /* Listbox */
  .select__listbox {
    display: block;
    position: relative;
    font-family: var(--sl-font-sans);
    font-size: var(--sl-font-size-medium);
    font-weight: var(--sl-font-weight-normal);
    box-shadow: var(--sl-shadow-large);
    background: var(--sl-panel-background-color);
    border: solid var(--sl-panel-border-width) var(--sl-panel-border-color);
    border-radius: var(--sl-border-radius-medium);
    padding-block: var(--sl-spacing-x-small);
    padding-inline: 0;
    overflow: auto;
    overscroll-behavior: none;

    /* Make sure it adheres to the popup's auto size */
    max-width: var(--auto-size-available-width);
    max-height: var(--auto-size-available-height);
  }

  .select__listbox ::slotted(sl-divider) {
    --spacing: var(--sl-spacing-x-small);
  }

  .select__listbox ::slotted(small) {
    display: block;
    font-size: var(--sl-font-size-small);
    font-weight: var(--sl-font-weight-semibold);
    color: var(--sl-color-neutral-500);
    padding-block: var(--sl-spacing-2x-small);
    padding-inline: var(--sl-spacing-x-large);
  }
`;
var xr = w`
  :host {
    --arrow-color: var(--sl-color-neutral-1000);
    --arrow-size: 6px;

    /*
     * These properties are computed to account for the arrow's dimensions after being rotated 45º. The constant
     * 0.7071 is derived from sin(45), which is the diagonal size of the arrow's container after rotating.
     */
    --arrow-size-diagonal: calc(var(--arrow-size) * 0.7071);
    --arrow-padding-offset: calc(var(--arrow-size-diagonal) - var(--arrow-size));

    display: contents;
  }

  .popup {
    position: absolute;
    isolation: isolate;
    max-width: var(--auto-size-available-width, none);
    max-height: var(--auto-size-available-height, none);
  }

  .popup--fixed {
    position: fixed;
  }

  .popup:not(.popup--active) {
    display: none;
  }

  .popup__arrow {
    position: absolute;
    width: calc(var(--arrow-size-diagonal) * 2);
    height: calc(var(--arrow-size-diagonal) * 2);
    rotate: 45deg;
    background: var(--arrow-color);
    z-index: -1;
  }

  /* Hover bridge */
  .popup-hover-bridge:not(.popup-hover-bridge--visible) {
    display: none;
  }

  .popup-hover-bridge {
    position: fixed;
    z-index: calc(var(--sl-z-index-dropdown) - 1);
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    clip-path: polygon(
      var(--hover-bridge-top-left-x, 0) var(--hover-bridge-top-left-y, 0),
      var(--hover-bridge-top-right-x, 0) var(--hover-bridge-top-right-y, 0),
      var(--hover-bridge-bottom-right-x, 0) var(--hover-bridge-bottom-right-y, 0),
      var(--hover-bridge-bottom-left-x, 0) var(--hover-bridge-bottom-left-y, 0)
    );
  }
`;
var Sr = Math.min;
var H = Math.max;
var Cr = Math.round;
var wr = Math.floor;
var U = (e7) => ({
  x: e7,
  y: e7
});
var Tr = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function Er(e7, t2, n2) {
  return H(e7, Sr(t2, n2));
}
function Dr(e7, t2) {
  return typeof e7 == "function" ? e7(t2) : e7;
}
function Or(e7) {
  return e7.split("-")[0];
}
function kr(e7) {
  return e7.split("-")[1];
}
function Ar(e7) {
  return e7 === "x" ? "y" : "x";
}
function jr(e7) {
  return e7 === "y" ? "height" : "width";
}
function Mr(e7) {
  let t2 = e7[0];
  return t2 === "t" || t2 === "b" ? "y" : "x";
}
function Nr(e7) {
  return Ar(Mr(e7));
}
function Pr(e7, t2, n2) {
  n2 === void 0 && (n2 = false);
  let r2 = kr(e7), i2 = Nr(e7), a2 = jr(i2), o2 = i2 === "x" ? r2 === (n2 ? "end" : "start") ? "right" : "left" : r2 === "start" ? "bottom" : "top";
  return t2.reference[a2] > t2.floating[a2] && (o2 = Ur(o2)), [o2, Ur(o2)];
}
function Fr(e7) {
  let t2 = Ur(e7);
  return [Ir(e7), t2, Ir(t2)];
}
function Ir(e7) {
  return e7.includes("start") ? e7.replace("start", "end") : e7.replace("end", "start");
}
var Lr = ["left", "right"];
var Rr = ["right", "left"];
var zr = ["top", "bottom"];
var Br = ["bottom", "top"];
function Vr(e7, t2, n2) {
  switch (e7) {
    case "top":
    case "bottom":
      return n2 ? t2 ? Rr : Lr : t2 ? Lr : Rr;
    case "left":
    case "right":
      return t2 ? zr : Br;
    default:
      return [];
  }
}
function Hr(e7, t2, n2, r2) {
  let i2 = kr(e7), a2 = Vr(Or(e7), n2 === "start", r2);
  return i2 && (a2 = a2.map((e8) => e8 + "-" + i2), t2 && (a2 = a2.concat(a2.map(Ir)))), a2;
}
function Ur(e7) {
  let t2 = Or(e7);
  return Tr[t2] + e7.slice(t2.length);
}
function Wr(e7) {
  return __spreadValues({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  }, e7);
}
function Gr(e7) {
  return typeof e7 == "number" ? {
    top: e7,
    right: e7,
    bottom: e7,
    left: e7
  } : Wr(e7);
}
function Kr(e7) {
  let {
    x: t2,
    y: n2,
    width: r2,
    height: i2
  } = e7;
  return {
    width: r2,
    height: i2,
    top: n2,
    left: t2,
    right: t2 + r2,
    bottom: n2 + i2,
    x: t2,
    y: n2
  };
}
function qr(e7, t2, n2) {
  let {
    reference: r2,
    floating: i2
  } = e7, a2 = Mr(t2), o2 = Nr(t2), s2 = jr(o2), c2 = Or(t2), l2 = a2 === "y", u2 = r2.x + r2.width / 2 - i2.width / 2, d2 = r2.y + r2.height / 2 - i2.height / 2, f2 = r2[s2] / 2 - i2[s2] / 2, p2;
  switch (c2) {
    case "top":
      p2 = {
        x: u2,
        y: r2.y - i2.height
      };
      break;
    case "bottom":
      p2 = {
        x: u2,
        y: r2.y + r2.height
      };
      break;
    case "right":
      p2 = {
        x: r2.x + r2.width,
        y: d2
      };
      break;
    case "left":
      p2 = {
        x: r2.x - i2.width,
        y: d2
      };
      break;
    default:
      p2 = {
        x: r2.x,
        y: r2.y
      };
  }
  switch (kr(t2)) {
    case "start":
      p2[o2] -= f2 * (n2 && l2 ? -1 : 1);
      break;
    case "end":
      p2[o2] += f2 * (n2 && l2 ? -1 : 1);
      break;
  }
  return p2;
}
function Jr(e7, t2) {
  return __async(this, null, function* () {
    t2 === void 0 && (t2 = {});
    let {
      x: n2,
      y: r2,
      platform: i2,
      rects: a2,
      elements: o2,
      strategy: s2
    } = e7, {
      boundary: c2 = "clippingAncestors",
      rootBoundary: l2 = "viewport",
      elementContext: u2 = "floating",
      altBoundary: d2 = false,
      padding: f2 = 0
    } = Dr(t2, e7), p2 = Gr(f2), m2 = o2[d2 ? u2 === "floating" ? "reference" : "floating" : u2], h2 = Kr(yield i2.getClippingRect({
      element: (yield i2.isElement == null ? void 0 : i2.isElement(m2)) ?? true ? m2 : m2.contextElement || (yield i2.getDocumentElement == null ? void 0 : i2.getDocumentElement(o2.floating)),
      boundary: c2,
      rootBoundary: l2,
      strategy: s2
    })), g2 = u2 === "floating" ? {
      x: n2,
      y: r2,
      width: a2.floating.width,
      height: a2.floating.height
    } : a2.reference, _2 = yield i2.getOffsetParent == null ? void 0 : i2.getOffsetParent(o2.floating), v2 = (yield i2.isElement == null ? void 0 : i2.isElement(_2)) && (yield i2.getScale == null ? void 0 : i2.getScale(_2)) || {
      x: 1,
      y: 1
    }, y2 = Kr(i2.convertOffsetParentRelativeRectToViewportRelativeRect ? yield i2.convertOffsetParentRelativeRectToViewportRelativeRect({
      elements: o2,
      rect: g2,
      offsetParent: _2,
      strategy: s2
    }) : g2);
    return {
      top: (h2.top - y2.top + p2.top) / v2.y,
      bottom: (y2.bottom - h2.bottom + p2.bottom) / v2.y,
      left: (h2.left - y2.left + p2.left) / v2.x,
      right: (y2.right - h2.right + p2.right) / v2.x
    };
  });
}
var Yr = 50;
var Xr = (e7, t2, n2) => __async(null, null, function* () {
  let {
    placement: r2 = "bottom",
    strategy: i2 = "absolute",
    middleware: a2 = [],
    platform: o2
  } = n2, s2 = o2.detectOverflow ? o2 : __spreadProps(__spreadValues({}, o2), {
    detectOverflow: Jr
  }), c2 = yield o2.isRTL == null ? void 0 : o2.isRTL(t2), l2 = yield o2.getElementRects({
    reference: e7,
    floating: t2,
    strategy: i2
  }), {
    x: u2,
    y: d2
  } = qr(l2, r2, c2), f2 = r2, p2 = 0, m2 = {};
  for (let n3 = 0; n3 < a2.length; n3++) {
    let h2 = a2[n3];
    if (!h2) continue;
    let {
      name: g2,
      fn: _2
    } = h2, {
      x: v2,
      y: y2,
      data: ee2,
      reset: b2
    } = yield _2({
      x: u2,
      y: d2,
      initialPlacement: r2,
      placement: f2,
      strategy: i2,
      middlewareData: m2,
      rects: l2,
      platform: s2,
      elements: {
        reference: e7,
        floating: t2
      }
    });
    u2 = v2 ?? u2, d2 = y2 ?? d2, m2[g2] = __spreadValues(__spreadValues({}, m2[g2]), ee2), b2 && p2 < Yr && (p2++, typeof b2 == "object" && (b2.placement && (f2 = b2.placement), b2.rects && (l2 = b2.rects === true ? yield o2.getElementRects({
      reference: e7,
      floating: t2,
      strategy: i2
    }) : b2.rects), {
      x: u2,
      y: d2
    } = qr(l2, f2, c2)), n3 = -1);
  }
  return {
    x: u2,
    y: d2,
    placement: f2,
    strategy: i2,
    middlewareData: m2
  };
});
var Zr = (e7) => ({
  name: "arrow",
  options: e7,
  fn(t2) {
    return __async(this, null, function* () {
      let {
        x: n2,
        y: r2,
        placement: i2,
        rects: a2,
        platform: o2,
        elements: s2,
        middlewareData: c2
      } = t2, {
        element: l2,
        padding: u2 = 0
      } = Dr(e7, t2) || {};
      if (l2 == null) return {};
      let d2 = Gr(u2), f2 = {
        x: n2,
        y: r2
      }, p2 = Nr(i2), m2 = jr(p2), h2 = yield o2.getDimensions(l2), g2 = p2 === "y", _2 = g2 ? "top" : "left", v2 = g2 ? "bottom" : "right", y2 = g2 ? "clientHeight" : "clientWidth", ee2 = a2.reference[m2] + a2.reference[p2] - f2[p2] - a2.floating[m2], b2 = f2[p2] - a2.reference[p2], te2 = yield o2.getOffsetParent == null ? void 0 : o2.getOffsetParent(l2), x2 = te2 ? te2[y2] : 0;
      (!x2 || !(yield o2.isElement == null ? void 0 : o2.isElement(te2))) && (x2 = s2.floating[y2] || a2.floating[m2]);
      let ne2 = ee2 / 2 - b2 / 2, S2 = x2 / 2 - h2[m2] / 2 - 1, re2 = Sr(d2[_2], S2), ie2 = Sr(d2[v2], S2), ae2 = re2, oe2 = x2 - h2[m2] - ie2, se2 = x2 / 2 - h2[m2] / 2 + ne2, ce2 = Er(ae2, se2, oe2), le2 = !c2.arrow && kr(i2) != null && se2 !== ce2 && a2.reference[m2] / 2 - (se2 < ae2 ? re2 : ie2) - h2[m2] / 2 < 0, ue2 = le2 ? se2 < ae2 ? se2 - ae2 : se2 - oe2 : 0;
      return {
        [p2]: f2[p2] + ue2,
        data: __spreadValues({
          [p2]: ce2,
          centerOffset: se2 - ce2 - ue2
        }, le2 && {
          alignmentOffset: ue2
        }),
        reset: le2
      };
    });
  }
});
var Qr = function(e7) {
  return e7 === void 0 && (e7 = {}), {
    name: "flip",
    options: e7,
    fn(t2) {
      return __async(this, null, function* () {
        var n2;
        let {
          placement: r2,
          middlewareData: i2,
          rects: a2,
          initialPlacement: o2,
          platform: s2,
          elements: c2
        } = t2, _a3 = Dr(e7, t2), {
          mainAxis: l2 = true,
          crossAxis: u2 = true,
          fallbackPlacements: d2,
          fallbackStrategy: f2 = "bestFit",
          fallbackAxisSideDirection: p2 = "none",
          flipAlignment: m2 = true
        } = _a3, h2 = __objRest(_a3, [
          "mainAxis",
          "crossAxis",
          "fallbackPlacements",
          "fallbackStrategy",
          "fallbackAxisSideDirection",
          "flipAlignment"
        ]);
        if ((n2 = i2.arrow) != null && n2.alignmentOffset) return {};
        let g2 = Or(r2), _2 = Mr(o2), v2 = Or(o2) === o2, y2 = yield s2.isRTL == null ? void 0 : s2.isRTL(c2.floating), ee2 = d2 || (v2 || !m2 ? [Ur(o2)] : Fr(o2)), b2 = p2 !== "none";
        !d2 && b2 && ee2.push(...Hr(o2, m2, p2, y2));
        let te2 = [o2, ...ee2], x2 = yield s2.detectOverflow(t2, h2), ne2 = [], S2 = i2.flip?.overflows || [];
        if (l2 && ne2.push(x2[g2]), u2) {
          let e8 = Pr(r2, a2, y2);
          ne2.push(x2[e8[0]], x2[e8[1]]);
        }
        if (S2 = [...S2, {
          placement: r2,
          overflows: ne2
        }], !ne2.every((e8) => e8 <= 0)) {
          let e8 = (i2.flip?.index || 0) + 1, t3 = te2[e8];
          if (t3 && (!(u2 === "alignment" && _2 !== Mr(t3)) || S2.every((e9) => Mr(e9.placement) === _2 ? e9.overflows[0] > 0 : true))) return {
            data: {
              index: e8,
              overflows: S2
            },
            reset: {
              placement: t3
            }
          };
          let n3 = S2.filter((e9) => e9.overflows[0] <= 0).sort((e9, t4) => e9.overflows[1] - t4.overflows[1])[0]?.placement;
          if (!n3) switch (f2) {
            case "bestFit": {
              let e9 = S2.filter((e10) => {
                if (b2) {
                  let t4 = Mr(e10.placement);
                  return t4 === _2 || t4 === "y";
                }
                return true;
              }).map((e10) => [e10.placement, e10.overflows.filter((e11) => e11 > 0).reduce((e11, t4) => e11 + t4, 0)]).sort((e10, t4) => e10[1] - t4[1])[0]?.[0];
              e9 && (n3 = e9);
              break;
            }
            case "initialPlacement":
              n3 = o2;
              break;
          }
          if (r2 !== n3) return {
            reset: {
              placement: n3
            }
          };
        }
        return {};
      });
    }
  };
};
var $r = /* @__PURE__ */ new Set(["left", "top"]);
function ei(e7, t2) {
  return __async(this, null, function* () {
    let {
      placement: n2,
      platform: r2,
      elements: i2
    } = e7, a2 = yield r2.isRTL == null ? void 0 : r2.isRTL(i2.floating), o2 = Or(n2), s2 = kr(n2), c2 = Mr(n2) === "y", l2 = $r.has(o2) ? -1 : 1, u2 = a2 && c2 ? -1 : 1, d2 = Dr(t2, e7), {
      mainAxis: f2,
      crossAxis: p2,
      alignmentAxis: m2
    } = typeof d2 == "number" ? {
      mainAxis: d2,
      crossAxis: 0,
      alignmentAxis: null
    } : {
      mainAxis: d2.mainAxis || 0,
      crossAxis: d2.crossAxis || 0,
      alignmentAxis: d2.alignmentAxis
    };
    return s2 && typeof m2 == "number" && (p2 = s2 === "end" ? m2 * -1 : m2), c2 ? {
      x: p2 * u2,
      y: f2 * l2
    } : {
      x: f2 * l2,
      y: p2 * u2
    };
  });
}
var ti = function(e7) {
  return e7 === void 0 && (e7 = 0), {
    name: "offset",
    options: e7,
    fn(t2) {
      return __async(this, null, function* () {
        var n2;
        let {
          x: r2,
          y: i2,
          placement: a2,
          middlewareData: o2
        } = t2, s2 = yield ei(t2, e7);
        return a2 === o2.offset?.placement && (n2 = o2.arrow) != null && n2.alignmentOffset ? {} : {
          x: r2 + s2.x,
          y: i2 + s2.y,
          data: __spreadProps(__spreadValues({}, s2), {
            placement: a2
          })
        };
      });
    }
  };
};
var ni = function(e7) {
  return e7 === void 0 && (e7 = {}), {
    name: "shift",
    options: e7,
    fn(t2) {
      return __async(this, null, function* () {
        let {
          x: n2,
          y: r2,
          placement: i2,
          platform: a2
        } = t2, _a3 = Dr(e7, t2), {
          mainAxis: o2 = true,
          crossAxis: s2 = false,
          limiter: c2 = {
            fn: (e8) => {
              let {
                x: t3,
                y: n3
              } = e8;
              return {
                x: t3,
                y: n3
              };
            }
          }
        } = _a3, l2 = __objRest(_a3, [
          "mainAxis",
          "crossAxis",
          "limiter"
        ]), u2 = {
          x: n2,
          y: r2
        }, d2 = yield a2.detectOverflow(t2, l2), f2 = Mr(Or(i2)), p2 = Ar(f2), m2 = u2[p2], h2 = u2[f2];
        if (o2) {
          let e8 = p2 === "y" ? "top" : "left", t3 = p2 === "y" ? "bottom" : "right", n3 = m2 + d2[e8], r3 = m2 - d2[t3];
          m2 = Er(n3, m2, r3);
        }
        if (s2) {
          let e8 = f2 === "y" ? "top" : "left", t3 = f2 === "y" ? "bottom" : "right", n3 = h2 + d2[e8], r3 = h2 - d2[t3];
          h2 = Er(n3, h2, r3);
        }
        let g2 = c2.fn(__spreadProps(__spreadValues({}, t2), {
          [p2]: m2,
          [f2]: h2
        }));
        return __spreadProps(__spreadValues({}, g2), {
          data: {
            x: g2.x - n2,
            y: g2.y - r2,
            enabled: {
              [p2]: o2,
              [f2]: s2
            }
          }
        });
      });
    }
  };
};
var ri = function(e7) {
  return e7 === void 0 && (e7 = {}), {
    name: "size",
    options: e7,
    fn(t2) {
      return __async(this, null, function* () {
        var n2, r2;
        let {
          placement: i2,
          rects: a2,
          platform: o2,
          elements: s2
        } = t2, _a3 = Dr(e7, t2), {
          apply: c2 = () => {
          }
        } = _a3, l2 = __objRest(_a3, [
          "apply"
        ]), u2 = yield o2.detectOverflow(t2, l2), d2 = Or(i2), f2 = kr(i2), p2 = Mr(i2) === "y", {
          width: m2,
          height: h2
        } = a2.floating, g2, _2;
        d2 === "top" || d2 === "bottom" ? (g2 = d2, _2 = f2 === ((yield o2.isRTL == null ? void 0 : o2.isRTL(s2.floating)) ? "start" : "end") ? "left" : "right") : (_2 = d2, g2 = f2 === "end" ? "top" : "bottom");
        let v2 = h2 - u2.top - u2.bottom, y2 = m2 - u2.left - u2.right, ee2 = Sr(h2 - u2[g2], v2), b2 = Sr(m2 - u2[_2], y2), te2 = !t2.middlewareData.shift, x2 = ee2, ne2 = b2;
        if ((n2 = t2.middlewareData.shift) != null && n2.enabled.x && (ne2 = y2), (r2 = t2.middlewareData.shift) != null && r2.enabled.y && (x2 = v2), te2 && !f2) {
          let e8 = H(u2.left, 0), t3 = H(u2.right, 0), n3 = H(u2.top, 0), r3 = H(u2.bottom, 0);
          p2 ? ne2 = m2 - 2 * (e8 !== 0 || t3 !== 0 ? e8 + t3 : H(u2.left, u2.right)) : x2 = h2 - 2 * (n3 !== 0 || r3 !== 0 ? n3 + r3 : H(u2.top, u2.bottom));
        }
        yield c2(__spreadProps(__spreadValues({}, t2), {
          availableWidth: ne2,
          availableHeight: x2
        }));
        let S2 = yield o2.getDimensions(s2.floating);
        return m2 !== S2.width || h2 !== S2.height ? {
          reset: {
            rects: true
          }
        } : {};
      });
    }
  };
};
function ii() {
  return typeof window < "u";
}
function ai(e7) {
  return oi(e7) ? (e7.nodeName || "").toLowerCase() : "#document";
}
function W(e7) {
  var t2;
  return (e7 == null || (t2 = e7.ownerDocument) == null ? void 0 : t2.defaultView) || window;
}
function G(e7) {
  return ((oi(e7) ? e7.ownerDocument : e7.document) || window.document)?.documentElement;
}
function oi(e7) {
  return ii() ? e7 instanceof Node || e7 instanceof W(e7).Node : false;
}
function K(e7) {
  return ii() ? e7 instanceof Element || e7 instanceof W(e7).Element : false;
}
function si(e7) {
  return ii() ? e7 instanceof HTMLElement || e7 instanceof W(e7).HTMLElement : false;
}
function ci(e7) {
  return !ii() || typeof ShadowRoot > "u" ? false : e7 instanceof ShadowRoot || e7 instanceof W(e7).ShadowRoot;
}
function li(e7) {
  let {
    overflow: t2,
    overflowX: n2,
    overflowY: r2,
    display: i2
  } = q(e7);
  return /auto|scroll|overlay|hidden|clip/.test(t2 + r2 + n2) && i2 !== "inline" && i2 !== "contents";
}
function ui(e7) {
  return /^(table|td|th)$/.test(ai(e7));
}
function di(e7) {
  try {
    if (e7.matches(":popover-open")) return true;
  } catch {
  }
  try {
    return e7.matches(":modal");
  } catch {
    return false;
  }
}
var fi = /transform|translate|scale|rotate|perspective|filter/;
var pi = /paint|layout|strict|content/;
var mi = (e7) => !!e7 && e7 !== "none";
var hi;
function gi(e7) {
  let t2 = K(e7) ? q(e7) : e7;
  return mi(t2.transform) || mi(t2.translate) || mi(t2.scale) || mi(t2.rotate) || mi(t2.perspective) || !vi() && (mi(t2.backdropFilter) || mi(t2.filter)) || fi.test(t2.willChange || "") || pi.test(t2.contain || "");
}
function _i(e7) {
  let t2 = xi(e7);
  for (; si(t2) && !yi(t2); ) {
    if (gi(t2)) return t2;
    if (di(t2)) return null;
    t2 = xi(t2);
  }
  return null;
}
function vi() {
  return hi ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), hi;
}
function yi(e7) {
  return /^(html|body|#document)$/.test(ai(e7));
}
function q(e7) {
  return W(e7).getComputedStyle(e7);
}
function bi(e7) {
  return K(e7) ? {
    scrollLeft: e7.scrollLeft,
    scrollTop: e7.scrollTop
  } : {
    scrollLeft: e7.scrollX,
    scrollTop: e7.scrollY
  };
}
function xi(e7) {
  if (ai(e7) === "html") return e7;
  let t2 = e7.assignedSlot || e7.parentNode || ci(e7) && e7.host || G(e7);
  return ci(t2) ? t2.host : t2;
}
function Si(e7) {
  let t2 = xi(e7);
  return yi(t2) ? e7.ownerDocument ? e7.ownerDocument.body : e7.body : si(t2) && li(t2) ? t2 : Si(t2);
}
function Ci(e7, t2, n2) {
  t2 === void 0 && (t2 = []), n2 === void 0 && (n2 = true);
  let r2 = Si(e7), i2 = r2 === e7.ownerDocument?.body, a2 = W(r2);
  if (i2) {
    let e8 = wi(a2);
    return t2.concat(a2, a2.visualViewport || [], li(r2) ? r2 : [], e8 && n2 ? Ci(e8) : []);
  } else return t2.concat(r2, Ci(r2, [], n2));
}
function wi(e7) {
  return e7.parent && Object.getPrototypeOf(e7.parent) ? e7.frameElement : null;
}
function Ti(e7) {
  let t2 = q(e7), n2 = parseFloat(t2.width) || 0, r2 = parseFloat(t2.height) || 0, i2 = si(e7), a2 = i2 ? e7.offsetWidth : n2, o2 = i2 ? e7.offsetHeight : r2, s2 = Cr(n2) !== a2 || Cr(r2) !== o2;
  return s2 && (n2 = a2, r2 = o2), {
    width: n2,
    height: r2,
    $: s2
  };
}
function Ei(e7) {
  return K(e7) ? e7 : e7.contextElement;
}
function Di(e7) {
  let t2 = Ei(e7);
  if (!si(t2)) return U(1);
  let n2 = t2.getBoundingClientRect(), {
    width: r2,
    height: i2,
    $: a2
  } = Ti(t2), o2 = (a2 ? Cr(n2.width) : n2.width) / r2, s2 = (a2 ? Cr(n2.height) : n2.height) / i2;
  return (!o2 || !Number.isFinite(o2)) && (o2 = 1), (!s2 || !Number.isFinite(s2)) && (s2 = 1), {
    x: o2,
    y: s2
  };
}
var Oi = U(0);
function ki(e7) {
  let t2 = W(e7);
  return !vi() || !t2.visualViewport ? Oi : {
    x: t2.visualViewport.offsetLeft,
    y: t2.visualViewport.offsetTop
  };
}
function Ai(e7, t2, n2) {
  return t2 === void 0 && (t2 = false), !n2 || t2 && n2 !== W(e7) ? false : t2;
}
function ji(e7, t2, n2, r2) {
  t2 === void 0 && (t2 = false), n2 === void 0 && (n2 = false);
  let i2 = e7.getBoundingClientRect(), a2 = Ei(e7), o2 = U(1);
  t2 && (r2 ? K(r2) && (o2 = Di(r2)) : o2 = Di(e7));
  let s2 = Ai(a2, n2, r2) ? ki(a2) : U(0), c2 = (i2.left + s2.x) / o2.x, l2 = (i2.top + s2.y) / o2.y, u2 = i2.width / o2.x, d2 = i2.height / o2.y;
  if (a2) {
    let e8 = W(a2), t3 = r2 && K(r2) ? W(r2) : r2, n3 = e8, i3 = wi(n3);
    for (; i3 && r2 && t3 !== n3; ) {
      let e9 = Di(i3), t4 = i3.getBoundingClientRect(), r3 = q(i3), a3 = t4.left + (i3.clientLeft + parseFloat(r3.paddingLeft)) * e9.x, o3 = t4.top + (i3.clientTop + parseFloat(r3.paddingTop)) * e9.y;
      c2 *= e9.x, l2 *= e9.y, u2 *= e9.x, d2 *= e9.y, c2 += a3, l2 += o3, n3 = W(i3), i3 = wi(n3);
    }
  }
  return Kr({
    width: u2,
    height: d2,
    x: c2,
    y: l2
  });
}
function Mi(e7, t2) {
  let n2 = bi(e7).scrollLeft;
  return t2 ? t2.left + n2 : ji(G(e7)).left + n2;
}
function Ni(e7, t2) {
  let n2 = e7.getBoundingClientRect();
  return {
    x: n2.left + t2.scrollLeft - Mi(e7, n2),
    y: n2.top + t2.scrollTop
  };
}
function Pi(e7) {
  let {
    elements: t2,
    rect: n2,
    offsetParent: r2,
    strategy: i2
  } = e7, a2 = i2 === "fixed", o2 = G(r2), s2 = t2 ? di(t2.floating) : false;
  if (r2 === o2 || s2 && a2) return n2;
  let c2 = {
    scrollLeft: 0,
    scrollTop: 0
  }, l2 = U(1), u2 = U(0), d2 = si(r2);
  if ((d2 || !d2 && !a2) && ((ai(r2) !== "body" || li(o2)) && (c2 = bi(r2)), d2)) {
    let e8 = ji(r2);
    l2 = Di(r2), u2.x = e8.x + r2.clientLeft, u2.y = e8.y + r2.clientTop;
  }
  let f2 = o2 && !d2 && !a2 ? Ni(o2, c2) : U(0);
  return {
    width: n2.width * l2.x,
    height: n2.height * l2.y,
    x: n2.x * l2.x - c2.scrollLeft * l2.x + u2.x + f2.x,
    y: n2.y * l2.y - c2.scrollTop * l2.y + u2.y + f2.y
  };
}
function Fi(e7) {
  return Array.from(e7.getClientRects());
}
function Ii(e7) {
  let t2 = G(e7), n2 = bi(e7), r2 = e7.ownerDocument.body, i2 = H(t2.scrollWidth, t2.clientWidth, r2.scrollWidth, r2.clientWidth), a2 = H(t2.scrollHeight, t2.clientHeight, r2.scrollHeight, r2.clientHeight), o2 = -n2.scrollLeft + Mi(e7), s2 = -n2.scrollTop;
  return q(r2).direction === "rtl" && (o2 += H(t2.clientWidth, r2.clientWidth) - i2), {
    width: i2,
    height: a2,
    x: o2,
    y: s2
  };
}
var Li = 25;
function Ri(e7, t2) {
  let n2 = W(e7), r2 = G(e7), i2 = n2.visualViewport, a2 = r2.clientWidth, o2 = r2.clientHeight, s2 = 0, c2 = 0;
  if (i2) {
    a2 = i2.width, o2 = i2.height;
    let e8 = vi();
    (!e8 || e8 && t2 === "fixed") && (s2 = i2.offsetLeft, c2 = i2.offsetTop);
  }
  let l2 = Mi(r2);
  if (l2 <= 0) {
    let e8 = r2.ownerDocument, t3 = e8.body, n3 = getComputedStyle(t3), i3 = e8.compatMode === "CSS1Compat" && parseFloat(n3.marginLeft) + parseFloat(n3.marginRight) || 0, o3 = Math.abs(r2.clientWidth - t3.clientWidth - i3);
    o3 <= Li && (a2 -= o3);
  } else l2 <= Li && (a2 += l2);
  return {
    width: a2,
    height: o2,
    x: s2,
    y: c2
  };
}
function zi(e7, t2) {
  let n2 = ji(e7, true, t2 === "fixed"), r2 = n2.top + e7.clientTop, i2 = n2.left + e7.clientLeft, a2 = si(e7) ? Di(e7) : U(1);
  return {
    width: e7.clientWidth * a2.x,
    height: e7.clientHeight * a2.y,
    x: i2 * a2.x,
    y: r2 * a2.y
  };
}
function Bi(e7, t2, n2) {
  let r2;
  if (t2 === "viewport") r2 = Ri(e7, n2);
  else if (t2 === "document") r2 = Ii(G(e7));
  else if (K(t2)) r2 = zi(t2, n2);
  else {
    let n3 = ki(e7);
    r2 = {
      x: t2.x - n3.x,
      y: t2.y - n3.y,
      width: t2.width,
      height: t2.height
    };
  }
  return Kr(r2);
}
function Vi(e7, t2) {
  let n2 = xi(e7);
  return n2 === t2 || !K(n2) || yi(n2) ? false : q(n2).position === "fixed" || Vi(n2, t2);
}
function Hi(e7, t2) {
  let n2 = t2.get(e7);
  if (n2) return n2;
  let r2 = Ci(e7, [], false).filter((e8) => K(e8) && ai(e8) !== "body"), i2 = null, a2 = q(e7).position === "fixed", o2 = a2 ? xi(e7) : e7;
  for (; K(o2) && !yi(o2); ) {
    let t3 = q(o2), n3 = gi(o2);
    !n3 && t3.position === "fixed" && (i2 = null), (a2 ? !n3 && !i2 : !n3 && t3.position === "static" && i2 && (i2.position === "absolute" || i2.position === "fixed") || li(o2) && !n3 && Vi(e7, o2)) ? r2 = r2.filter((e8) => e8 !== o2) : i2 = t3, o2 = xi(o2);
  }
  return t2.set(e7, r2), r2;
}
function Ui(e7) {
  let {
    element: t2,
    boundary: n2,
    rootBoundary: r2,
    strategy: i2
  } = e7, a2 = [...n2 === "clippingAncestors" ? di(t2) ? [] : Hi(t2, this._c) : [].concat(n2), r2], o2 = Bi(t2, a2[0], i2), s2 = o2.top, c2 = o2.right, l2 = o2.bottom, u2 = o2.left;
  for (let e8 = 1; e8 < a2.length; e8++) {
    let n3 = Bi(t2, a2[e8], i2);
    s2 = H(n3.top, s2), c2 = Sr(n3.right, c2), l2 = Sr(n3.bottom, l2), u2 = H(n3.left, u2);
  }
  return {
    width: c2 - u2,
    height: l2 - s2,
    x: u2,
    y: s2
  };
}
function Wi(e7) {
  let {
    width: t2,
    height: n2
  } = Ti(e7);
  return {
    width: t2,
    height: n2
  };
}
function Gi(e7, t2, n2) {
  let r2 = si(t2), i2 = G(t2), a2 = n2 === "fixed", o2 = ji(e7, true, a2, t2), s2 = {
    scrollLeft: 0,
    scrollTop: 0
  }, c2 = U(0);
  function l2() {
    c2.x = Mi(i2);
  }
  if (r2 || !r2 && !a2) if ((ai(t2) !== "body" || li(i2)) && (s2 = bi(t2)), r2) {
    let e8 = ji(t2, true, a2, t2);
    c2.x = e8.x + t2.clientLeft, c2.y = e8.y + t2.clientTop;
  } else i2 && l2();
  a2 && !r2 && i2 && l2();
  let u2 = i2 && !r2 && !a2 ? Ni(i2, s2) : U(0);
  return {
    x: o2.left + s2.scrollLeft - c2.x - u2.x,
    y: o2.top + s2.scrollTop - c2.y - u2.y,
    width: o2.width,
    height: o2.height
  };
}
function Ki(e7) {
  return q(e7).position === "static";
}
function qi(e7, t2) {
  if (!si(e7) || q(e7).position === "fixed") return null;
  if (t2) return t2(e7);
  let n2 = e7.offsetParent;
  return G(e7) === n2 && (n2 = n2.ownerDocument.body), n2;
}
function Ji(e7, t2) {
  let n2 = W(e7);
  if (di(e7)) return n2;
  if (!si(e7)) {
    let t3 = xi(e7);
    for (; t3 && !yi(t3); ) {
      if (K(t3) && !Ki(t3)) return t3;
      t3 = xi(t3);
    }
    return n2;
  }
  let r2 = qi(e7, t2);
  for (; r2 && ui(r2) && Ki(r2); ) r2 = qi(r2, t2);
  return r2 && yi(r2) && Ki(r2) && !gi(r2) ? n2 : r2 || _i(e7) || n2;
}
var Yi = function(e7) {
  return __async(this, null, function* () {
    let t2 = this.getOffsetParent || Ji, n2 = this.getDimensions, r2 = yield n2(e7.floating);
    return {
      reference: Gi(e7.reference, yield t2(e7.floating), e7.strategy),
      floating: {
        x: 0,
        y: 0,
        width: r2.width,
        height: r2.height
      }
    };
  });
};
function Xi(e7) {
  return q(e7).direction === "rtl";
}
var Zi = {
  convertOffsetParentRelativeRectToViewportRelativeRect: Pi,
  getDocumentElement: G,
  getClippingRect: Ui,
  getOffsetParent: Ji,
  getElementRects: Yi,
  getClientRects: Fi,
  getDimensions: Wi,
  getScale: Di,
  isElement: K,
  isRTL: Xi
};
function Qi(e7, t2) {
  return e7.x === t2.x && e7.y === t2.y && e7.width === t2.width && e7.height === t2.height;
}
function $i(e7, t2) {
  let n2 = null, r2, i2 = G(e7);
  function a2() {
    var e8;
    clearTimeout(r2), (e8 = n2) == null || e8.disconnect(), n2 = null;
  }
  function o2(s2, c2) {
    s2 === void 0 && (s2 = false), c2 === void 0 && (c2 = 1), a2();
    let l2 = e7.getBoundingClientRect(), {
      left: u2,
      top: d2,
      width: f2,
      height: p2
    } = l2;
    if (s2 || t2(), !f2 || !p2) return;
    let m2 = wr(d2), h2 = wr(i2.clientWidth - (u2 + f2)), g2 = wr(i2.clientHeight - (d2 + p2)), _2 = wr(u2), v2 = {
      rootMargin: -m2 + "px " + -h2 + "px " + -g2 + "px " + -_2 + "px",
      threshold: H(0, Sr(1, c2)) || 1
    }, y2 = true;
    function ee2(t3) {
      let n3 = t3[0].intersectionRatio;
      if (n3 !== c2) {
        if (!y2) return o2();
        n3 ? o2(false, n3) : r2 = setTimeout(() => {
          o2(false, 1e-7);
        }, 1e3);
      }
      n3 === 1 && !Qi(l2, e7.getBoundingClientRect()) && o2(), y2 = false;
    }
    try {
      n2 = new IntersectionObserver(ee2, __spreadProps(__spreadValues({}, v2), {
        root: i2.ownerDocument
      }));
    } catch {
      n2 = new IntersectionObserver(ee2, v2);
    }
    n2.observe(e7);
  }
  return o2(true), a2;
}
function ea(e7, t2, n2, r2) {
  r2 === void 0 && (r2 = {});
  let {
    ancestorScroll: i2 = true,
    ancestorResize: a2 = true,
    elementResize: o2 = typeof ResizeObserver == "function",
    layoutShift: s2 = typeof IntersectionObserver == "function",
    animationFrame: c2 = false
  } = r2, l2 = Ei(e7), u2 = i2 || a2 ? [...l2 ? Ci(l2) : [], ...t2 ? Ci(t2) : []] : [];
  u2.forEach((e8) => {
    i2 && e8.addEventListener("scroll", n2, {
      passive: true
    }), a2 && e8.addEventListener("resize", n2);
  });
  let d2 = l2 && s2 ? $i(l2, n2) : null, f2 = -1, p2 = null;
  o2 && (p2 = new ResizeObserver((e8) => {
    let [r3] = e8;
    r3 && r3.target === l2 && p2 && t2 && (p2.unobserve(t2), cancelAnimationFrame(f2), f2 = requestAnimationFrame(() => {
      var e9;
      (e9 = p2) == null || e9.observe(t2);
    })), n2();
  }), l2 && !c2 && p2.observe(l2), t2 && p2.observe(t2));
  let m2, h2 = c2 ? ji(e7) : null;
  c2 && g2();
  function g2() {
    let t3 = ji(e7);
    h2 && !Qi(h2, t3) && n2(), h2 = t3, m2 = requestAnimationFrame(g2);
  }
  return n2(), () => {
    var e8;
    u2.forEach((e9) => {
      i2 && e9.removeEventListener("scroll", n2), a2 && e9.removeEventListener("resize", n2);
    }), d2?.(), (e8 = p2) == null || e8.disconnect(), p2 = null, c2 && cancelAnimationFrame(m2);
  };
}
var ta = ti;
var na = ni;
var ra = Qr;
var ia = ri;
var aa = Zr;
var oa = (e7, t2, n2) => {
  let r2 = /* @__PURE__ */ new Map(), i2 = __spreadValues({
    platform: Zi
  }, n2), a2 = __spreadProps(__spreadValues({}, i2.platform), {
    _c: r2
  });
  return Xr(e7, t2, __spreadProps(__spreadValues({}, i2), {
    platform: a2
  }));
};
function sa(e7) {
  return la(e7);
}
function ca(e7) {
  return e7.assignedSlot ? e7.assignedSlot : e7.parentNode instanceof ShadowRoot ? e7.parentNode.host : e7.parentNode;
}
function la(e7) {
  for (let t2 = e7; t2; t2 = ca(t2)) if (t2 instanceof Element && getComputedStyle(t2).display === "none") return null;
  for (let t2 = ca(e7); t2; t2 = ca(t2)) {
    if (!(t2 instanceof Element)) continue;
    let e8 = getComputedStyle(t2);
    if (e8.display !== "contents" && (e8.position !== "static" || gi(e8) || t2.tagName === "BODY")) return t2;
  }
  return null;
}
function ua(e7) {
  return typeof e7 == "object" && !!e7 && "getBoundingClientRect" in e7 && ("contextElement" in e7 ? e7.contextElement instanceof Element : true);
}
var J = class _this extends N {
  constructor() {
    super(...arguments), this.localize = new Qn(this), this.active = false, this.placement = "top", this.strategy = "absolute", this.distance = 0, this.skidding = 0, this.arrow = false, this.arrowPlacement = "anchor", this.arrowPadding = 10, this.flip = false, this.flipFallbackPlacements = "", this.flipFallbackStrategy = "best-fit", this.flipPadding = 0, this.shift = false, this.shiftPadding = 0, this.autoSizePadding = 0, this.hoverBridge = false, this.updateHoverBridge = () => {
      if (this.hoverBridge && this.anchorEl) {
        let e7 = this.anchorEl.getBoundingClientRect(), t2 = this.popup.getBoundingClientRect(), n2 = this.placement.includes("top") || this.placement.includes("bottom"), r2 = 0, i2 = 0, a2 = 0, o2 = 0, s2 = 0, c2 = 0, l2 = 0, u2 = 0;
        n2 ? e7.top < t2.top ? (r2 = e7.left, i2 = e7.bottom, a2 = e7.right, o2 = e7.bottom, s2 = t2.left, c2 = t2.top, l2 = t2.right, u2 = t2.top) : (r2 = t2.left, i2 = t2.bottom, a2 = t2.right, o2 = t2.bottom, s2 = e7.left, c2 = e7.top, l2 = e7.right, u2 = e7.top) : e7.left < t2.left ? (r2 = e7.right, i2 = e7.top, a2 = t2.left, o2 = t2.top, s2 = e7.right, c2 = e7.bottom, l2 = t2.left, u2 = t2.bottom) : (r2 = t2.right, i2 = t2.top, a2 = e7.left, o2 = e7.top, s2 = t2.right, c2 = t2.bottom, l2 = e7.left, u2 = e7.bottom), this.style.setProperty("--hover-bridge-top-left-x", `${r2}px`), this.style.setProperty("--hover-bridge-top-left-y", `${i2}px`), this.style.setProperty("--hover-bridge-top-right-x", `${a2}px`), this.style.setProperty("--hover-bridge-top-right-y", `${o2}px`), this.style.setProperty("--hover-bridge-bottom-left-x", `${s2}px`), this.style.setProperty("--hover-bridge-bottom-left-y", `${c2}px`), this.style.setProperty("--hover-bridge-bottom-right-x", `${l2}px`), this.style.setProperty("--hover-bridge-bottom-right-y", `${u2}px`);
      }
    };
  }
  connectedCallback() {
    return __async(this, null, function* () {
      __superGet(_this.prototype, this, "connectedCallback").call(this), yield this.updateComplete, this.start();
    });
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.stop();
  }
  updated(e7) {
    return __async(this, null, function* () {
      __superGet(_this.prototype, this, "updated").call(this, e7), e7.has("active") && (this.active ? this.start() : this.stop()), e7.has("anchor") && this.handleAnchorChange(), this.active && (yield this.updateComplete, this.reposition());
    });
  }
  handleAnchorChange() {
    return __async(this, null, function* () {
      yield this.stop(), this.anchor && typeof this.anchor == "string" ? this.anchorEl = this.getRootNode().getElementById(this.anchor) : this.anchor instanceof Element || ua(this.anchor) ? this.anchorEl = this.anchor : this.anchorEl = this.querySelector('[slot="anchor"]'), this.anchorEl instanceof HTMLSlotElement && (this.anchorEl = this.anchorEl.assignedElements({
        flatten: true
      })[0]), this.anchorEl && this.active && this.start();
    });
  }
  start() {
    !this.anchorEl || !this.active || (this.cleanup = ea(this.anchorEl, this.popup, () => {
      this.reposition();
    }));
  }
  stop() {
    return __async(this, null, function* () {
      return new Promise((e7) => {
        this.cleanup ? (this.cleanup(), this.cleanup = void 0, this.removeAttribute("data-current-placement"), this.style.removeProperty("--auto-size-available-width"), this.style.removeProperty("--auto-size-available-height"), requestAnimationFrame(() => e7())) : e7();
      });
    });
  }
  reposition() {
    if (!this.active || !this.anchorEl) return;
    let e7 = [ta({
      mainAxis: this.distance,
      crossAxis: this.skidding
    })];
    this.sync ? e7.push(ia({
      apply: ({
        rects: e8
      }) => {
        let t3 = this.sync === "width" || this.sync === "both", n2 = this.sync === "height" || this.sync === "both";
        this.popup.style.width = t3 ? `${e8.reference.width}px` : "", this.popup.style.height = n2 ? `${e8.reference.height}px` : "";
      }
    })) : (this.popup.style.width = "", this.popup.style.height = ""), this.flip && e7.push(ra({
      boundary: this.flipBoundary,
      fallbackPlacements: this.flipFallbackPlacements,
      fallbackStrategy: this.flipFallbackStrategy === "best-fit" ? "bestFit" : "initialPlacement",
      padding: this.flipPadding
    })), this.shift && e7.push(na({
      boundary: this.shiftBoundary,
      padding: this.shiftPadding
    })), this.autoSize ? e7.push(ia({
      boundary: this.autoSizeBoundary,
      padding: this.autoSizePadding,
      apply: ({
        availableWidth: e8,
        availableHeight: t3
      }) => {
        this.autoSize === "vertical" || this.autoSize === "both" ? this.style.setProperty("--auto-size-available-height", `${t3}px`) : this.style.removeProperty("--auto-size-available-height"), this.autoSize === "horizontal" || this.autoSize === "both" ? this.style.setProperty("--auto-size-available-width", `${e8}px`) : this.style.removeProperty("--auto-size-available-width");
      }
    })) : (this.style.removeProperty("--auto-size-available-width"), this.style.removeProperty("--auto-size-available-height")), this.arrow && e7.push(aa({
      element: this.arrowEl,
      padding: this.arrowPadding
    }));
    let t2 = this.strategy === "absolute" ? (e8) => Zi.getOffsetParent(e8, sa) : Zi.getOffsetParent;
    oa(this.anchorEl, this.popup, {
      placement: this.placement,
      middleware: e7,
      strategy: this.strategy,
      platform: me(pe({}, Zi), {
        getOffsetParent: t2
      })
    }).then(({
      x: e8,
      y: t3,
      middlewareData: n2,
      placement: r2
    }) => {
      let i2 = this.localize.dir() === "rtl", a2 = {
        top: "bottom",
        right: "left",
        bottom: "top",
        left: "right"
      }[r2.split("-")[0]];
      if (this.setAttribute("data-current-placement", r2), Object.assign(this.popup.style, {
        left: `${e8}px`,
        top: `${t3}px`
      }), this.arrow) {
        let e9 = n2.arrow.x, t4 = n2.arrow.y, r3 = "", o2 = "", s2 = "", c2 = "";
        if (this.arrowPlacement === "start") {
          let n3 = typeof e9 == "number" ? `calc(${this.arrowPadding}px - var(--arrow-padding-offset))` : "";
          r3 = typeof t4 == "number" ? `calc(${this.arrowPadding}px - var(--arrow-padding-offset))` : "", o2 = i2 ? n3 : "", c2 = i2 ? "" : n3;
        } else if (this.arrowPlacement === "end") {
          let n3 = typeof e9 == "number" ? `calc(${this.arrowPadding}px - var(--arrow-padding-offset))` : "";
          o2 = i2 ? "" : n3, c2 = i2 ? n3 : "", s2 = typeof t4 == "number" ? `calc(${this.arrowPadding}px - var(--arrow-padding-offset))` : "";
        } else this.arrowPlacement === "center" ? (c2 = typeof e9 == "number" ? "calc(50% - var(--arrow-size-diagonal))" : "", r3 = typeof t4 == "number" ? "calc(50% - var(--arrow-size-diagonal))" : "") : (c2 = typeof e9 == "number" ? `${e9}px` : "", r3 = typeof t4 == "number" ? `${t4}px` : "");
        Object.assign(this.arrowEl.style, {
          top: r3,
          right: o2,
          bottom: s2,
          left: c2,
          [a2]: "calc(var(--arrow-size-diagonal) * -1)"
        });
      }
    }), requestAnimationFrame(() => this.updateHoverBridge()), this.emit("sl-reposition");
  }
  render() {
    return T`
      <slot name="anchor" @slotchange=${this.handleAnchorChange}></slot>

      <span
        part="hover-bridge"
        class=${F({
      "popup-hover-bridge": true,
      "popup-hover-bridge--visible": this.hoverBridge && this.active
    })}
      ></span>

      <div
        part="popup"
        class=${F({
      popup: true,
      "popup--active": this.active,
      "popup--fixed": this.strategy === "fixed",
      "popup--has-arrow": this.arrow
    })}
      >
        <slot></slot>
        ${this.arrow ? T`<div part="arrow" class="popup__arrow" role="presentation"></div>` : ""}
      </div>
    `;
  }
};
J.styles = [k, xr], C([M(".popup")], J.prototype, "popup", 2), C([M(".popup__arrow")], J.prototype, "arrowEl", 2), C([A()], J.prototype, "anchor", 2), C([A({
  type: Boolean,
  reflect: true
})], J.prototype, "active", 2), C([A({
  reflect: true
})], J.prototype, "placement", 2), C([A({
  reflect: true
})], J.prototype, "strategy", 2), C([A({
  type: Number
})], J.prototype, "distance", 2), C([A({
  type: Number
})], J.prototype, "skidding", 2), C([A({
  type: Boolean
})], J.prototype, "arrow", 2), C([A({
  attribute: "arrow-placement"
})], J.prototype, "arrowPlacement", 2), C([A({
  attribute: "arrow-padding",
  type: Number
})], J.prototype, "arrowPadding", 2), C([A({
  type: Boolean
})], J.prototype, "flip", 2), C([A({
  attribute: "flip-fallback-placements",
  converter: {
    fromAttribute: (e7) => e7.split(" ").map((e8) => e8.trim()).filter((e8) => e8 !== ""),
    toAttribute: (e7) => e7.join(" ")
  }
})], J.prototype, "flipFallbackPlacements", 2), C([A({
  attribute: "flip-fallback-strategy"
})], J.prototype, "flipFallbackStrategy", 2), C([A({
  type: Object
})], J.prototype, "flipBoundary", 2), C([A({
  attribute: "flip-padding",
  type: Number
})], J.prototype, "flipPadding", 2), C([A({
  type: Boolean
})], J.prototype, "shift", 2), C([A({
  type: Object
})], J.prototype, "shiftBoundary", 2), C([A({
  attribute: "shift-padding",
  type: Number
})], J.prototype, "shiftPadding", 2), C([A({
  attribute: "auto-size"
})], J.prototype, "autoSize", 2), C([A()], J.prototype, "sync", 2), C([A({
  type: Object
})], J.prototype, "autoSizeBoundary", 2), C([A({
  attribute: "auto-size-padding",
  type: Number
})], J.prototype, "autoSizePadding", 2), C([A({
  attribute: "hover-bridge",
  type: Boolean
})], J.prototype, "hoverBridge", 2);
var da = class extends wn {
  constructor(e7) {
    if (super(e7), this.it = D, e7.type !== Sn.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
  }
  render(e7) {
    if (e7 === D || e7 == null) return this._t = void 0, this.it = e7;
    if (e7 === E) return e7;
    if (typeof e7 != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
    if (e7 === this.it) return this._t;
    this.it = e7;
    let t2 = [e7];
    return t2.raw = t2, this._t = {
      _$litType$: this.constructor.resultType,
      strings: t2,
      values: []
    };
  }
};
da.directiveName = "unsafeHTML", da.resultType = 1;
var fa = Cn(da);
var Y = class extends N {
  constructor() {
    super(...arguments), this.formControlController = new or(this, {
      assumeInteractionOn: ["sl-blur", "sl-input"]
    }), this.hasSlotController = new Bn(this, "help-text", "label"), this.localize = new Qn(this), this.typeToSelectString = "", this.hasFocus = false, this.displayLabel = "", this.selectedOptions = [], this.valueHasChanged = false, this.name = "", this._value = "", this.defaultValue = "", this.size = "medium", this.placeholder = "", this.multiple = false, this.maxOptionsVisible = 3, this.disabled = false, this.clearable = false, this.open = false, this.hoist = false, this.filled = false, this.pill = false, this.label = "", this.placement = "bottom", this.helpText = "", this.form = "", this.required = false, this.getTag = (e7) => T`
      <sl-tag
        part="tag"
        exportparts="
              base:tag__base,
              content:tag__content,
              remove-button:tag__remove-button,
              remove-button__base:tag__remove-button__base
            "
        ?pill=${this.pill}
        size=${this.size}
        removable
        @sl-remove=${(t2) => this.handleTagRemove(t2, e7)}
      >
        ${e7.getTextLabel()}
      </sl-tag>
    `, this.handleDocumentFocusIn = (e7) => {
      let t2 = e7.composedPath();
      this && !t2.includes(this) && this.hide();
    }, this.handleDocumentKeyDown = (e7) => {
      let t2 = e7.target, n2 = t2.closest(".select__clear") !== null, r2 = t2.closest("sl-icon-button") !== null;
      if (!(n2 || r2)) {
        if (e7.key === "Escape" && this.open && !this.closeWatcher && (e7.preventDefault(), e7.stopPropagation(), this.hide(), this.displayInput.focus({
          preventScroll: true
        })), e7.key === "Enter" || e7.key === " " && this.typeToSelectString === "") {
          if (e7.preventDefault(), e7.stopImmediatePropagation(), !this.open) {
            this.show();
            return;
          }
          this.currentOption && !this.currentOption.disabled && (this.valueHasChanged = true, this.multiple ? this.toggleOptionSelection(this.currentOption) : this.setSelectedOptions(this.currentOption), this.updateComplete.then(() => {
            this.emit("sl-input"), this.emit("sl-change");
          }), this.multiple || (this.hide(), this.displayInput.focus({
            preventScroll: true
          })));
          return;
        }
        if (["ArrowUp", "ArrowDown", "Home", "End"].includes(e7.key)) {
          let t3 = this.getAllOptions(), n3 = t3.indexOf(this.currentOption), r3 = Math.max(0, n3);
          if (e7.preventDefault(), !this.open && (this.show(), this.currentOption)) return;
          e7.key === "ArrowDown" ? (r3 = n3 + 1, r3 > t3.length - 1 && (r3 = 0)) : e7.key === "ArrowUp" ? (r3 = n3 - 1, r3 < 0 && (r3 = t3.length - 1)) : e7.key === "Home" ? r3 = 0 : e7.key === "End" && (r3 = t3.length - 1), this.setCurrentOption(t3[r3]);
        }
        if (e7.key && e7.key.length === 1 || e7.key === "Backspace") {
          let t3 = this.getAllOptions();
          if (e7.metaKey || e7.ctrlKey || e7.altKey) return;
          if (!this.open) {
            if (e7.key === "Backspace") return;
            this.show();
          }
          e7.stopPropagation(), e7.preventDefault(), clearTimeout(this.typeToSelectTimeout), this.typeToSelectTimeout = window.setTimeout(() => this.typeToSelectString = "", 1e3), e7.key === "Backspace" ? this.typeToSelectString = this.typeToSelectString.slice(0, -1) : this.typeToSelectString += e7.key.toLowerCase();
          for (let e8 of t3) if (e8.getTextLabel().toLowerCase().startsWith(this.typeToSelectString)) {
            this.setCurrentOption(e8);
            break;
          }
        }
      }
    }, this.handleDocumentMouseDown = (e7) => {
      let t2 = e7.composedPath();
      this && !t2.includes(this) && this.hide();
    };
  }
  get value() {
    return this._value;
  }
  set value(e7) {
    e7 = this.multiple ? Array.isArray(e7) ? e7 : e7.split(" ") : Array.isArray(e7) ? e7.join(" ") : e7, this._value !== e7 && (this.valueHasChanged = true, this._value = e7);
  }
  get validity() {
    return this.valueInput.validity;
  }
  get validationMessage() {
    return this.valueInput.validationMessage;
  }
  connectedCallback() {
    super.connectedCallback(), setTimeout(() => {
      this.handleDefaultSlotChange();
    }), this.open = false;
  }
  addOpenListeners() {
    var e7;
    document.addEventListener("focusin", this.handleDocumentFocusIn), document.addEventListener("keydown", this.handleDocumentKeyDown), document.addEventListener("mousedown", this.handleDocumentMouseDown), this.getRootNode() !== document && this.getRootNode().addEventListener("focusin", this.handleDocumentFocusIn), "CloseWatcher" in window && ((e7 = this.closeWatcher) == null || e7.destroy(), this.closeWatcher = new CloseWatcher(), this.closeWatcher.onclose = () => {
      this.open && (this.hide(), this.displayInput.focus({
        preventScroll: true
      }));
    });
  }
  removeOpenListeners() {
    var e7;
    document.removeEventListener("focusin", this.handleDocumentFocusIn), document.removeEventListener("keydown", this.handleDocumentKeyDown), document.removeEventListener("mousedown", this.handleDocumentMouseDown), this.getRootNode() !== document && this.getRootNode().removeEventListener("focusin", this.handleDocumentFocusIn), (e7 = this.closeWatcher) == null || e7.destroy();
  }
  handleFocus() {
    this.hasFocus = true, this.displayInput.setSelectionRange(0, 0), this.emit("sl-focus");
  }
  handleBlur() {
    this.hasFocus = false, this.emit("sl-blur");
  }
  handleLabelClick() {
    this.displayInput.focus();
  }
  handleComboboxMouseDown(e7) {
    let t2 = e7.composedPath().some((e8) => e8 instanceof Element && e8.tagName.toLowerCase() === "sl-icon-button");
    this.disabled || t2 || (e7.preventDefault(), this.displayInput.focus({
      preventScroll: true
    }), this.open = !this.open);
  }
  handleComboboxKeyDown(e7) {
    e7.key !== "Tab" && (e7.stopPropagation(), this.handleDocumentKeyDown(e7));
  }
  handleClearClick(e7) {
    e7.stopPropagation(), this.valueHasChanged = true, this.value !== "" && (this.setSelectedOptions([]), this.displayInput.focus({
      preventScroll: true
    }), this.updateComplete.then(() => {
      this.emit("sl-clear"), this.emit("sl-input"), this.emit("sl-change");
    }));
  }
  handleClearMouseDown(e7) {
    e7.stopPropagation(), e7.preventDefault();
  }
  handleOptionClick(e7) {
    let t2 = e7.target.closest("sl-option"), n2 = this.value;
    t2 && !t2.disabled && (this.valueHasChanged = true, this.multiple ? this.toggleOptionSelection(t2) : this.setSelectedOptions(t2), this.updateComplete.then(() => this.displayInput.focus({
      preventScroll: true
    })), this.value !== n2 && this.updateComplete.then(() => {
      this.emit("sl-input"), this.emit("sl-change");
    }), this.multiple || (this.hide(), this.displayInput.focus({
      preventScroll: true
    })));
  }
  handleDefaultSlotChange() {
    customElements.get("sl-option") || customElements.whenDefined("sl-option").then(() => this.handleDefaultSlotChange());
    let e7 = this.getAllOptions(), t2 = this.valueHasChanged ? this.value : this.defaultValue, n2 = Array.isArray(t2) ? t2 : [t2], r2 = [];
    e7.forEach((e8) => r2.push(e8.value)), this.setSelectedOptions(e7.filter((e8) => n2.includes(e8.value)));
  }
  handleTagRemove(e7, t2) {
    e7.stopPropagation(), this.valueHasChanged = true, this.disabled || (this.toggleOptionSelection(t2, false), this.updateComplete.then(() => {
      this.emit("sl-input"), this.emit("sl-change");
    }));
  }
  getAllOptions() {
    return [...this.querySelectorAll("sl-option")];
  }
  getFirstOption() {
    return this.querySelector("sl-option");
  }
  setCurrentOption(e7) {
    this.getAllOptions().forEach((e8) => {
      e8.current = false, e8.tabIndex = -1;
    }), e7 && (this.currentOption = e7, e7.current = true, e7.tabIndex = 0, e7.focus());
  }
  setSelectedOptions(e7) {
    let t2 = this.getAllOptions(), n2 = Array.isArray(e7) ? e7 : [e7];
    t2.forEach((e8) => e8.selected = false), n2.length && n2.forEach((e8) => e8.selected = true), this.selectionChanged();
  }
  toggleOptionSelection(e7, t2) {
    t2 === true || t2 === false ? e7.selected = t2 : e7.selected = !e7.selected, this.selectionChanged();
  }
  selectionChanged() {
    this.selectedOptions = this.getAllOptions().filter((e8) => e8.selected);
    let e7 = this.valueHasChanged;
    if (this.multiple) this.value = this.selectedOptions.map((e8) => e8.value), this.placeholder && this.value.length === 0 ? this.displayLabel = "" : this.displayLabel = this.localize.term("numOptionsSelected", this.selectedOptions.length);
    else {
      let e8 = this.selectedOptions[0];
      this.value = e8?.value ?? "", this.displayLabel = e8?.getTextLabel?.call(e8) ?? "";
    }
    this.valueHasChanged = e7, this.updateComplete.then(() => {
      this.formControlController.updateValidity();
    });
  }
  get tags() {
    return this.selectedOptions.map((e7, t2) => {
      if (t2 < this.maxOptionsVisible || this.maxOptionsVisible <= 0) {
        let n2 = this.getTag(e7, t2);
        return T`<div @sl-remove=${(t3) => this.handleTagRemove(t3, e7)}>
          ${typeof n2 == "string" ? fa(n2) : n2}
        </div>`;
      } else if (t2 === this.maxOptionsVisible) return T`<sl-tag size=${this.size}>+${this.selectedOptions.length - t2}</sl-tag>`;
      return T``;
    });
  }
  handleInvalid(e7) {
    this.formControlController.setValidity(false), this.formControlController.emitInvalidEvent(e7);
  }
  handleDisabledChange() {
    this.disabled && (this.open = false, this.handleOpenChange());
  }
  attributeChangedCallback(e7, t2, n2) {
    if (super.attributeChangedCallback(e7, t2, n2), e7 === "value") {
      let e8 = this.valueHasChanged;
      this.value = this.defaultValue, this.valueHasChanged = e8;
    }
  }
  handleValueChange() {
    if (!this.valueHasChanged) {
      let e8 = this.valueHasChanged;
      this.value = this.defaultValue, this.valueHasChanged = e8;
    }
    let e7 = this.getAllOptions(), t2 = Array.isArray(this.value) ? this.value : [this.value];
    this.setSelectedOptions(e7.filter((e8) => t2.includes(e8.value)));
  }
  handleOpenChange() {
    return __async(this, null, function* () {
      if (this.open && !this.disabled) {
        this.setCurrentOption(this.selectedOptions[0] || this.getFirstOption()), this.emit("sl-show"), this.addOpenListeners(), yield zn(this), this.listbox.hidden = false, this.popup.active = true, requestAnimationFrame(() => {
          this.setCurrentOption(this.currentOption);
        });
        let {
          keyframes: e7,
          options: t2
        } = Fn(this, "select.show", {
          dir: this.localize.dir()
        });
        yield Ln(this.popup.popup, e7, t2), this.currentOption && Re(this.currentOption, this.listbox, "vertical", "auto"), this.emit("sl-after-show");
      } else {
        this.emit("sl-hide"), this.removeOpenListeners(), yield zn(this);
        let {
          keyframes: e7,
          options: t2
        } = Fn(this, "select.hide", {
          dir: this.localize.dir()
        });
        yield Ln(this.popup.popup, e7, t2), this.listbox.hidden = true, this.popup.active = false, this.emit("sl-after-hide");
      }
    });
  }
  show() {
    return __async(this, null, function* () {
      if (this.open || this.disabled) {
        this.open = false;
        return;
      }
      return this.open = true, In(this, "sl-after-show");
    });
  }
  hide() {
    return __async(this, null, function* () {
      if (!this.open || this.disabled) {
        this.open = false;
        return;
      }
      return this.open = false, In(this, "sl-after-hide");
    });
  }
  checkValidity() {
    return this.valueInput.checkValidity();
  }
  getForm() {
    return this.formControlController.getForm();
  }
  reportValidity() {
    return this.valueInput.reportValidity();
  }
  setCustomValidity(e7) {
    this.valueInput.setCustomValidity(e7), this.formControlController.updateValidity();
  }
  focus(e7) {
    this.displayInput.focus(e7);
  }
  blur() {
    this.displayInput.blur();
  }
  render() {
    let e7 = this.hasSlotController.test("label"), t2 = this.hasSlotController.test("help-text"), n2 = this.label ? true : !!e7, r2 = this.helpText ? true : !!t2, i2 = this.clearable && !this.disabled && this.value.length > 0, a2 = this.placeholder && this.value && this.value.length <= 0;
    return T`
      <div
        part="form-control"
        class=${F({
      "form-control": true,
      "form-control--small": this.size === "small",
      "form-control--medium": this.size === "medium",
      "form-control--large": this.size === "large",
      "form-control--has-label": n2,
      "form-control--has-help-text": r2
    })}
      >
        <label
          id="label"
          part="form-control-label"
          class="form-control__label"
          aria-hidden=${n2 ? "false" : "true"}
          @click=${this.handleLabelClick}
        >
          <slot name="label">${this.label}</slot>
        </label>

        <div part="form-control-input" class="form-control-input">
          <sl-popup
            class=${F({
      select: true,
      "select--standard": true,
      "select--filled": this.filled,
      "select--pill": this.pill,
      "select--open": this.open,
      "select--disabled": this.disabled,
      "select--multiple": this.multiple,
      "select--focused": this.hasFocus,
      "select--placeholder-visible": a2,
      "select--top": this.placement === "top",
      "select--bottom": this.placement === "bottom",
      "select--small": this.size === "small",
      "select--medium": this.size === "medium",
      "select--large": this.size === "large"
    })}
            placement=${this.placement}
            strategy=${this.hoist ? "fixed" : "absolute"}
            flip
            shift
            sync="width"
            auto-size="vertical"
            auto-size-padding="10"
          >
            <div
              part="combobox"
              class="select__combobox"
              slot="anchor"
              @keydown=${this.handleComboboxKeyDown}
              @mousedown=${this.handleComboboxMouseDown}
            >
              <slot part="prefix" name="prefix" class="select__prefix"></slot>

              <input
                part="display-input"
                class="select__display-input"
                type="text"
                placeholder=${this.placeholder}
                .disabled=${this.disabled}
                .value=${this.displayLabel}
                autocomplete="off"
                spellcheck="false"
                autocapitalize="off"
                readonly
                aria-controls="listbox"
                aria-expanded=${this.open ? "true" : "false"}
                aria-haspopup="listbox"
                aria-labelledby="label"
                aria-disabled=${this.disabled ? "true" : "false"}
                aria-describedby="help-text"
                role="combobox"
                tabindex="0"
                @focus=${this.handleFocus}
                @blur=${this.handleBlur}
              />

              ${this.multiple ? T`<div part="tags" class="select__tags">${this.tags}</div>` : ""}

              <input
                class="select__value-input"
                type="text"
                ?disabled=${this.disabled}
                ?required=${this.required}
                .value=${Array.isArray(this.value) ? this.value.join(", ") : this.value}
                tabindex="-1"
                aria-hidden="true"
                @focus=${() => this.focus()}
                @invalid=${this.handleInvalid}
              />

              ${i2 ? T`
                    <button
                      part="clear-button"
                      class="select__clear"
                      type="button"
                      aria-label=${this.localize.term("clearEntry")}
                      @mousedown=${this.handleClearMouseDown}
                      @click=${this.handleClearClick}
                      tabindex="-1"
                    >
                      <slot name="clear-icon">
                        <sl-icon name="x-circle-fill" library="system"></sl-icon>
                      </slot>
                    </button>
                  ` : ""}

              <slot name="suffix" part="suffix" class="select__suffix"></slot>

              <slot name="expand-icon" part="expand-icon" class="select__expand-icon">
                <sl-icon library="system" name="chevron-down"></sl-icon>
              </slot>
            </div>

            <div
              id="listbox"
              role="listbox"
              aria-expanded=${this.open ? "true" : "false"}
              aria-multiselectable=${this.multiple ? "true" : "false"}
              aria-labelledby="label"
              part="listbox"
              class="select__listbox"
              tabindex="-1"
              @mouseup=${this.handleOptionClick}
              @slotchange=${this.handleDefaultSlotChange}
            >
              <slot></slot>
            </div>
          </sl-popup>
        </div>

        <div
          part="form-control-help-text"
          id="help-text"
          class="form-control__help-text"
          aria-hidden=${r2 ? "false" : "true"}
        >
          <slot name="help-text">${this.helpText}</slot>
        </div>
      </div>
    `;
  }
};
Y.styles = [k, gr, br], Y.dependencies = {
  "sl-icon": P,
  "sl-popup": J,
  "sl-tag": yr
}, C([M(".select")], Y.prototype, "popup", 2), C([M(".select__combobox")], Y.prototype, "combobox", 2), C([M(".select__display-input")], Y.prototype, "displayInput", 2), C([M(".select__value-input")], Y.prototype, "valueInput", 2), C([M(".select__listbox")], Y.prototype, "listbox", 2), C([j()], Y.prototype, "hasFocus", 2), C([j()], Y.prototype, "displayLabel", 2), C([j()], Y.prototype, "currentOption", 2), C([j()], Y.prototype, "selectedOptions", 2), C([j()], Y.prototype, "valueHasChanged", 2), C([A()], Y.prototype, "name", 2), C([j()], Y.prototype, "value", 1), C([A({
  attribute: "value"
})], Y.prototype, "defaultValue", 2), C([A({
  reflect: true
})], Y.prototype, "size", 2), C([A()], Y.prototype, "placeholder", 2), C([A({
  type: Boolean,
  reflect: true
})], Y.prototype, "multiple", 2), C([A({
  attribute: "max-options-visible",
  type: Number
})], Y.prototype, "maxOptionsVisible", 2), C([A({
  type: Boolean,
  reflect: true
})], Y.prototype, "disabled", 2), C([A({
  type: Boolean
})], Y.prototype, "clearable", 2), C([A({
  type: Boolean,
  reflect: true
})], Y.prototype, "open", 2), C([A({
  type: Boolean
})], Y.prototype, "hoist", 2), C([A({
  type: Boolean,
  reflect: true
})], Y.prototype, "filled", 2), C([A({
  type: Boolean,
  reflect: true
})], Y.prototype, "pill", 2), C([A()], Y.prototype, "label", 2), C([A({
  reflect: true
})], Y.prototype, "placement", 2), C([A({
  attribute: "help-text"
})], Y.prototype, "helpText", 2), C([A({
  reflect: true
})], Y.prototype, "form", 2), C([A({
  type: Boolean,
  reflect: true
})], Y.prototype, "required", 2), C([A()], Y.prototype, "getTag", 2), C([O("disabled", {
  waitUntilFirstUpdate: true
})], Y.prototype, "handleDisabledChange", 1), C([O(["defaultValue", "value"], {
  waitUntilFirstUpdate: true
})], Y.prototype, "handleValueChange", 1), C([O("open", {
  waitUntilFirstUpdate: true
})], Y.prototype, "handleOpenChange", 1), Pn("select.show", {
  keyframes: [{
    opacity: 0,
    scale: 0.9
  }, {
    opacity: 1,
    scale: 1
  }],
  options: {
    duration: 100,
    easing: "ease"
  }
}), Pn("select.hide", {
  keyframes: [{
    opacity: 1,
    scale: 1
  }, {
    opacity: 0,
    scale: 0.9
  }],
  options: {
    duration: 100,
    easing: "ease"
  }
}), Y.define("sl-select");
var pa = w`
  :host {
    display: block;
    user-select: none;
    -webkit-user-select: none;
  }

  :host(:focus) {
    outline: none;
  }

  .option {
    position: relative;
    display: flex;
    align-items: center;
    font-family: var(--sl-font-sans);
    font-size: var(--sl-font-size-medium);
    font-weight: var(--sl-font-weight-normal);
    line-height: var(--sl-line-height-normal);
    letter-spacing: var(--sl-letter-spacing-normal);
    color: var(--sl-color-neutral-700);
    padding: var(--sl-spacing-x-small) var(--sl-spacing-medium) var(--sl-spacing-x-small) var(--sl-spacing-x-small);
    transition: var(--sl-transition-fast) fill;
    cursor: pointer;
  }

  .option--hover:not(.option--current):not(.option--disabled) {
    background-color: var(--sl-color-neutral-100);
    color: var(--sl-color-neutral-1000);
  }

  .option--current,
  .option--current.option--disabled {
    background-color: var(--sl-color-primary-600);
    color: var(--sl-color-neutral-0);
    opacity: 1;
  }

  .option--disabled {
    outline: none;
    opacity: 0.5;
    cursor: not-allowed;
  }

  .option__label {
    flex: 1 1 auto;
    display: inline-block;
    line-height: var(--sl-line-height-dense);
  }

  .option .option__check {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    visibility: hidden;
    padding-inline-end: var(--sl-spacing-2x-small);
  }

  .option--selected .option__check {
    visibility: visible;
  }

  .option__prefix,
  .option__suffix {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
  }

  .option__prefix::slotted(*) {
    margin-inline-end: var(--sl-spacing-x-small);
  }

  .option__suffix::slotted(*) {
    margin-inline-start: var(--sl-spacing-x-small);
  }

  @media (forced-colors: active) {
    :host(:hover:not([aria-disabled='true'])) .option {
      outline: dashed 1px SelectedItem;
      outline-offset: -1px;
    }
  }
`;
var X = class extends N {
  constructor() {
    super(...arguments), this.localize = new Qn(this), this.isInitialized = false, this.current = false, this.selected = false, this.hasHover = false, this.value = "", this.disabled = false;
  }
  connectedCallback() {
    super.connectedCallback(), this.setAttribute("role", "option"), this.setAttribute("aria-selected", "false");
  }
  handleDefaultSlotChange() {
    this.isInitialized ? customElements.whenDefined("sl-select").then(() => {
      let e7 = this.closest("sl-select");
      e7 && e7.handleDefaultSlotChange();
    }) : this.isInitialized = true;
  }
  handleMouseEnter() {
    this.hasHover = true;
  }
  handleMouseLeave() {
    this.hasHover = false;
  }
  handleDisabledChange() {
    this.setAttribute("aria-disabled", this.disabled ? "true" : "false");
  }
  handleSelectedChange() {
    this.setAttribute("aria-selected", this.selected ? "true" : "false");
  }
  handleValueChange() {
    typeof this.value != "string" && (this.value = String(this.value)), this.value.includes(" ") && (console.error("Option values cannot include a space. All spaces have been replaced with underscores.", this), this.value = this.value.replace(/ /g, "_"));
  }
  getTextLabel() {
    let e7 = this.childNodes, t2 = "";
    return [...e7].forEach((e8) => {
      e8.nodeType === Node.ELEMENT_NODE && (e8.hasAttribute("slot") || (t2 += e8.textContent)), e8.nodeType === Node.TEXT_NODE && (t2 += e8.textContent);
    }), t2.trim();
  }
  render() {
    return T`
      <div
        part="base"
        class=${F({
      option: true,
      "option--current": this.current,
      "option--disabled": this.disabled,
      "option--selected": this.selected,
      "option--hover": this.hasHover
    })}
        @mouseenter=${this.handleMouseEnter}
        @mouseleave=${this.handleMouseLeave}
      >
        <sl-icon part="checked-icon" class="option__check" name="check" library="system" aria-hidden="true"></sl-icon>
        <slot part="prefix" name="prefix" class="option__prefix"></slot>
        <slot part="label" class="option__label" @slotchange=${this.handleDefaultSlotChange}></slot>
        <slot part="suffix" name="suffix" class="option__suffix"></slot>
      </div>
    `;
  }
};
X.styles = [k, pa], X.dependencies = {
  "sl-icon": P
}, C([M(".option__label")], X.prototype, "defaultSlot", 2), C([j()], X.prototype, "current", 2), C([j()], X.prototype, "selected", 2), C([j()], X.prototype, "hasHover", 2), C([A({
  reflect: true
})], X.prototype, "value", 2), C([A({
  type: Boolean,
  reflect: true
})], X.prototype, "disabled", 2), C([O("disabled")], X.prototype, "handleDisabledChange", 1), C([O("selected")], X.prototype, "handleSelectedChange", 1), C([O("value")], X.prototype, "handleValueChange", 1), X.define("sl-option");
var ma = class {
  initialValuesJson = "";
  validityCallback = null;
  container = null;
  errorSpans = /* @__PURE__ */ new Map();
  snapshotInitialValues() {
    this.initialValuesJson = JSON.stringify(this.getValues());
  }
  isDirty() {
    return JSON.stringify(this.getValues()) !== this.initialValuesJson;
  }
  onValidityChange(e7) {
    this.validityCallback = e7;
  }
  triggerValidityCheck() {
    this.validityCallback && this.validityCallback(this.isValid());
  }
  setFieldError(e7, t2) {
    let n2 = this.errorSpans.get(e7);
    n2 || (n2 = document.createElement("span"), n2.className = "field-error", e7.parentNode?.insertBefore(n2, e7.nextSibling), this.errorSpans.set(e7, n2)), n2.textContent = t2, "setCustomValidity" in e7 && typeof e7.setCustomValidity == "function" && e7.setCustomValidity(t2);
  }
  clearFieldError(e7) {
    let t2 = this.errorSpans.get(e7);
    t2 && (t2.remove(), this.errorSpans.delete(e7)), "setCustomValidity" in e7 && typeof e7.setCustomValidity == "function" && e7.setCustomValidity("");
  }
  destroy() {
    this.container && (this.container.innerHTML = ""), this.errorSpans.clear(), this.validityCallback = null;
  }
};
var ha = class {
  static validateRequired(e7) {
    return (e7 || "").trim() ? {
      valid: true,
      message: ""
    } : {
      valid: false,
      message: "This field is required."
    };
  }
  static validatePositiveNumber(e7) {
    let t2 = Number(e7);
    return isNaN(t2) || t2 <= 0 ? {
      valid: false,
      message: "Must be a number greater than 0."
    } : {
      valid: true,
      message: ""
    };
  }
  static validateMinLength(e7, t2) {
    return (e7 || "").trim().length < t2 ? {
      valid: false,
      message: `Must be at least ${t2} characters.`
    } : {
      valid: true,
      message: ""
    };
  }
  static validateMaxLength(e7, t2) {
    return (e7 || "").trim().length > t2 ? {
      valid: false,
      message: `Must be at most ${t2} characters.`
    } : {
      valid: true,
      message: ""
    };
  }
  static validateTemplateId(e7) {
    let t2 = (e7 || "").trim();
    return t2 ? t2.startsWith("T-") ? {
      valid: true,
      message: ""
    } : {
      valid: false,
      message: 'Template ID must start with "T-".'
    } : {
      valid: false,
      message: "Template ID is required."
    };
  }
  static validateEnum(e7, t2) {
    return t2.includes(e7) ? {
      valid: true,
      message: ""
    } : {
      valid: false,
      message: "Invalid selection."
    };
  }
  static validateAll(e7) {
    for (let t2 of e7) {
      let e8 = t2.args || [], n2 = t2.validator(t2.value, ...e8);
      if (!n2.valid) return n2;
    }
    return {
      valid: true,
      message: ""
    };
  }
};
var ga = class extends ma {
  input;
  render(e7, t2) {
    this.container = e7;
    let n2 = document.createElement("div");
    n2.className = "form-body", this.input = document.createElement("sl-input"), this.input.label = "Segment Name", this.input.placeholder = "e.g. Inactive Users", this.input.required = true, this.input.helpText = "Define which audience segment enters this workflow", t2 && t2.segmentName && (this.input.value = t2.segmentName), this.input.addEventListener("sl-input", () => {
      this.clearFieldError(this.input), this.triggerValidityCheck();
    }), this.input.addEventListener("sl-invalid", (e8) => {
      e8.preventDefault(), this.setFieldError(this.input, "Segment name is required.");
    }), n2.appendChild(this.input), e7.appendChild(n2), this.snapshotInitialValues(), setTimeout(() => {
      this.input && typeof this.input.focus == "function" && this.input.focus();
    }, 100);
  }
  getValues() {
    return {
      segmentName: (this.input.value || "").trim()
    };
  }
  isValid() {
    return ha.validateRequired(this.getValues().segmentName).valid;
  }
};
var _a = class extends ma {
  durationInput;
  unitSelect;
  render(e7, t2) {
    this.container = e7;
    let n2 = document.createElement("div");
    n2.className = "form-body";
    let r2 = document.createElement("div");
    r2.style.display = "flex", r2.style.gap = "12px", r2.style.alignItems = "flex-end";
    let i2 = document.createElement("div");
    i2.style.flex = "1", this.durationInput = document.createElement("sl-input"), this.durationInput.type = "number", this.durationInput.label = "Duration", this.durationInput.min = "1", this.durationInput.placeholder = "e.g. 2", this.durationInput.required = true, t2?.duration && (this.durationInput.value = t2.duration.toString());
    let a2 = document.createElement("div");
    a2.style.flex = "1", this.unitSelect = document.createElement("sl-select"), this.unitSelect.label = "Unit", this.unitSelect.required = true, this.unitSelect.innerHTML = '\n      <sl-option value="minutes">Minutes</sl-option>\n      <sl-option value="hours">Hours</sl-option>\n      <sl-option value="days">Days</sl-option>\n    ', this.unitSelect.value = t2?.unit || "hours";
    let o2 = () => {
      this.clearFieldError(this.durationInput), this.clearFieldError(this.unitSelect), this.triggerValidityCheck();
    };
    this.durationInput.addEventListener("sl-input", o2), this.unitSelect.addEventListener("sl-change", o2), i2.appendChild(this.durationInput), a2.appendChild(this.unitSelect), r2.appendChild(i2), r2.appendChild(a2), n2.appendChild(r2), e7.appendChild(n2), this.snapshotInitialValues();
  }
  getValues() {
    return {
      duration: Number(this.durationInput.value),
      unit: this.unitSelect.value
    };
  }
  isValid() {
    let e7 = this.getValues();
    return !(!ha.validatePositiveNumber(e7.duration).valid || !e7.unit);
  }
};
var va = class extends ma {
  conditionSelect;
  valueInput;
  render(e7, t2) {
    this.container = e7;
    let n2 = document.createElement("div");
    n2.className = "form-body", this.conditionSelect = document.createElement("sl-select"), this.conditionSelect.label = "Condition", this.conditionSelect.required = true, this.conditionSelect.innerHTML = '\n      <sl-option value="opened_email">Opened Email</sl-option>\n      <sl-option value="purchased">Purchased</sl-option>\n      <sl-option value="clicked_link">Clicked Link</sl-option>\n      <sl-option value="not_purchased">Did Not Purchase</sl-option>\n    ', this.valueInput = document.createElement("sl-input"), this.valueInput.label = "Value", this.valueInput.required = true, t2 && (t2.condition && (this.conditionSelect.value = t2.condition), t2.value && (this.valueInput.value = t2.value));
    let r2 = () => {
      let e8 = {
        opened_email: "e.g. Newsletter_April",
        purchased: "e.g. ProductSKU_001",
        clicked_link: "e.g. https://...",
        not_purchased: "e.g. ProductSKU_001"
      };
      this.valueInput.placeholder = e8[this.conditionSelect.value] || "e.g. Value";
    };
    r2();
    let i2 = () => {
      this.clearFieldError(this.valueInput), this.triggerValidityCheck();
    };
    this.conditionSelect.addEventListener("sl-change", () => {
      r2(), this.valueInput.value = "", i2();
    }), this.valueInput.addEventListener("sl-input", i2), n2.appendChild(this.conditionSelect), n2.appendChild(this.valueInput), e7.appendChild(n2), this.snapshotInitialValues();
  }
  getValues() {
    return {
      condition: this.conditionSelect.value,
      value: (this.valueInput.value || "").trim()
    };
  }
  isValid() {
    let e7 = this.getValues();
    return e7.condition ? ha.validateRequired(e7.value).valid : false;
  }
};
var ya = class extends ma {
  channelSelect;
  templateInput;
  warningAlert;
  render(e7, t2) {
    this.container = e7;
    let n2 = document.createElement("div");
    n2.className = "form-body", this.channelSelect = document.createElement("sl-select"), this.channelSelect.label = "Channel", this.channelSelect.required = true, this.channelSelect.innerHTML = '\n      <sl-option value="email">📧 Email</sl-option>\n      <sl-option value="sms">💬 SMS</sl-option>\n      <sl-option value="whatsapp">📱 WhatsApp</sl-option>\n    ', this.templateInput = document.createElement("sl-input"), this.templateInput.label = "Template ID", this.templateInput.placeholder = "e.g. T-101", this.templateInput.helpText = "Enter the template ID from your campaign library", this.templateInput.required = true, this.warningAlert = document.createElement("sl-alert"), this.warningAlert.variant = "warning", this.warningAlert.innerHTML = '<sl-icon slot="icon" name="exclamation-triangle"></sl-icon> WhatsApp requires pre-approved templates only', this.warningAlert.style.display = "none", t2 && (t2.channel && (this.channelSelect.value = t2.channel), t2.templateId && (this.templateInput.value = t2.templateId));
    let r2 = () => {
      this.clearFieldError(this.templateInput), this.triggerValidityCheck();
    }, i2 = () => {
      this.channelSelect.value === "whatsapp" ? (this.warningAlert.style.display = "block", typeof this.warningAlert.show == "function" && this.warningAlert.show()) : typeof this.warningAlert.hide == "function" ? this.warningAlert.hide() : this.warningAlert.style.display = "none";
    };
    this.channelSelect.addEventListener("sl-change", () => {
      i2(), r2();
    }), this.templateInput.addEventListener("sl-input", r2), n2.appendChild(this.channelSelect), n2.appendChild(this.templateInput), n2.appendChild(this.warningAlert), e7.appendChild(n2), setTimeout(() => i2(), 100), this.snapshotInitialValues();
  }
  getValues() {
    return {
      channel: this.channelSelect.value,
      templateId: (this.templateInput.value || "").trim()
    };
  }
  isValid() {
    let e7 = this.getValues();
    return e7.channel ? ha.validateRequired(e7.templateId).valid : false;
  }
};
var ba = class extends ma {
  conditionInput;
  branchWrapper = null;
  branchInputs = [];
  addBtn;
  render(e7, t2) {
    this.container = e7;
    let n2 = document.createElement("div");
    n2.className = "form-body", this.conditionInput = document.createElement("sl-input"), this.conditionInput.label = "Split Condition", this.conditionInput.placeholder = "e.g. Preferred communication channel", this.conditionInput.required = true, t2?.condition && (this.conditionInput.value = t2.condition);
    let r2 = document.createElement("strong");
    r2.textContent = "Branch Labels", r2.style.fontFamily = "Inter, sans-serif", r2.style.fontSize = "14px", r2.style.display = "block", this.branchWrapper = document.createElement("div"), this.branchWrapper.style.display = "flex", this.branchWrapper.style.flexDirection = "column", this.branchWrapper.style.gap = "8px", n2.appendChild(this.conditionInput), n2.appendChild(r2), n2.appendChild(this.branchWrapper), this.addBtn = document.createElement("sl-button"), this.addBtn.size = "small", this.addBtn.variant = "default", this.addBtn.textContent = "+ Add Branch", n2.appendChild(this.addBtn);
    let i2 = t2?.branches || ["Branch A", "Branch B"];
    for (let e8 = 0; e8 < i2.length; e8++) this.addBranchInput(i2[e8], e8 >= 2);
    this.conditionInput.addEventListener("sl-input", () => this.triggerValidityCheck()), this.addBtn.addEventListener("click", () => {
      this.branchInputs.length < 4 && (this.addBranchInput(`Branch ${String.fromCharCode(65 + this.branchInputs.length)}`, true), this.triggerValidityCheck());
    }), e7.appendChild(n2), this.snapshotInitialValues();
  }
  addBranchInput(e7, t2) {
    if (!this.branchWrapper) return;
    let n2 = document.createElement("div");
    n2.className = "branch-row";
    let r2 = document.createElement("sl-input");
    if (r2.value = e7, r2.style.flex = "1", r2.required = true, r2.addEventListener("sl-input", () => this.triggerValidityCheck()), this.branchInputs.push(r2), n2.appendChild(r2), t2) {
      let e8 = document.createElement("sl-icon-button");
      e8.name = "x", e8.addEventListener("click", () => {
        let e9 = this.branchInputs.indexOf(r2);
        e9 > -1 && this.branchInputs.splice(e9, 1), n2.remove(), this.addBtn.disabled = this.branchInputs.length >= 4, this.triggerValidityCheck();
      }), n2.appendChild(e8);
    }
    this.branchWrapper.appendChild(n2), this.addBtn.disabled = this.branchInputs.length >= 4;
  }
  getValues() {
    return {
      condition: (this.conditionInput.value || "").trim(),
      branches: this.branchInputs.map((e7) => (e7.value || "").trim())
    };
  }
  isValid() {
    let e7 = this.getValues();
    return !ha.validateRequired(e7.condition).valid || e7.branches.length < 2 ? false : e7.branches.every((e8) => ha.validateRequired(e8).valid);
  }
};
var xa = class extends ma {
  labelInput;
  render(e7, t2) {
    this.container = e7;
    let n2 = document.createElement("div");
    n2.className = "form-body";
    let r2 = document.createElement("sl-alert");
    r2.variant = "success", r2.open = true, r2.innerHTML = '<sl-icon slot="icon" name="check2-circle"></sl-icon> This node marks the end of a workflow path.', this.labelInput = document.createElement("sl-input"), this.labelInput.label = "Path Label (optional)", this.labelInput.placeholder = "e.g. Converted Users", t2?.label && t2.label !== "End" && (this.labelInput.value = t2.label), n2.appendChild(r2), n2.appendChild(this.labelInput), e7.appendChild(n2), this.snapshotInitialValues(), setTimeout(() => {
      this.triggerValidityCheck();
    }, 10);
  }
  getValues() {
    return {
      label: (this.labelInput.value || "").trim() || "End"
    };
  }
  isValid() {
    return true;
  }
};
var Sa = class {
  engine;
  shell;
  isOpen = false;
  currentForm = null;
  activeNodeId = null;
  constructor(e7) {
    this.engine = e7, this.shell = new pr(), this.engine.events.on("graph:changed", (e8) => {
      this.isOpen && this.activeNodeId && (e8.graph.nodes.some((e9) => e9.id === this.activeNodeId) || (this.shell.close(), this.isOpen = false, this.activeNodeId = null));
    }), this.engine.events.on("node:deleted", (e8) => {
      this.isOpen && this.activeNodeId === e8.nodeId && (this.shell.close(), this.isOpen = false, this.activeNodeId = null);
    });
  }
  open(e7, t2, n2) {
    this.isOpen && this.shell.close();
    let r2 = {
      audience: ga,
      wait: _a,
      filter: va,
      action: ya,
      split: ba,
      end: xa
    }[t2];
    if (!r2) {
      console.error(`No form registered for node type: ${t2}`);
      return;
    }
    this.currentForm = new r2(), this.activeNodeId = e7, this.shell.open({
      nodeId: e7,
      nodeType: t2,
      existingParams: n2,
      formInstance: this.currentForm,
      onSave: (t3) => {
        let n3 = this.engine.configureNode(e7, t3);
        if (n3 && "valid" in n3 && !n3.valid) {
          let e8 = n3.errors?.[0]?.message || "Unknown validation error.";
          this.shell.showError(e8);
        } else this.isOpen = false, this.shell.close();
      },
      onCancel: () => {
        this.isOpen = false;
      }
    }), this.isOpen = true, this.currentForm.onValidityChange((e8) => {
      this.shell.setSaveEnabled(e8);
    });
  }
  close() {
    this.shell.close(), this.isOpen = false, this.activeNodeId = null;
  }
  destroy() {
    this.shell.destroy();
  }
};
var Ca = ["workflow-id", "readonly", "show-minimap", "show-json-preview", "max-history", "theme"];
function wa(e7) {
  return e7 !== null;
}
function Ta(e7, t2) {
  if (e7 === null) return t2;
  let n2 = parseInt(e7, 10);
  return isNaN(n2) ? t2 : n2;
}
function Ea(e7, t2) {
  return e7 === null || e7.trim() === "" ? t2 : e7;
}
function Da(e7) {
  return {
    workflowId: Ea(e7.getAttribute("workflow-id"), "c1x_default"),
    readonly: wa(e7.getAttribute("readonly")),
    showMinimap: wa(e7.getAttribute("show-minimap")),
    showJsonPreview: wa(e7.getAttribute("show-json-preview")),
    maxHistory: Ta(e7.getAttribute("max-history"), 50),
    theme: Ea(e7.getAttribute("theme"), "light")
  };
}
var Z = {
  CHANGE: "workflow-change",
  NODE_ADDED: "workflow-node-added",
  NODE_CONFIGURED: "workflow-node-configured",
  NODE_DELETED: "workflow-node-deleted",
  EDGE_ADDED: "workflow-edge-added",
  EDGE_DELETED: "workflow-edge-deleted",
  HISTORY_CHANGED: "workflow-history-changed",
  VALIDATION_FAILED: "workflow-validation-failed",
  READY: "workflow-ready",
  DESTROYED: "workflow-destroyed"
};
function Q(e7, t2, n2) {
  let r2 = new CustomEvent(t2, {
    bubbles: true,
    composed: true,
    detail: n2
  });
  e7.dispatchEvent(r2);
}
var $ = {
  colors: {
    orange: "#F97316",
    orangeLight: "#FFF7ED",
    orangeBorder: "#FDBA74",
    white: "#FFFFFF",
    bg: "#F1F3F5",
    canvas: "#F8F9FA",
    border: "#E5E7EB",
    borderDark: "#D1D5DB",
    textPrimary: "#111827",
    textSecondary: "#6B7280",
    textMuted: "#9CA3AF",
    audience: "#F97316",
    wait: "#6366F1",
    filter: "#F59E0B",
    action: "#10B981",
    split: "#8B5CF6",
    end: "#6B7280",
    audienceBg: "#FFF7ED",
    waitBg: "#EEF2FF",
    filterBg: "#FFFBEB",
    actionBg: "#ECFDF5",
    splitBg: "#F5F3FF",
    endBg: "#F9FAFB",
    success: "#10B981",
    error: "#EF4444",
    warning: "#F59E0B"
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "24px",
    xxl: "32px"
  },
  radius: {
    sm: "6px",
    md: "10px",
    lg: "12px",
    xl: "16px",
    full: "9999px"
  },
  shadow: {
    sm: "0 1px 3px rgba(0,0,0,0.08)",
    md: "0 4px 12px rgba(0,0,0,0.10)",
    lg: "0 8px 24px rgba(0,0,0,0.12)",
    node: "0 2px 8px rgba(0,0,0,0.08)",
    nodeHover: "0 4px 16px rgba(0,0,0,0.14)"
  },
  font: {
    family: "'Inter', 'system-ui', sans-serif"
  }
};
function Oa() {
  return `
    :root, :host {
      --c1x-orange: ${$.colors.orange};
      --c1x-orange-light: ${$.colors.orangeLight};
      --c1x-orange-border: ${$.colors.orangeBorder};
      --c1x-white: ${$.colors.white};
      --c1x-bg: ${$.colors.bg};
      --c1x-canvas: ${$.colors.canvas};
      --c1x-border: ${$.colors.border};
      --c1x-border-dark: ${$.colors.borderDark};
      --c1x-text: ${$.colors.textPrimary};
      --c1x-text-secondary: ${$.colors.textSecondary};
      --c1x-text-muted: ${$.colors.textMuted};
      --c1x-shadow-sm: ${$.shadow.sm};
      --c1x-shadow-md: ${$.shadow.md};
      --c1x-shadow-node: ${$.shadow.node};
      --c1x-radius-md: ${$.radius.md};
      --c1x-radius-lg: ${$.radius.lg};
      --c1x-font: ${$.font.family};
    }
  `;
}
var ka = `
${Oa()}

:host {
  display: block;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: var(--c1x-font);
  box-sizing: border-box;
  color: var(--c1x-text);
}

:host([theme="dark"]) {
  --c1x-bg: #151515;
  --c1x-canvas: #1f1f1f;
  --c1x-border: #2b2b2b;
  --c1x-border-dark: #3a3a3a;
  --c1x-text: #f8fafc;
  --c1x-text-secondary: #cbd5e1;
  --c1x-text-muted: #94a3b8;
}

:host([readonly]) .wf-readonly-overlay {
  display: block;
}

* {
  box-sizing: inherit;
}
`;
var Aa = `
.wf-container {
  display: grid;
  grid-template-columns: auto 1fr;
  width: 100%;
  height: 100%;
  background: var(--c1x-bg);
  position: relative;
}

.wf-sidebar-area {
  width: 280px;
  flex-shrink: 0;
  border-right: 1px solid var(--c1x-border);
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  overflow-y: auto;
}

.wf-canvas-area {
  flex: 1;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: var(--c1x-canvas);
}

.wf-canvas-mount {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.wf-json-preview {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 160px;
  background: #1E1E1E;
  color: #D4D4D4;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  overflow-y: auto;
  padding: 12px;
  border-top: 1px solid #333;
  display: none;
  z-index: 5;
}

:host([show-json-preview]) .wf-json-preview {
  display: block;
}

.wf-toolbar {
  position: relative;
  top: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  z-index: 10;
  background: #fff;
  padding: 12px 16px;
  border-radius: 0;
  box-shadow: var(--c1x-shadow-sm);
  border: 1px solid var(--c1x-border);
  border-left: none;
  border-right: none;
}

.wf-toolbar-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wf-toolbar-brand {
  font-size: 14px;
  font-weight: 700;
  color: var(--c1x-text);
  letter-spacing: 0.01em;
}

.wf-toolbar-btn,
.wf-size-btn {
  background: #fff;
  border: 1px solid var(--c1x-border);
  cursor: pointer;
  padding: 6px 10px;
  font-size: 12px;
  font-family: inherit;
  font-weight: 600;
  color: var(--c1x-text);
  border-radius: 8px;
  transition: background 0.2s, border-color 0.2s;
}

.wf-toolbar-btn:hover:not(:disabled),
.wf-size-btn:hover:not(:disabled) {
  background: #fff7ed;
  border-color: #fdba74;
}

.wf-size-group {
  display: inline-flex;
  background: #f8fafc;
  border: 1px solid var(--c1x-border);
  border-radius: 8px;
  padding: 2px;
}

.wf-size-btn.is-active {
  background: #f97316;
  border-color: #f97316;
  color: #fff;
}

.wf-toolbar-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.wf-sidebar {
  width: 280px;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  border-right: 1px solid var(--c1x-border);
  transition: width 0.25s ease;
}

.wf-sidebar.is-collapsed {
  width: 64px;
}

.wf-sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 12px;
  border-bottom: 1px solid var(--c1x-border);
}

.wf-sidebar-title {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--c1x-text-secondary);
  font-weight: 700;
}

.wf-sidebar-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wf-sidebar-subtitle {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 500;
}

.wf-sidebar-toggle {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--c1x-border);
  background: #fff;
  cursor: pointer;
}

.wf-sidebar-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  overflow-y: auto;
}

.wf-palette-item {
  position: relative;
  overflow: hidden;
}

.wf-palette-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  opacity: 0;
  transition: opacity 0.12s ease;
  background: rgba(17, 24, 39, 0.2);
}

.wf-palette-item:hover::before {
  opacity: 1;
}

.wf-palette-item:hover .wf-drag-handle {
  opacity: 1;
}

.wf-palette-audience::before { background: #f97316; }
.wf-palette-wait::before { background: #6366f1; }
.wf-palette-filter::before { background: #f59e0b; }
.wf-palette-action::before { background: #10b981; }
.wf-palette-split::before { background: #8b5cf6; }
.wf-palette-end::before { background: #6b7280; }

.wf-sidebar.is-collapsed .wf-sidebar-title,
.wf-sidebar.is-collapsed .wf-sidebar-subtitle,
.wf-sidebar.is-collapsed .wf-palette-label,
.wf-sidebar.is-collapsed .wf-palette-subtitle {
  display: none;
}

:host([theme="dark"]) .wf-toolbar,
:host([theme="dark"]) .wf-sidebar,
:host([theme="dark"]) .wf-sidebar-area {
  background: #101317;
}

:host([theme="dark"]) .wf-toolbar-btn,
:host([theme="dark"]) .wf-size-btn,
:host([theme="dark"]) .wf-sidebar-toggle {
  background: #182029;
  color: var(--c1x-text);
  border-color: var(--c1x-border-dark);
}

:host([theme="dark"]) .wf-palette-item {
  border-color: var(--c1x-border-dark) !important;
}

.wf-readonly-overlay {
  position: absolute;
  inset: 0;
  z-index: 100;
  cursor: not-allowed;
  display: none;
  background: rgba(255, 255, 255, 0.1);
}

/* Shoelace Modal Shell Mount */
.wf-modal-mount {
  /* Modals are appended to document.body, but we keep this incase we shadow-root inject them later */
  display: none; 
}
`;
function ja(e7) {
  e7.prototype.getWorkflow = function() {
    return !this._isInitialized || !this._engine ? "{}" : this._engine.exportJSON();
  }, e7.prototype.loadWorkflow = function(e8) {
    if (!this._isInitialized || !this._engine) return false;
    try {
      let t2 = this._engine.importJSON(e8);
      return t2.valid ? true : (this._engine.events.emit("validation:failed", {
        errors: t2.errors
      }), false);
    } catch (e9) {
      return console.error("Failed to load workflow:", e9), false;
    }
  }, e7.prototype.validateWorkflow = function() {
    if (!this._isInitialized || !this._engine) return {
      valid: false,
      errors: [{
        code: "ENGINE_NOT_READY",
        nodeId: "system",
        message: "Engine not initialized"
      }]
    };
    let e8 = this._engine.validate();
    return e8.valid || this._engine.events.emit("validation:failed", {
      errors: e8.errors
    }), e8;
  }, e7.prototype.undo = function() {
    !this._isInitialized || !this._engine || this._engine.undo();
  }, e7.prototype.redo = function() {
    !this._isInitialized || !this._engine || this._engine.redo();
  }, e7.prototype.clearWorkflow = function() {
    if (!this._isInitialized || !this._engine) return;
    let e8 = document.createElement("sl-dialog");
    e8.label = "Clear Workflow";
    let t2 = document.createElement("p");
    t2.textContent = "This will clear all nodes and connections. This action cannot be undone.", e8.appendChild(t2);
    let n2 = document.createElement("div");
    n2.slot = "footer";
    let r2 = document.createElement("sl-button");
    r2.variant = "default", r2.textContent = "Cancel";
    let i2 = document.createElement("sl-button");
    i2.variant = "danger", i2.textContent = "Clear", n2.appendChild(r2), n2.appendChild(i2), e8.appendChild(n2), (this._shadowRoot || this.shadowRoot).appendChild(e8), r2.addEventListener("click", () => {
      e8.hide();
    }), i2.addEventListener("click", () => {
      this._engine.clear(), e8.hide();
    }), e8.addEventListener("sl-after-hide", () => {
      e8.remove();
    }), e8.show();
  }, e7.prototype.fitToScreen = function() {
    !this._isInitialized || !this._renderer || this._renderer.fitToScreen();
  }, e7.prototype.setReadOnly = function(e8) {
    if (!this._isInitialized || !this._renderer) return;
    this._renderer.setReadOnly(e8);
    let t2 = this._shadowRoot.querySelector(".wf-readonly-overlay");
    t2 && (t2.style.display = e8 ? "block" : "none");
    let n2 = this._shadowRoot.querySelector(".wf-toolbar");
    n2 && n2.querySelectorAll("button").forEach((t3) => {
      t3.classList.contains("wf-export-btn") || (t3.disabled = e8);
    });
  };
}
var Ma = class extends HTMLElement {
  static get observedAttributes() {
    return Ca;
  }
  getWorkflow() {
    throw Error("Method not implemented.");
  }
  loadWorkflow(e7) {
    throw Error("Method not implemented.");
  }
  validateWorkflow() {
    throw Error("Method not implemented.");
  }
  undo() {
    throw Error("Method not implemented.");
  }
  redo() {
    throw Error("Method not implemented.");
  }
  clearWorkflow() {
    throw Error("Method not implemented.");
  }
  fitToScreen() {
    throw Error("Method not implemented.");
  }
  setReadOnly(e7) {
    throw Error("Method not implemented.");
  }
  _shadowRoot;
  _engine = null;
  _renderer = null;
  _modalManager = null;
  _isInitialized = false;
  _config;
  undoBtn;
  redoBtn;
  sizeButtons = [];
  constructor() {
    super(), this._shadowRoot = this.attachShadow({
      mode: "open"
    }), this._isInitialized = false;
  }
  connectedCallback() {
    if (this._isInitialized) return;
    this._config = Da(this);
    let e7 = document.createElement("style");
    e7.textContent = ka + Aa, this._shadowRoot.appendChild(e7);
    let t2 = document.createElement("div");
    t2.className = "wf-container";
    let n2 = document.createElement("div");
    n2.className = "wf-canvas-area";
    let r2 = this.buildToolbar();
    n2.appendChild(r2);
    let i2 = document.createElement("div");
    i2.className = "wf-canvas-mount", n2.appendChild(i2);
    let a2 = document.createElement("div");
    a2.className = "wf-json-preview", this._config.showJsonPreview && (a2.style.display = "block");
    let o2 = document.createElement("div");
    o2.className = "wf-readonly-overlay", n2.appendChild(o2), t2.appendChild(n2), this._shadowRoot.appendChild(t2), this._shadowRoot.appendChild(a2), this._engine = new y({
      workflowId: this._config.workflowId,
      maxHistory: this._config.maxHistory
    }), this._modalManager = new Sa(this._engine), this._renderer = new S(i2, this._engine, (e8, t3, n3) => {
      this._modalManager?.open(e8, t3, n3);
    }), this.wireEngineEvents(a2), this._config.readonly && this.setReadOnly(true), this._isInitialized = true, Q(this, Z.READY, {});
  }
  disconnectedCallback() {
    this._isInitialized && (this._modalManager?.destroy(), this._renderer?.destroy(), this._engine?.destroy(), this._shadowRoot.innerHTML = "", this._engine = null, this._renderer = null, this._modalManager = null, this._isInitialized = false, Q(this, Z.DESTROYED, {}));
  }
  attributeChangedCallback(e7, t2, n2) {
    if (this._isInitialized && t2 !== n2) switch (e7) {
      case "readonly":
        this.setReadOnly(n2 !== null);
        break;
      case "show-json-preview":
        let t3 = this._shadowRoot.querySelector(".wf-json-preview");
        t3 && (t3.style.display = n2 === null ? "none" : "block");
        break;
      case "show-minimap":
        console.info("[C1X] show-minimap attribute received:", n2 !== null);
        break;
      case "theme":
        break;
      case "workflow-id":
      case "max-history":
        console.warn(`Attribute ${e7} cannot be changed after initialization.`);
        break;
    }
  }
  buildToolbar() {
    let e7 = document.createElement("div");
    e7.className = "wf-toolbar";
    let t2 = document.createElement("div");
    t2.className = "wf-toolbar-group";
    let n2 = document.createElement("div");
    n2.className = "wf-toolbar-brand", n2.textContent = "Workflow Canvas", t2.appendChild(n2);
    let r2 = document.createElement("div");
    r2.className = "wf-toolbar-group", this.undoBtn = document.createElement("button"), this.undoBtn.className = "wf-toolbar-btn", this.undoBtn.textContent = "Undo", this.undoBtn.disabled = true, this.undoBtn.onclick = () => this.undo(), r2.appendChild(this.undoBtn), this.redoBtn = document.createElement("button"), this.redoBtn.className = "wf-toolbar-btn", this.redoBtn.textContent = "Redo", this.redoBtn.disabled = true, this.redoBtn.onclick = () => this.redo(), r2.appendChild(this.redoBtn), t2.appendChild(r2);
    let i2 = document.createElement("div");
    i2.className = "wf-toolbar-group";
    let a2 = document.createElement("button");
    a2.className = "wf-toolbar-btn", a2.textContent = "Fit", a2.onclick = () => this.fitToScreen(), i2.appendChild(a2);
    let o2 = document.createElement("button");
    o2.className = "wf-toolbar-btn", o2.textContent = "Validate", o2.onclick = () => this.validateWorkflow(), i2.appendChild(o2);
    let s2 = document.createElement("button");
    s2.className = "wf-toolbar-btn", s2.textContent = "Clear", s2.onclick = () => this.clearWorkflow(), i2.appendChild(s2);
    let c2 = document.createElement("div");
    c2.className = "wf-toolbar-group";
    let l2 = document.createElement("button");
    l2.className = "wf-toolbar-btn wf-export-btn", l2.textContent = "Export", l2.onclick = () => {
      let e8 = this.getWorkflow();
      navigator.clipboard.writeText(e8).then(() => {
        let e9 = l2.textContent;
        l2.textContent = "Copied!", setTimeout(() => l2.textContent = e9, 2e3);
      });
    }, c2.appendChild(l2);
    let u2 = document.createElement("div");
    return u2.className = "wf-size-group", ["SM", "MD", "LG"].forEach((e8, t3) => {
      let n3 = document.createElement("button");
      n3.className = "wf-size-btn", n3.type = "button", n3.textContent = e8, t3 === 1 && n3.classList.add("is-active"), n3.onclick = () => {
        this.sizeButtons.forEach((e9) => e9.classList.remove("is-active")), n3.classList.add("is-active");
      }, this.sizeButtons.push(n3), u2.appendChild(n3);
    }), c2.appendChild(u2), e7.appendChild(t2), e7.appendChild(i2), e7.appendChild(c2), e7;
  }
  wireEngineEvents(e7) {
    this._engine && (this._engine.events.on("node:added", (e8) => {
      Q(this, Z.NODE_ADDED, e8);
    }), this._engine.events.on("node:configured", (t2) => {
      Q(this, Z.NODE_CONFIGURED, t2), this.dispatchChangeEvent(e7);
    }), this._engine.events.on("node:deleted", (t2) => {
      Q(this, Z.NODE_DELETED, t2), this.dispatchChangeEvent(e7);
    }), this._engine.events.on("edge:added", (t2) => {
      Q(this, Z.EDGE_ADDED, {
        edge: t2.edge
      }), this.dispatchChangeEvent(e7);
    }), this._engine.events.on("edge:deleted", (t2) => {
      Q(this, Z.EDGE_DELETED, {
        edgeId: t2.edgeId
      }), this.dispatchChangeEvent(e7);
    }), this._engine.events.on("validation:failed", (e8) => {
      Q(this, Z.VALIDATION_FAILED, e8);
    }), this._engine.events.on("history:changed", (t2) => {
      this.undoBtn.disabled = !t2.canUndo, this.redoBtn.disabled = !t2.canRedo, Q(this, Z.HISTORY_CHANGED, t2), this.dispatchChangeEvent(e7);
    }), this._engine.events.on("graph:loaded", () => {
      this.dispatchChangeEvent(e7);
    }));
  }
  dispatchChangeEvent(e7) {
    this._engine && setTimeout(() => {
      if (!this._engine) return;
      let t2 = this._engine.exportJSON(), n2 = this._engine.getGraph();
      this._config.showJsonPreview && (e7.innerHTML = `<pre>${JSON.stringify(JSON.parse(t2), null, 2)}</pre>`), Q(this, Z.CHANGE, {
        workflowId: n2.workflowId,
        graph: n2,
        json: t2
      });
    }, 0);
  }
};
ja(Ma), typeof window < "u" && typeof customElements < "u" && (customElements.get("c1x-workflow-builder") || customElements.define("c1x-workflow-builder", Ma));
export {
  Z as WF_EVENTS,
  Ma as WorkflowBuilderElement
};
//# sourceMappingURL=c1x-workflow-builder.js.map

import { describe, expect, test } from "vitest";
import { WorkflowEngine } from "./workflow-engine";

describe("WorkflowEngine clear history behavior", () => {
  test("clear should be undoable", () => {
    const engine = new WorkflowEngine({ workflowId: "wf-test" });

    engine.addNode("audience", { x: 10, y: 20 });
    expect(engine.getGraph().nodes).toHaveLength(1);

    engine.clear();
    expect(engine.getGraph().nodes).toHaveLength(0);

    engine.undo();
    expect(engine.getGraph().nodes).toHaveLength(1);

    engine.redo();
    expect(engine.getGraph().nodes).toHaveLength(0);

    engine.destroy();
  });
});

describe("WorkflowEngine node configuration", () => {
  test("configureNode should allow transitioning an unconfigured node", () => {
    const engine = new WorkflowEngine({ workflowId: "wf-config" });

    const node = engine.addNode("wait", { x: 20, y: 30 });
    const result = engine.configureNode(node.id, {
      duration: 2,
      unit: "days",
    });

    expect(result.valid).toBe(true);

    const saved = engine.getGraph().nodes.find((n) => n.id === node.id);
    expect(saved?.status).toBe("CONFIGURED");
    expect((saved?.params as any)?.duration).toBe(2);
    expect((saved?.params as any)?.unit).toBe("days");

    engine.destroy();
  });
});

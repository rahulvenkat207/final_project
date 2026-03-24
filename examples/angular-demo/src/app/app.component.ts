import { Component, ViewChild } from "@angular/core";
import { WorkflowBuilderComponent } from "./workflow-builder/workflow-builder.component";

type ValidationError = { code?: string; message: string; nodeId?: string };

type ValidationResult = { valid: boolean; errors: ValidationError[] };

@Component({
  selector: "app-root",
  standalone: false,
  templateUrl: "./app.component.html",
  styleUrls: ["./app.component.css"],
})
export class AppComponent {
  @ViewChild("builder", { static: true })
  builder!: WorkflowBuilderComponent;

  workflowJson = "{}";
  canUndo = false;
  canRedo = false;
  activeTab: "json" | "validation" = "validation";
  validationResult: ValidationResult | null = null;
  isReady = false;
  panelOpen = false;
  toastMessage: string | null = null;

  onWorkflowChange(detail: { json: string }): void {
    this.workflowJson = detail.json;
  }

  onHistoryChanged(detail: { canUndo: boolean; canRedo: boolean }): void {
    this.canUndo = detail.canUndo;
    this.canRedo = detail.canRedo;
  }

  onValidationFailed(errors: ValidationError[]): void {
    this.validationResult = { valid: false, errors };
    this.activeTab = "validation";
  }

  onValidate(): void {
    this.validationResult = this.builder.validate();
    this.activeTab = "validation";
  }

  onReady(): void {
    this.isReady = true;
  }

  onLoadSample(): void {
    this.builder.loadSample();
  }

  async onExport(): Promise<void> {
    await navigator.clipboard.writeText(this.builder.getWorkflow());
    this.toastMessage = "JSON copied to clipboard";
    window.setTimeout(() => {
      this.toastMessage = null;
    }, 1800);
  }
}

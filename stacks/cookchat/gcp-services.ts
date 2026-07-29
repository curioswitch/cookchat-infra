import { ProjectService } from "@cdktn/provider-google/lib/project-service/index.js";
import { Construct } from "constructs";

export interface GcpServicesConfig {
  project: string;
}

export class GcpServices extends Construct {
  public readonly apiKeys: ProjectService;
  public readonly cloudTasks: ProjectService;
  public readonly firebaseRules: ProjectService;
  public readonly firebaseStorage: ProjectService;

  constructor(scope: Construct, config: GcpServicesConfig) {
    super(scope, "gcp-services");

    new ProjectService(this, "aiplatform", {
      project: config.project,
      service: "aiplatform.googleapis.com",
    });

    this.apiKeys = new ProjectService(this, "apikeys", {
      project: config.project,
      service: "apikeys.googleapis.com",
    });

    this.cloudTasks = new ProjectService(this, "cloud-tasks", {
      project: config.project,
      service: "cloudtasks.googleapis.com",
    });

    this.firebaseRules = new ProjectService(this, "firebase-rules", {
      project: config.project,
      service: "firebaserules.googleapis.com",
    });

    this.firebaseStorage = new ProjectService(this, "firebase-storage", {
      project: config.project,
      service: "firebasestorage.googleapis.com",
    });

    new ProjectService(this, "generativelanguage", {
      project: config.project,
      service: "generativelanguage.googleapis.com",
    });
  }
}

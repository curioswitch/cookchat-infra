import { FirebaserulesRelease } from "@cdktn/provider-google/lib/firebaserules-release/index.js";
import { FirebaserulesRuleset } from "@cdktn/provider-google/lib/firebaserules-ruleset/index.js";
import { StorageBucket } from "@cdktn/provider-google/lib/storage-bucket/index.js";
import { StorageBucketIamMember } from "@cdktn/provider-google/lib/storage-bucket-iam-member/index.js";
import { GoogleFirebaseStorageBucket } from "@cdktn/provider-google-beta/lib/google-firebase-storage-bucket/index.js";
import type { CurioStack } from "@curioswitch/cdktn-constructs";
import { Construct } from "constructs";

import type { GcpServices } from "./gcp-services.js";

export interface StorageConfig {
  curiostack: CurioStack;
  gcpServices: GcpServices;
}

export class Storage extends Construct {
  public readonly files: StorageBucket;
  public readonly publicFiles: StorageBucket;

  constructor(scope: Construct, config: StorageConfig) {
    super(scope, "storage");

    this.publicFiles = new StorageBucket(this, "public", {
      name: `${config.curiostack.project}-public`,
      location: config.curiostack.location.toUpperCase(),
    });

    this.files = new StorageBucket(this, "files", {
      name: `${config.curiostack.project}-files`,
      location: config.curiostack.location.toUpperCase(),
      uniformBucketLevelAccess: true,
    });

    const firebaseFiles = new GoogleFirebaseStorageBucket(
      this,
      "firebase-files",
      {
        bucketId: this.files.name,
        dependsOn: [config.gcpServices.firebaseStorage],
        provider: config.curiostack.config.googleBeta,
      },
    );

    const filesRules = new FirebaserulesRuleset(this, "files-rules", {
      source: {
        files: [
          {
            name: "storage.rules",
            content: `rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{uid}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
`,
          },
        ],
      },
      dependsOn: [firebaseFiles, config.gcpServices.firebaseRules],
    });

    new FirebaserulesRelease(this, "files-rules-release", {
      name: `firebase.storage/${this.files.name}`,
      rulesetName: `projects/${config.curiostack.project}/rulesets/${filesRules.name}`,
    });

    new StorageBucketIamMember(this, "public-allusers", {
      bucket: this.publicFiles.name,
      role: "roles/storage.objectViewer",
      member: "allUsers",
    });
  }
}

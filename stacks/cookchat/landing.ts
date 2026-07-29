import { GoogleFirebaseHostingCustomDomain } from "@cdktn/provider-google-beta/lib/google-firebase-hosting-custom-domain/index.js";
import { GoogleFirebaseHostingSite } from "@cdktn/provider-google-beta/lib/google-firebase-hosting-site/index.js";
import { GoogleFirebaseWebApp } from "@cdktn/provider-google-beta/lib/google-firebase-web-app/index.js";
import type { CurioStack } from "@curioswitch/cdktn-constructs";
import { TerraformOutput, type TerraformProvider } from "cdktn";
import { Construct } from "constructs";

export interface LandingConfig {
  curiostack: CurioStack;

  googleBeta: TerraformProvider;
}

export class Landing extends Construct {
  constructor(scope: Construct, config: LandingConfig) {
    super(scope, "landing");

    const webApp = new GoogleFirebaseWebApp(this, "app", {
      displayName: "COOPii Landing",
      provider: config.googleBeta,
    });

    const site = new GoogleFirebaseHostingSite(this, "site", {
      appId: webApp.appId,
      siteId: "cookchat-dev-landing",
      provider: config.googleBeta,
    });

    const domain = new GoogleFirebaseHostingCustomDomain(this, "domain", {
      siteId: site.siteId,
      customDomain: `about.${config.curiostack.config.domain}`,
      provider: config.googleBeta,
    });

    new TerraformOutput(this, "landing-domain-dns-updates", {
      value: domain.requiredDnsUpdates,
    });
  }
}

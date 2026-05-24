export type AutomationEngine = 'puppeteer' | 'playwright';

export interface AutomationProfile {
  profileId: string;
  engine: AutomationEngine;
  launchCommand: string;
  notes?: string;
}

export class BrowserAutomationService {
  buildSession(profileId: string, engine: AutomationEngine, launchCommand: string, notes?: string): AutomationProfile {
    return {
      profileId,
      engine,
      launchCommand,
      notes,
    };
  }
}

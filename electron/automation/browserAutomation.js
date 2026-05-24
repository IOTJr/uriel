class BrowserAutomationService {
  buildSession(profileId, engine, launchCommand, notes) {
    return {
      profileId,
      engine,
      launchCommand,
      notes,
    };
  }
}

module.exports = { BrowserAutomationService };

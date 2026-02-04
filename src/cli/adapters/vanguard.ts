/**
 * Vanguard platform adapter
 */

export class VanguardAdapter {
  normalizeInput(rawInput: any): any {
    return {
      sessionId: rawInput.sessionId || rawInput.content_session_id,
      contentSessionId: rawInput.sessionId || rawInput.content_session_id,
      cwd: rawInput.cwd || process.cwd(),
      toolName: rawInput.toolName,
      toolInput: rawInput.toolInput,
      toolResponse: rawInput.toolResponse,
      promptNumber: rawInput.promptNumber
    };
  }

  formatOutput(result: any): any {
    return {
      continue: true,
      suppressOutput: true,
      ...result
    };
  }
}

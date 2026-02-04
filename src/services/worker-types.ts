/**
 * Worker service type definitions
 */

export interface PendingMessage {
  type: 'observation' | 'summarize';
  tool_name?: string;
  tool_input?: any;
  tool_response?: any;
  cwd?: string;
  last_user_message?: string;
  last_assistant_message?: string;
  prompt_number?: number;
}

// Centralized ProcessEvents domain types
export interface ProcessEvent {
  id: string;
  processId: string;
  type: string;
  timestamp: string;
  status: string;
  [key: string]: any;
}

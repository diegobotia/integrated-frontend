// Centralized RadicationProcess domain types
export interface RadicationProcess {
  id: string;
  arlName: string;
  startDate: string;
  endDate?: string;
  status: string;
  [key: string]: any;
}

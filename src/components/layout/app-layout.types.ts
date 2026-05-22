export type NotifType = "error" | "warning" | "success" | "info";

export interface Notification {
  id: string;
  type: NotifType;
  title: string;
  desc: string;
  time: string;
  read: boolean;
}

export interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  footer?: React.ReactNode;
}

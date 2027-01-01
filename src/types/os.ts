import { LucideIcon } from 'lucide-react';

export type AppId = string;

export interface AppMetadata {
  id: AppId;
  name: string;
  icon: LucideIcon | string;
  component: React.ComponentType;
  defaultSize?: { width: number; height: number };
  isPinned?: boolean;
}

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

export interface OSConfig {
  name: string;
  wallpaper: string;
  theme: 'light' | 'dark';
  accentColor: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'visitor' | 'bot';
  senderName?: string;
  timestamp: Date;
  status?: 'sending' | 'sent' | 'error';
}

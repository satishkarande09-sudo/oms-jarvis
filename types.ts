
export interface SystemLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: GroundingSource[];
}

export enum JarvisMode {
  NORMAL = 'NORMAL',
  STEALTH = 'STEALTH',
  SENTRY = 'SENTRY',
  COMBAT = 'COMBAT'
}

export interface SystemStats {
  cpu: number;
  ram: number;
  gpu: number;
  network: number;
  temp: number;
}

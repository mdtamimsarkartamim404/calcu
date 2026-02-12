
export interface Driver {
  id: string;
  name: string;
  truckNumber: string;
  tareWeight: number; // in kg
  avatar?: string; // base64
}

export interface HistoryRecord {
  id: string;
  serialNumber: string;
  timestamp: number;
  driverName: string;
  truckNumber: string;
  grossWeight: number;
  tareWeight: number;
  netWeight: number;
  monWeight: number;
  calculation?: string; // The mathematical expression used
}

export interface AppSettings {
  pinEnabled: boolean;
  pin: string;
  isDarkMode: boolean;
  language: 'en' | 'bn';
}

export type AppTab = 'calc' | 'drivers' | 'history' | 'setup';

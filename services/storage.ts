
import { Driver, HistoryRecord, AppSettings } from '../types';
import { DEFAULT_DRIVERS, INITIAL_SETTINGS } from '../constants';

const KEYS = {
  DRIVERS: 'wm_drivers',
  HISTORY: 'wm_history',
  SETTINGS: 'wm_settings',
  LOCKED: 'wm_is_locked'
};

export const storageService = {
  getDrivers: (): Driver[] => {
    const data = localStorage.getItem(KEYS.DRIVERS);
    if (!data) {
      localStorage.setItem(KEYS.DRIVERS, JSON.stringify(DEFAULT_DRIVERS));
      return DEFAULT_DRIVERS;
    }
    return JSON.parse(data);
  },

  saveDrivers: (drivers: Driver[]) => {
    localStorage.setItem(KEYS.DRIVERS, JSON.stringify(drivers));
  },

  getHistory: (): HistoryRecord[] => {
    const data = localStorage.getItem(KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  },

  saveHistory: (history: HistoryRecord[]) => {
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(history));
  },

  addHistoryRecord: (record: HistoryRecord) => {
    const history = storageService.getHistory();
    history.unshift(record); // Add to beginning
    storageService.saveHistory(history);
  },

  getSettings: (): AppSettings => {
    const data = localStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : INITIAL_SETTINGS;
  },

  saveSettings: (settings: AppSettings) => {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  exportAllData: () => {
    const data = {
      drivers: storageService.getDrivers(),
      history: storageService.getHistory(),
      settings: storageService.getSettings()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weight_manager_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importData: (jsonData: string) => {
    try {
      const data = JSON.parse(jsonData);
      if (data.drivers) storageService.saveDrivers(data.drivers);
      if (data.history) storageService.saveHistory(data.history);
      if (data.settings) storageService.saveSettings(data.settings);
      return true;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  },

  factoryReset: () => {
    localStorage.clear();
    window.location.reload();
  }
};

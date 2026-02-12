
import React, { useState, useEffect } from 'react';
import { AppTab, Driver, HistoryRecord, AppSettings } from './types';
import { storageService } from './services/storage';
import CalculatorTab from './components/CalculatorTab';
import DriversTab from './components/DriversTab';
import HistoryTab from './components/HistoryTab';
import SetupTab from './components/SetupTab';
import PinLock from './components/PinLock';
import { Calculator, Users, History, Settings } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('calc');
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings>(storageService.getSettings());
  const [isLocked, setIsLocked] = useState(false);

  // Initialize data on mount
  useEffect(() => {
    setDrivers(storageService.getDrivers());
    setHistory(storageService.getHistory());
    
    // Check PIN lock
    if (settings.pinEnabled) {
      setIsLocked(true);
    }
  }, []);

  // Update theme
  useEffect(() => {
    if (settings.isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      document.body.style.backgroundColor = '#111827';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      document.body.style.backgroundColor = '#f9fafb';
    }
  }, [settings.isDarkMode]);

  const handleUpdateDrivers = (newDrivers: Driver[]) => {
    setDrivers([...newDrivers]);
    storageService.saveDrivers(newDrivers);
  };

  const handleSaveRecord = (record: HistoryRecord) => {
    const updatedHistory = [record, ...history];
    setHistory(updatedHistory);
    storageService.saveHistory(updatedHistory);
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    storageService.saveSettings(newSettings);
  };

  if (isLocked) {
    return <PinLock correctPin={settings.pin} onUnlocked={() => setIsLocked(false)} />;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'calc': return <CalculatorTab drivers={drivers} onSave={handleSaveRecord} />;
      case 'drivers': return <DriversTab drivers={drivers} onUpdate={handleUpdateDrivers} />;
      case 'history': return <HistoryTab history={history} />;
      case 'setup': return <SetupTab settings={settings} onUpdate={handleUpdateSettings} />;
      default: return null;
    }
  };

  const tabs = [
    { id: 'calc', icon: Calculator, label: settings.language === 'bn' ? 'ক্যালক' : 'Calc' },
    { id: 'drivers', icon: Users, label: settings.language === 'bn' ? 'ড্রাইভার' : 'Drivers' },
    { id: 'history', icon: History, label: settings.language === 'bn' ? 'ইতিহাস' : 'History' },
    { id: 'setup', icon: Settings, label: settings.language === 'bn' ? 'সেটআপ' : 'Setup' },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-blue-200 dark:selection:bg-blue-800 transition-colors duration-300">
      <header className="p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center sticky top-0 z-10 print:hidden">
        <h1 className="text-xl font-black tracking-tight dark:text-white flex items-center gap-2">
          <span className="bg-blue-600 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">W</span>
          WeightManager
        </h1>
        <div className="text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full border border-emerald-100 dark:border-emerald-800/30">
          OFFLINE SECURE
        </div>
      </header>

      <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
        {renderTabContent()}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-t border-gray-100 dark:border-gray-800 flex justify-around items-center px-4 py-2 pb-safe-area-inset z-50 print:hidden">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AppTab)}
              className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all relative ${isActive ? 'text-blue-600' : 'text-gray-400'}`}
            >
              {isActive && (
                <div className="absolute -top-1 w-10 h-1 bg-blue-600 rounded-full" />
              )}
              <Icon className={`w-6 h-6 ${isActive ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] font-bold uppercase tracking-wider">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <style>{`
        .pb-safe-area-inset {
          padding-bottom: env(safe-area-inset-bottom, 1rem);
        }
        @media print {
          body { background: white !important; }
          .min-h-screen { height: auto !important; }
          main { background: white !important; padding: 0 !important; }
        }
      `}</style>
    </div>
  );
};

export default App;


import React, { useState } from 'react';
import { AppSettings } from '../types';
import { storageService } from '../services/storage';
import { 
  Shield, 
  Moon, 
  Sun, 
  Database, 
  RefreshCcw, 
  Trash2, 
  ChevronRight, 
  Key,
  Globe
} from 'lucide-react';

interface SetupTabProps {
  settings: AppSettings;
  onUpdate: (settings: AppSettings) => void;
}

const SetupTab: React.FC<SetupTabProps> = ({ settings, onUpdate }) => {
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [newPin, setNewPin] = useState('');

  const togglePin = () => {
    if (!settings.pinEnabled) {
      setShowPinDialog(true);
    } else {
      onUpdate({ ...settings, pinEnabled: false });
    }
  };

  const savePin = () => {
    if (newPin.length === 4) {
      onUpdate({ ...settings, pinEnabled: true, pin: newPin });
      setShowPinDialog(false);
      setNewPin('');
    }
  };

  const handleBackup = () => {
    storageService.exportAllData();
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const ok = storageService.importData(ev.target?.result as string);
        if (ok) window.location.reload();
        else alert('Failed to restore data.');
      };
      reader.readAsText(file);
    }
  };

  const handleReset = () => {
    if (confirm('DANGER: This will delete ALL data including history and drivers. Proceed?')) {
      storageService.factoryReset();
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto pb-24 space-y-6">
      <h2 className="text-3xl font-black dark:text-white mb-8">Settings</h2>

      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {/* Appearance */}
        <div className="p-5 flex items-center justify-between border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
              {settings.isDarkMode ? <Moon className="w-5 h-5 text-blue-600 dark:text-blue-400" /> : <Sun className="w-5 h-5 text-orange-600" />}
            </div>
            <div>
              <p className="font-bold dark:text-white">Dark Mode</p>
              <p className="text-xs text-gray-500">Enable dark user interface</p>
            </div>
          </div>
          <button 
            onClick={() => onUpdate({ ...settings, isDarkMode: !settings.isDarkMode })}
            className={`w-12 h-6 rounded-full transition-colors relative ${settings.isDarkMode ? 'bg-blue-600' : 'bg-gray-200'}`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.isDarkMode ? 'right-1' : 'left-1'}`} />
          </button>
        </div>

        {/* Security */}
        <div className="p-5 flex items-center justify-between border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-xl">
              <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="font-bold dark:text-white">PIN Lock</p>
              <p className="text-xs text-gray-500">Require code on startup</p>
            </div>
          </div>
          <button 
            onClick={togglePin}
            className={`w-12 h-6 rounded-full transition-colors relative ${settings.pinEnabled ? 'bg-purple-600' : 'bg-gray-200'}`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.pinEnabled ? 'right-1' : 'left-1'}`} />
          </button>
        </div>

        {/* Language */}
        <div className="p-5 flex items-center justify-between border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl">
              <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="font-bold dark:text-white">Language</p>
              <p className="text-xs text-gray-500">App interface language</p>
            </div>
          </div>
          <select 
            value={settings.language}
            onChange={(e) => onUpdate({ ...settings, language: e.target.value as 'en' | 'bn' })}
            className="bg-transparent font-bold text-blue-600 dark:text-blue-400 outline-none"
          >
            <option value="en">English</option>
            <option value="bn">বাংলা</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="px-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Data Management</h3>
        
        <button onClick={handleBackup} className="w-full p-5 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <Database className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <div className="text-left">
              <p className="font-bold dark:text-white">Backup Data</p>
              <p className="text-xs text-gray-500">Export everything to JSON</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-300 group-hover:translate-x-1 transition-transform" />
        </button>

        <label className="w-full p-5 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <RefreshCcw className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <div className="text-left">
              <p className="font-bold dark:text-white">Restore Data</p>
              <p className="text-xs text-gray-500">Import from backup file</p>
            </div>
          </div>
          <input type="file" className="hidden" accept=".json" onChange={handleRestore} />
          <ChevronRight className="w-5 h-5 text-gray-300" />
        </label>

        <button onClick={handleReset} className="w-full p-5 bg-red-50 dark:bg-red-900/10 rounded-3xl shadow-sm border border-red-100 dark:border-red-900/30 flex items-center gap-4">
          <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
            <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div className="text-left">
            <p className="font-bold text-red-700 dark:text-red-400">Factory Reset</p>
            <p className="text-xs text-red-600/60 dark:text-red-400/60">Wipe all data permanently</p>
          </div>
        </button>
      </div>

      <div className="pt-10 text-center">
        <p className="text-gray-400 text-xs font-medium">Weight Manager Pro v2.1.0</p>
        <p className="text-gray-300 text-[10px] mt-1">OFFLINE-FIRST SECURE SYSTEM</p>
      </div>

      {/* PIN Setup Modal */}
      {showPinDialog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-white dark:bg-gray-900 w-full max-w-sm rounded-[40px] p-8 shadow-2xl animate-in zoom-in-95 duration-200">
             <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-3xl flex items-center justify-center">
                   <Key className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>
             </div>
             <h2 className="text-2xl font-black text-center dark:text-white mb-2">Set App PIN</h2>
             <p className="text-center text-gray-500 text-sm mb-8">Enter a 4-digit code to protect your data</p>
             
             <input 
               type="password" 
               maxLength={4}
               value={newPin}
               onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
               className="w-full text-center text-4xl tracking-[2rem] font-black py-4 bg-gray-50 dark:bg-gray-800 rounded-3xl border-none focus:ring-0 mb-8 dark:text-white"
               placeholder="0000"
               autoFocus
             />

             <div className="flex gap-3">
                <button onClick={() => setShowPinDialog(false)} className="flex-1 py-4 font-bold text-gray-500 rounded-2xl bg-gray-100 dark:bg-gray-800">Cancel</button>
                <button onClick={savePin} className="flex-1 py-4 font-bold text-white rounded-2xl bg-purple-600">Set PIN</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SetupTab;

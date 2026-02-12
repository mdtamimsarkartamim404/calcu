
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Driver, HistoryRecord } from '../types';
import { storageService } from '../services/storage';
import Keypad from './Keypad';
import { User, Truck, Save, CheckCircle2, Search, X } from 'lucide-react';
import { KG_TO_MON } from '../constants';

interface CalculatorTabProps {
  drivers: Driver[];
  onSave: (record: HistoryRecord) => void;
}

const CalculatorTab: React.FC<CalculatorTabProps> = ({ drivers, onSave }) => {
  const [expression, setExpression] = useState('');
  const [cursorPos, setCursorPos] = useState(0);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [driverSearch, setDriverSearch] = useState('');
  const [showToast, setShowToast] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const selectedDriver = useMemo(() => 
    drivers.find(d => d.id === selectedDriverId), 
    [drivers, selectedDriverId]
  );

  // Auto-scroll the display to keep the cursor in view
  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current;
      const cursorElement = scrollContainer.querySelector('.cursor-element');
      if (cursorElement) {
        cursorElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [cursorPos, expression]);

  const grossWeight = useMemo(() => {
    try {
      if (!expression) return 0;
      const sanitized = expression.replace(/×/g, '*').replace(/÷/g, '/');
      const result = new Function(`return ${sanitized}`)();
      return isNaN(result) || result === Infinity ? 0 : Math.max(0, result);
    } catch {
      return 0;
    }
  }, [expression]);

  const tareWeight = selectedDriver?.tareWeight || 0;
  const netWeight = Math.max(0, grossWeight - tareWeight);
  const monWeight = netWeight / KG_TO_MON;

  const handleInput = (val: string) => {
    const newExpr = expression.slice(0, cursorPos) + val + expression.slice(cursorPos);
    setExpression(newExpr);
    setCursorPos(cursorPos + val.length);
  };

  const handleBackspace = () => {
    if (cursorPos > 0) {
      const newExpr = expression.slice(0, cursorPos - 1) + expression.slice(cursorPos);
      setExpression(newExpr);
      setCursorPos(cursorPos - 1);
    }
  };

  const handleMoveCursor = (dir: 'left' | 'right') => {
    if (dir === 'left') setCursorPos(Math.max(0, cursorPos - 1));
    else setCursorPos(Math.min(expression.length, cursorPos + 1));
  };

  const handleEvaluate = () => {
    const val = grossWeight.toString();
    setExpression(val);
    setCursorPos(val.length);
  };

  const handleSave = () => {
    if (grossWeight <= 0) return;

    const record: HistoryRecord = {
      id: crypto.randomUUID(),
      serialNumber: `WMP-${Date.now().toString().slice(-6)}`,
      timestamp: Date.now(),
      driverName: selectedDriver?.name || 'Manual Entry',
      truckNumber: selectedDriver?.truckNumber || 'N/A',
      grossWeight,
      tareWeight,
      netWeight,
      monWeight,
      calculation: expression // Save the actual calculation used
    };

    onSave(record);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
    setExpression('');
    setCursorPos(0);
  };

  const filteredDrivers = drivers.filter(d => 
    d.name.toLowerCase().includes(driverSearch.toLowerCase()) || 
    d.truckNumber.toLowerCase().includes(driverSearch.toLowerCase())
  );

  const selectDriver = (id: string) => {
    setSelectedDriverId(id);
    setIsDriverModalOpen(false);
  };

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto overflow-hidden relative bg-gray-50 dark:bg-gray-950">
      {/* Unified Digital Weight Readout */}
      <div className="p-4">
        <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
          {/* Expression Readout (Top) with Scroll Support */}
          <div className="px-6 pt-6 pb-2 relative">
             <div 
               ref={scrollRef}
               className="flex items-center text-2xl font-mono text-gray-400 dark:text-gray-600 tracking-tight overflow-x-auto whitespace-nowrap scrollbar-hide w-full justify-end"
             >
              <div className="flex items-center transition-all duration-200">
                <span>{expression.slice(0, cursorPos)}</span>
                <span className="cursor-element w-0.5 h-6 bg-blue-500/50 animate-pulse mx-0.5" />
                <span>{expression.slice(cursorPos)}</span>
                {expression === '' && <span>0</span>}
              </div>
            </div>
          </div>

          {/* Main Weight Result (Hero) */}
          <div className="px-6 pb-8 pt-2 flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <span className="text-7xl font-black text-blue-600 dark:text-blue-400 tracking-tighter">
                  {netWeight.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                </span>
                <span className="text-xl font-black text-blue-400">KG</span>
              </div>
              <div className="mt-1 flex items-center gap-3">
                <span className="text-lg font-bold text-gray-500 dark:text-gray-400">
                  {monWeight.toFixed(2)} মণ
                </span>
                {selectedDriver && (
                  <span className="text-xs font-bold text-blue-500/60 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-md">
                    Net Weight
                  </span>
                )}
              </div>
            </div>

            {/* Save Icon Integration */}
            <button
              onClick={handleSave}
              disabled={grossWeight <= 0}
              className={`p-5 rounded-full shadow-lg transition-all active:scale-90
                ${grossWeight > 0 
                  ? 'bg-blue-600 text-white hover:bg-blue-700' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-300 dark:text-gray-700 cursor-not-allowed'}
              `}
            >
              <Save size={28} />
            </button>
          </div>
        </div>
      </div>

      {/* Driver Selection UI */}
      <div className="px-4 mb-2">
        <button 
          onClick={() => setIsDriverModalOpen(true)}
          className="w-full flex items-center justify-between px-6 py-5 bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm active:bg-gray-50 dark:active:bg-gray-800 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-2xl">
              <User size={24} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div className="text-left">
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Selected Driver</p>
              <p className="text-lg font-black dark:text-white truncate max-w-[160px]">
                {selectedDriver ? selectedDriver.name : 'Choose Driver...'}
              </p>
            </div>
          </div>
          {selectedDriver && (
            <div className="text-right">
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Tare</p>
              <p className="text-sm font-black text-blue-600">{selectedDriver.tareWeight} kg</p>
            </div>
          )}
        </button>
      </div>

      {/* Calculator Keypad */}
      <div className="mt-auto px-4 pb-20">
        <Keypad 
          onInput={handleInput} 
          onClear={() => { setExpression(''); setCursorPos(0); }}
          onBackspace={handleBackspace}
          onEvaluate={handleEvaluate}
          onMoveCursor={handleMoveCursor}
        />
      </div>

      {/* Driver Modal Popup */}
      {isDriverModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex flex-col justify-end">
          <div className="bg-white dark:bg-gray-900 w-full rounded-t-[3rem] p-6 max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6 px-2">
              <h2 className="text-2xl font-black dark:text-white">Drivers</h2>
              <button onClick={() => setIsDriverModalOpen(false)} className="p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full dark:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                placeholder="Search name or truck..."
                value={driverSearch}
                onChange={(e) => setDriverSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 dark:text-white font-bold"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pb-10">
              {filteredDrivers.map(d => (
                <button 
                  key={d.id}
                  onClick={() => selectDriver(d.id)}
                  className={`w-full p-5 rounded-2xl flex items-center justify-between transition-all border-2
                    ${selectedDriverId === d.id 
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500' 
                      : 'bg-white dark:bg-gray-900 border-transparent'}
                  `}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-black text-gray-400 text-lg border-2 border-white dark:border-gray-700 shadow-sm overflow-hidden">
                      {d.avatar ? <img src={d.avatar} className="w-full h-full object-cover" /> : d.name.charAt(0)}
                    </div>
                    <div className="text-left">
                      <p className="font-black dark:text-white">{d.name}</p>
                      <p className="text-xs text-gray-500 font-bold">{d.truckNumber}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-blue-600 bg-blue-50 dark:bg-blue-900/40 px-3 py-1 rounded-lg">{d.tareWeight} kg</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900/95 backdrop-blur-md text-white px-8 py-4 rounded-full flex items-center gap-3 shadow-2xl z-[200] animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 size={24} className="text-emerald-400" />
          <span className="text-base font-black">Record Saved</span>
        </div>
      )}

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default CalculatorTab;


import React, { useState } from 'react';
import { HistoryRecord } from '../types';
import { Search, Download, Printer, Calendar, ArrowUpRight, Calculator } from 'lucide-react';

interface HistoryTabProps {
  history: HistoryRecord[];
}

const HistoryTab: React.FC<HistoryTabProps> = ({ history }) => {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const filteredHistory = history.filter(record => {
    const matchesSearch = record.driverName.toLowerCase().includes(search.toLowerCase()) || 
                          record.serialNumber.toLowerCase().includes(search.toLowerCase()) ||
                          record.truckNumber.toLowerCase().includes(search.toLowerCase());
    const dateStr = new Date(record.timestamp).toISOString().split('T')[0];
    const matchesDate = !dateFilter || dateStr === dateFilter;
    return matchesSearch && matchesDate;
  });

  const handleExport = () => {
    const content = filteredHistory.map(r => 
      `SN: ${r.serialNumber} | Date: ${new Date(r.timestamp).toLocaleString()} | Driver: ${r.driverName} | Truck: ${r.truckNumber} | Calc: ${r.calculation || 'N/A'} | Gross: ${r.grossWeight}kg | Tare: ${r.tareWeight}kg | Net: ${r.netWeight}kg (${r.monWeight.toFixed(2)} Mon)`
    ).join('\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weight_history_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 max-w-lg mx-auto pb-24">
      <div className="space-y-3 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search driver / SN / Truck..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 border-none dark:text-white"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 border-none dark:text-white"
            />
          </div>
          <button onClick={handleExport} className="p-3 bg-emerald-600 text-white rounded-xl shadow-md"><Download className="w-5 h-5" /></button>
          <button onClick={handlePrint} className="p-3 bg-gray-700 text-white rounded-xl shadow-md"><Printer className="w-5 h-5" /></button>
        </div>
      </div>

      <div className="space-y-4 print:space-y-6">
        {filteredHistory.map(record => (
          <div key={record.id} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group print:border-gray-300 print:shadow-none">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">{record.serialNumber}</p>
                <h3 className="text-xl font-black dark:text-white">{record.driverName}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Truck: {record.truckNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 font-bold">{new Date(record.timestamp).toLocaleDateString()}</p>
                <p className="text-[10px] text-gray-400">{new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
              </div>
            </div>

            {/* Added: Calculation Expression Detail */}
            {record.calculation && (
              <div className="mb-4 flex items-center gap-2 bg-gray-50 dark:bg-gray-900/50 p-2 rounded-lg border border-gray-100 dark:border-gray-800">
                <Calculator size={14} className="text-gray-400" />
                <span className="text-xs font-mono text-gray-500 dark:text-gray-400 truncate flex-1">
                  Calc: {record.calculation}
                </span>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
              <div className="text-center">
                <p className="text-[10px] text-gray-400 uppercase font-bold">Gross</p>
                <p className="font-bold text-gray-700 dark:text-gray-300">{record.grossWeight.toLocaleString()}k</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-gray-400 uppercase font-bold">Tare</p>
                <p className="font-bold text-gray-700 dark:text-gray-300">{record.tareWeight.toLocaleString()}k</p>
              </div>
              <div className="text-center bg-blue-50 dark:bg-blue-900/20 rounded-lg p-1">
                <p className="text-[10px] text-blue-600 dark:text-blue-400 uppercase font-black">Net</p>
                <p className="font-black text-blue-700 dark:text-blue-100">{record.netWeight.toLocaleString()}k</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-xl border border-emerald-100 dark:border-emerald-800/30">
               <div className="flex flex-col">
                 <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Mon Equivalent</span>
                 <span className="text-lg font-black text-emerald-700 dark:text-emerald-300">{record.monWeight.toFixed(2)} মণ</span>
               </div>
               <ArrowUpRight className="w-5 h-5 text-emerald-500/30 group-hover:text-emerald-500 transition-colors" />
            </div>
          </div>
        ))}

        {filteredHistory.length === 0 && (
          <div className="text-center py-20 text-gray-400 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl">
            <p className="font-bold">No records found / কোনো রেকর্ড নেই</p>
            <p className="text-xs mt-1">Try a different search or date</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryTab;

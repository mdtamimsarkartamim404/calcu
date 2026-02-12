
import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface KeypadProps {
  onInput: (val: string) => void;
  onClear: () => void;
  onBackspace: () => void;
  onEvaluate: () => void;
  onMoveCursor: (dir: 'left' | 'right') => void;
}

const Keypad: React.FC<KeypadProps> = ({ onInput, onClear, onBackspace, onEvaluate, onMoveCursor }) => {
  const keys = [
    '7', '8', '9', '÷',
    '4', '5', '6', '×',
    '1', '2', '3', '-',
    '0', '.', '=', '+'
  ];

  return (
    <div className="grid grid-cols-4 gap-2 p-4 bg-gray-100 dark:bg-gray-800 rounded-[2.5rem] shadow-inner">
      {/* Utility Row */}
      <button 
        onClick={onClear}
        className="py-4 text-xl font-black text-red-600 bg-white dark:bg-gray-700 dark:text-red-400 rounded-2xl active:scale-95 transition-transform shadow-sm"
      >
        C
      </button>
      <button 
        onClick={() => onMoveCursor('left')}
        className="py-4 text-xl font-bold text-gray-600 bg-white dark:bg-gray-700 dark:text-gray-300 rounded-2xl active:scale-95 transition-transform shadow-sm flex items-center justify-center"
      >
        <ChevronLeft size={24} />
      </button>
      <button 
        onClick={() => onMoveCursor('right')}
        className="py-4 text-xl font-bold text-gray-600 bg-white dark:bg-gray-700 dark:text-gray-300 rounded-2xl active:scale-95 transition-transform shadow-sm flex items-center justify-center"
      >
        <ChevronRight size={24} />
      </button>
      <button 
        onClick={onBackspace}
        className="py-4 text-xl font-bold text-orange-600 bg-white dark:bg-gray-700 dark:text-orange-400 rounded-2xl active:scale-95 transition-transform shadow-sm"
      >
        ⌫
      </button>

      {/* Main Keys */}
      {keys.map((key) => {
        const isOperator = ['÷', '×', '-', '+'].includes(key);
        const isEqual = key === '=';
        
        return (
          <button
            key={key}
            onClick={() => isEqual ? onEvaluate() : onInput(key)}
            className={`
              py-5 text-2xl font-bold rounded-2xl active:scale-95 transition-all shadow-sm
              ${isEqual ? 'bg-blue-600 text-white' : 
                isOperator ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 
                'bg-white text-gray-800 dark:bg-gray-700 dark:text-white'}
            `}
          >
            {key}
          </button>
        );
      })}
    </div>
  );
};

export default Keypad;

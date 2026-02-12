
import React, { useState } from 'react';
import { Lock, Fingerprint } from 'lucide-react';

interface PinLockProps {
  correctPin: string;
  onUnlocked: () => void;
}

const PinLock: React.FC<PinLockProps> = ({ correctPin, onUnlocked }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 4) {
        if (newPin === correctPin) {
          onUnlocked();
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 800);
        }
      }
    }
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

  return (
    <div className="fixed inset-0 bg-gray-900 z-[1000] flex flex-col items-center justify-center p-8 text-white">
      <div className="mb-12 text-center">
        <div className={`w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl transition-transform ${error ? 'animate-shake' : ''}`}>
          <Lock className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-black mb-2 tracking-tight">Weight Manager</h1>
        <p className="text-blue-400 font-medium">LOCKED • নিরাপদ ও সুরক্ষিত</p>
      </div>

      <div className="flex gap-4 mb-16">
        {[...Array(4)].map((_, i) => (
          <div 
            key={i} 
            className={`w-4 h-4 rounded-full border-2 border-blue-500 transition-all duration-300 ${pin.length > i ? 'bg-blue-500 scale-125' : 'bg-transparent'}`}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6 max-w-xs">
        {keys.map((key, i) => (
          <button
            key={i}
            disabled={!key && key !== '0'}
            onClick={() => key === '⌫' ? setPin(pin.slice(0, -1)) : handleKeyPress(key)}
            className={`
              w-16 h-16 rounded-full text-2xl font-bold flex items-center justify-center transition-all active:bg-gray-700
              ${!key && key !== '0' ? 'invisible' : 'bg-gray-800/50 hover:bg-gray-800'}
            `}
          >
            {key}
          </button>
        ))}
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 0s 2;
          background-color: #ef4444 !important;
        }
      `}</style>
    </div>
  );
};

export default PinLock;

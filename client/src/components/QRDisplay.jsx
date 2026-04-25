import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { RefreshCw } from 'lucide-react';

export const QRDisplay = ({ code, onRegenerate }) => {
  const joinUrl = `${window.location.origin}?code=${code}`;

  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-2xl">
      <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-100">
        <QRCodeSVG 
          value={joinUrl} 
          size={200}
          level="H"
          fgColor="#0a0a0f"
        />
      </div>
      <div className="mt-6 text-center">
        <div className="text-gray-500 text-sm mb-1">Room Code</div>
        <div className="font-mono text-3xl font-bold tracking-widest text-[#0a0a0f]">
          {code}
        </div>
      </div>
      <button 
        onClick={onRegenerate}
        className="mt-4 flex items-center gap-2 text-gray-400 hover:text-[#4f8eff] transition-colors text-sm"
      >
        <RefreshCw size={14} /> Regenerate
      </button>
    </div>
  );
};

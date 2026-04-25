import React, { useState } from 'react';
import { QrCode, ArrowRight } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export const ConnectTab = ({ roomId, onJoinRoom }) => {
  const [joinCode, setJoinCode] = useState('');

  const handleJoin = (e) => {
    e.preventDefault();
    if (joinCode.length === 6) {
      onJoinRoom(joinCode);
    }
  };

  const shareUrl = `${window.location.origin}/?room=${roomId}`;

  return (
    <div className="flex flex-col md:flex-row gap-12 items-center justify-center py-6">
      {/* QR Section */}
      <div className="flex flex-col items-center">
        <div className="premium-glass p-6 rounded-[2.5rem] shadow-2xl relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#4f8eff]/10 to-[#00d4ff]/10 rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="bg-white p-4 rounded-3xl relative z-10 shadow-inner">
            <QRCodeSVG value={shareUrl} size={160} />
          </div>
        </div>
        <div className="mt-8 text-center">
          <div className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] mb-2">Private Channel</div>
          <div className="text-3xl font-black tracking-widest text-white glow-text font-mono">
            {roomId || '......'}
          </div>
          <p className="text-gray-500 text-xs mt-3 font-medium">Scan to link instantly</p>
        </div>
      </div>

      <div className="hidden md:block w-px h-48 bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>

      {/* Join Section */}
      <div className="flex flex-col gap-8 w-full max-w-[300px]">
        <div className="text-center md:text-left">
          <h3 className="text-xl font-bold mb-2">Connect Manually</h3>
          <p className="text-gray-500 text-sm font-medium">Enter a 6-digit sub-space code.</p>
        </div>

        <form onSubmit={handleJoin} className="flex flex-col gap-4">
          <div className="relative group">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="000000"
              maxLength={6}
              className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-[#4f8eff] transition-all font-black text-center text-xl tracking-[0.3em] placeholder:text-gray-800"
            />
          </div>
          <button 
            type="submit"
            disabled={joinCode.length !== 6}
            className="btn-premium w-full py-4 rounded-2xl flex items-center justify-center gap-3 disabled:opacity-30"
          >
            Bridge Connection <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

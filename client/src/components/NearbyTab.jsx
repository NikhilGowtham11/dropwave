import React from 'react';
import { Smartphone, Monitor } from 'lucide-react';

const PeerNode = ({ peer, index, onSelect, isSelected }) => {
  // Map index to different orbits (1, 2, or 3)
  const orbitNum = (index % 3) + 1;
  const rotationOffset = (index * 45) % 360; // Spread nodes along the orbit
  
  return (
    <div 
      className={`orbit-path orbit-path-${orbitNum}`} 
      style={{ animationDelay: `-${index * 5}s`, border: 'none' }}
    >
      <div 
        className="orbit-node-wrapper" 
        style={{ transform: `translateX(-50%) translateY(-50%) rotate(${rotationOffset}deg) translateY(var(--orbit-dist-${orbitNum}))` }}
      >
        <div className="orbit-node-inner" style={{ transform: `rotate(${-rotationOffset}deg)` }}>
          <div 
            className="flex flex-col items-center cursor-pointer group"
            onClick={() => onSelect(peer.id)}
          >
            {/* Name ON TOP */}
            <div className="mb-3 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-xl px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-[#4f8eff]/30 whitespace-nowrap glow-text shadow-lg shadow-[#4f8eff]/10 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
              {peer.name}
            </div>

            <div className={`p-4 rounded-2xl ${isSelected ? 'bg-gradient-to-br from-[#4f8eff] to-[#00d4ff] text-white shadow-[0_0_30px_#4f8eff]' : 'premium-glass text-[#4f8eff]'} transition-all duration-500 relative ring-1 ring-white/10 group-hover:ring-[#4f8eff]/50`}>
              {peer.deviceType === 'mobile' ? <Smartphone size={24} /> : <Monitor size={24} />}
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-[#020205] shadow-[0_0_10px_#22c55e]"></div>
              
              {/* Always visible minimal name badge if not hovered */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#4f8eff] text-white text-[8px] font-black px-2 py-0.5 rounded-full group-hover:opacity-0 transition-opacity whitespace-nowrap shadow-md">
                {peer.name.split(' ')[0]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const NearbyTab = ({ peers, onSelectPeer, selectedPeerId }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[450px] relative overflow-hidden">
      <div className="text-center mb-24 relative z-50">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10 mb-4">
          <div className="w-1.5 h-1.5 bg-[#4f8eff] rounded-full animate-pulse"></div>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em]">Quantum Discovery Active</p>
        </div>
        <h3 className="text-2xl font-black tracking-tight">Scanning Local Grid</h3>
      </div>

      <div className="relative w-full h-[400px] flex items-center justify-center">
        {/* Visual Orbits (Static) */}
        <div className="absolute border border-white/5 rounded-full" style={{ width: 'calc(var(--orbit-dist-1) * -2)', height: 'calc(var(--orbit-dist-1) * -2)' }}></div>
        <div className="absolute border border-white/5 rounded-full" style={{ width: 'calc(var(--orbit-dist-2) * -2)', height: 'calc(var(--orbit-dist-2) * -2)' }}></div>
        <div className="absolute border border-white/5 rounded-full" style={{ width: 'calc(var(--orbit-dist-3) * -2)', height: 'calc(var(--orbit-dist-3) * -2)' }}></div>

        {/* Dynamic Core */}
        <div className="relative z-40 flex flex-col items-center">
          <div className="w-24 h-24 premium-glass rounded-full flex items-center justify-center border border-[#4f8eff]/40 shadow-[0_0_50px_rgba(79,142,255,0.25)] relative">
            <div className="absolute inset-0 rounded-full border border-[#4f8eff]/20 animate-ping" style={{ animationDuration: '3s' }}></div>
            <div className="w-5 h-5 bg-[#4f8eff] rounded-full shadow-[0_0_20px_#4f8eff]"></div>
          </div>
          <div className="mt-6 bg-black/40 backdrop-blur-md px-5 py-2 rounded-2xl border border-white/5">
            <span className="text-[10px] text-[#4f8eff] font-black tracking-[0.5em] uppercase">Hyper Core</span>
          </div>
        </div>

        {/* Orbiting Peers */}
        <div className="absolute inset-0">
          {peers.length === 0 ? (
            <div className="absolute bottom-[-80px] left-0 right-0 text-center">
              <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest animate-pulse">Awaiting subspace alignment...</span>
            </div>
          ) : (
            peers.map((peer, i) => (
              <PeerNode 
                key={peer.id} 
                peer={peer} 
                index={i} 
                isSelected={selectedPeerId === peer.id}
                onSelect={onSelectPeer}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

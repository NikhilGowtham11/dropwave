import React, { useState } from 'react';
import { Smartphone as MobileIcon, Monitor as DesktopIcon, LogOut as LeaveIcon, Users as UsersIcon } from 'lucide-react';

const PeerNode = ({ peer, index, onSelect, isSelected }) => {
  const orbitNum = (index % 3) + 1;
  const rotationOffset = (index * 60) % 360;
  
  return (
    <div 
      className={`orbit-path orbit-path-${orbitNum}`} 
      style={{ animationDelay: `-${index * 8}s`, border: 'none' }}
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
            <div className="mb-3 opacity-0 group-hover:opacity-100 transition-all bg-black/60 backdrop-blur-xl px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-[#4f8eff]/30 whitespace-nowrap glow-text shadow-lg shadow-[#4f8eff]/10 translate-y-2 group-hover:translate-y-0 duration-500">
              {peer.name}
            </div>

            <div className={`p-4 rounded-2xl ${isSelected ? 'bg-gradient-to-br from-[#4f8eff] to-[#00d4ff] text-white shadow-[0_0_30px_#4f8eff]' : 'premium-glass text-[#4f8eff]'} transition-all duration-500 relative ring-1 ring-white/10 group-hover:ring-[#4f8eff]/50`}>
              {peer.deviceType === 'mobile' ? <MobileIcon size={24} /> : <DesktopIcon size={24} />}
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-[#020205] shadow-[0_0_10px_#22c55e]"></div>
              
              {/* Minimal name badge */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#4f8eff] text-white text-[8px] font-black px-2 py-0.5 rounded-full group-hover:opacity-0 transition-opacity whitespace-nowrap">
                {peer.name.split(' ')[0]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RoomTab = ({ roomPeers, onJoinRoom, onLeaveRoom, onSelectPeer, selectedPeerId, currentRoom }) => {
  const [roomName, setRoomName] = useState('');

  const handleJoin = (e) => {
    e.preventDefault();
    if (roomName.trim()) {
      onJoinRoom(roomName.trim());
    }
  };

  if (!currentRoom) {
    return (
      <form onSubmit={handleJoin} className="flex flex-col gap-8 max-w-md mx-auto w-full py-12">
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-[#4f8eff]/10 to-[#00d4ff]/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-[#4f8eff]/20 shadow-2xl">
            <UsersIcon size={48} className="text-[#4f8eff]" />
          </div>
          <h2 className="text-4xl font-black tracking-tight mb-4">Public Hub</h2>
          <p className="text-gray-500 text-sm font-bold uppercase tracking-widest">Connect to multi-node subspace</p>
        </div>
        
        <div className="relative group">
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder="CHANNEL IDENTIFIER"
            className="w-full bg-black/40 border border-white/10 rounded-2xl px-8 py-5 outline-none focus:border-[#4f8eff] transition-all font-black text-center tracking-[0.2em] placeholder:text-gray-800"
          />
        </div>
        
        <button 
          type="submit"
          disabled={!roomName.trim()}
          className="btn-premium w-full py-5 rounded-2xl shadow-2xl disabled:opacity-30 tracking-[0.2em] font-black"
        >
          INITIALIZE LINK
        </button>
      </form>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full flex items-center justify-between mb-12 pb-8 border-b border-white/5 relative z-50">
        <div>
          <div className="text-[10px] text-[#4f8eff] font-black uppercase tracking-[0.5em] mb-2">Connected Node</div>
          <h3 className="text-3xl font-black tracking-tighter">{currentRoom}</h3>
        </div>
        <button 
          onClick={onLeaveRoom}
          className="flex items-center gap-3 px-6 py-3 rounded-2xl text-red-400 hover:bg-red-400/10 transition-all text-[10px] font-black uppercase tracking-widest border border-red-400/20 shadow-lg"
        >
          <LeaveIcon size={18} /> Terminate
        </button>
      </div>

      <div className="relative w-full h-[400px] flex items-center justify-center">
        {/* Visual Orbits */}
        <div className="absolute border border-white/5 rounded-full" style={{ width: 'calc(var(--orbit-dist-1) * -2)', height: 'calc(var(--orbit-dist-1) * -2)' }}></div>
        <div className="absolute border border-white/5 rounded-full" style={{ width: 'calc(var(--orbit-dist-2) * -2)', height: 'calc(var(--orbit-dist-2) * -2)' }}></div>
        <div className="absolute border border-white/5 rounded-full" style={{ width: 'calc(var(--orbit-dist-3) * -2)', height: 'calc(var(--orbit-dist-3) * -2)' }}></div>

        {/* Dynamic Core */}
        <div className="relative z-40 flex flex-col items-center">
          <div className="w-24 h-24 premium-glass rounded-full flex items-center justify-center border border-[#4f8eff]/40 shadow-[0_0_60px_rgba(79,142,255,0.3)]">
            <div className="w-6 h-6 bg-gradient-to-br from-[#4f8eff] to-[#00d4ff] rounded-full animate-pulse shadow-[0_0_20px_#4f8eff]"></div>
          </div>
          <div className="mt-8 bg-black/40 backdrop-blur-md px-6 py-2.5 rounded-2xl border border-white/10">
            <span className="text-[10px] text-gray-400 font-black tracking-[0.5em] uppercase">Room Central</span>
          </div>
        </div>

        <div className="absolute inset-0">
          {roomPeers.length === 0 ? (
            <div className="absolute bottom-[-80px] left-0 right-0 text-center">
               <span className="text-[10px] text-gray-700 font-bold uppercase tracking-widest animate-pulse">Scanning for incoming nodes...</span>
            </div>
          ) : (
            roomPeers.map((peer, i) => (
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

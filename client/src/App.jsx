import React, { useState, useEffect, useMemo } from 'react';
import { TabBar } from './components/TabBar';
import { ConnectTab } from './components/ConnectTab';
import { NearbyTab } from './components/NearbyTab';
import { RoomTab } from './components/RoomTab';
import { DropZone } from './components/DropZone';
import { TransferProgress } from './components/TransferProgress';
import { useSignaling } from './hooks/useSignaling';
import { useWebRTC } from './hooks/useWebRTC';
import { useFileTransfer } from './hooks/useFileTransfer';
import { generateDeviceName, detectDevice } from './utils/detectDevice';
import { generateRoomCode } from './utils/generateCode';
import { Zap, User, ArrowDownLeft, Edit2, Check } from 'lucide-react';

// Setup signaling server URL based on the environment
// Setup signaling server URL
const SIGNALING_URL = import.meta.env.VITE_SIGNALING_URL || 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? `ws://${window.location.hostname}:3001`
    : 'wss://dropwave-3db5.onrender.com');

function App() {
  const [activeTab, setActiveTab] = useState('connect');
  const [roomCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room') || generateRoomCode();
  });
  const [selectedPeerId, setSelectedPeerId] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState({ name: 'User', deviceType: 'desktop', browser: 'unknown' });
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');

  // Hooks
  const signaling = useSignaling(SIGNALING_URL);
  const webrtc = useWebRTC(signaling);
  const transfer = useFileTransfer(webrtc);

  // Initialize
  useEffect(() => {
    let name = localStorage.getItem('dropwave_name');
    if (!name) {
      name = generateDeviceName();
      localStorage.setItem('dropwave_name', name);
    }
    const info = detectDevice();
    setDeviceInfo({ name, ...info });

    if (signaling.isConnected) {
      signaling.register(name, info.deviceType, info.browser);
      signaling.joinRoom(roomCode);
    }
  }, [signaling.isConnected, roomCode]);

  const selectedPeer = useMemo(() => {
    return signaling.nearbyPeers.find(p => p.id === selectedPeerId) || 
           signaling.roomPeers.find(p => p.id === selectedPeerId) || null;
  }, [selectedPeerId, signaling.nearbyPeers, signaling.roomPeers]);

  // Auto-connect when selecting a peer
  useEffect(() => {
    if (selectedPeerId) {
      webrtc.connectToPeer(selectedPeerId);
    }
  }, [selectedPeerId]);

  const handleSaveName = () => {
    if (tempName.trim()) {
      localStorage.setItem('dropwave_name', tempName.trim());
      setDeviceInfo(prev => ({ ...prev, name: tempName.trim() }));
      signaling.register(tempName.trim(), deviceInfo.deviceType, deviceInfo.browser);
      setIsEditingName(false);
    }
  };

  return (
    <div className="min-h-screen p-3 md:p-8 flex items-center justify-center relative overflow-hidden">
      {/* Dynamic Background Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#4f8eff]/10 blur-[150px] rounded-full pointer-events-none animate-pulse"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#00d4ff]/10 blur-[150px] rounded-full pointer-events-none animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        {/* Left Side: Connect & Discovery */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center gap-5 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-[#4f8eff] to-[#00d4ff] rounded-[1.25rem] flex items-center justify-center shadow-2xl shadow-[#4f8eff]/30 rotate-3">
              <Zap size={28} className="text-white fill-white" />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tight glow-text leading-none">DROPWAVE</h1>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.5em] mt-1.5 ml-0.5">P2P Hyper-Transfer Protocol</p>
            </div>
          </div>

          <div className="premium-glass rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 flex-1 min-h-[480px] md:min-h-[550px] flex flex-col relative overflow-hidden group">
            {/* Inner accent glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#4f8eff]/5 blur-3xl rounded-full -mr-32 -mt-32 transition-opacity group-hover:opacity-100 opacity-50"></div>
            
            <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
            
            <div className="flex-1 mt-12 relative z-10">
              {activeTab === 'connect' && (
                <ConnectTab 
                  roomId={signaling.currentRoom || roomCode} 
                  onJoinRoom={signaling.joinRoom}
                />
              )}
              {activeTab === 'nearby' && (
                <NearbyTab 
                  peers={signaling.nearbyPeers} 
                  onSelectPeer={setSelectedPeerId}
                  selectedPeerId={selectedPeerId}
                />
              )}
              {activeTab === 'room' && (
                <RoomTab 
                  roomPeers={signaling.roomPeers}
                  onJoinRoom={signaling.joinRoom}
                  onLeaveRoom={() => signaling.joinRoom(null)}
                  onSelectPeer={setSelectedPeerId}
                  selectedPeerId={selectedPeerId}
                  currentRoom={signaling.currentRoom}
                />
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Transfer & Progress */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="premium-glass rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 flex-1 flex flex-col min-h-[500px] md:min-h-[650px] relative overflow-hidden">
            <div className="flex items-center justify-between mb-10 relative z-10">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Transfer Hub</h2>
                <div className="flex items-center gap-2.5 mt-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${selectedPeerId ? 'bg-green-500 shadow-[0_0_12px_#22c55e]' : 'bg-gray-700'}`}></div>
                  <span className="text-xs text-gray-400 font-bold tracking-wide uppercase">
                    {selectedPeer ? `Paired: ${selectedPeer.name}` : 'Awaiting Pair...'}
                  </span>
                </div>
              </div>
              {selectedPeerId && (
                <div className="px-4 py-1.5 bg-green-500/10 text-green-400 text-[10px] font-black rounded-full border border-green-500/20 tracking-widest shadow-lg shadow-green-500/5">
                  SECURE
                </div>
              )}
            </div>

            <DropZone 
              onFilesDropped={(files) => {
                files.forEach(file => transfer.sendFile(selectedPeerId, file));
              }}
              disabled={!selectedPeerId}
            />

            <div className="flex-1 mt-10 overflow-y-auto pr-2 custom-scrollbar relative z-10">
              <TransferProgress transfers={transfer.transfers} onRemove={transfer.removeTransfer} />
            </div>
          </div>

          {/* Identity Profile */}
          <div className="premium-glass rounded-[2rem] p-5 flex items-center justify-between px-8 group">
            <div className="flex items-center gap-5 flex-1">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 transition-colors group-hover:border-[#4f8eff]/30 shrink-0">
                <User size={24} className="text-[#4f8eff]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em]">Identity Node</div>
                {isEditingName ? (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      autoFocus
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveName();
                        if (e.key === 'Escape') setIsEditingName(false);
                      }}
                      className="bg-black/40 border border-[#4f8eff]/50 rounded-lg px-2 py-1 text-sm font-black w-full outline-none"
                    />
                    <button onClick={handleSaveName} className="p-1 text-green-400 hover:bg-green-400/10 rounded">
                      <Check size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 group/name">
                    <div className="text-lg font-black tracking-tight truncate">{deviceInfo.name}</div>
                    <button 
                      onClick={() => {
                        setTempName(deviceInfo.name);
                        setIsEditingName(true);
                      }}
                      className="p-2 text-[#4f8eff]/60 hover:text-[#4f8eff] transition-colors"
                    >
                      <Edit2 size={12} />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end ml-4">
               <div className="text-[10px] bg-[#4f8eff]/10 text-[#4f8eff] px-4 py-1.5 rounded-full border border-[#4f8eff]/20 font-black tracking-widest">
                {signaling.isConnected ? 'ONLINE' : 'OFFLINE'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

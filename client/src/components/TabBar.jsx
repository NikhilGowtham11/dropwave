import React from 'react';
import { Share2, Radar, Users } from 'lucide-react';

export const TabBar = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'connect', label: 'Connect', icon: <Share2 size={18} /> },
    { id: 'nearby', label: 'Nearby', icon: <Radar size={18} /> },
    { id: 'room', label: 'Room', icon: <Users size={18} /> },
  ];

  return (
    <div className="flex bg-black/20 p-1 rounded-2xl border border-white/5 w-full md:w-fit">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 md:px-6 py-2.5 rounded-[0.85rem] text-xs md:text-sm font-bold transition-all duration-300 relative overflow-hidden ${
            activeTab === tab.id 
              ? 'text-white bg-gradient-to-r from-[#4f8eff] to-[#00d4ff] shadow-lg shadow-[#4f8eff]/20' 
              : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
          }`}
        >
          {tab.icon}
          <span>{tab.label}</span>
          {activeTab === tab.id && (
            <div className="absolute inset-0 bg-white/10 animate-pulse"></div>
          )}
        </button>
      ))}
    </div>
  );
};

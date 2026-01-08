
import React, { useState } from 'react';
import { ICONS } from '../constants';
import { AppView } from '../types';
import { getAiAssistantResponse } from '../services/geminiService';

interface FloatingNarratorProps {
  theme: 'gold' | 'silver';
  activeView: AppView;
}

const FloatingNarrator: React.FC<FloatingNarratorProps> = ({ theme, activeView }) => {
  const [isNarrating, setIsNarrating] = useState(false);
  const isGold = theme === 'gold';

  const handleNarrate = async () => {
    if (isNarrating) {
      setIsNarrating(false);
      window.speechSynthesis.cancel();
      return;
    }

    setIsNarrating(true);
    const contextMap: Record<AppView, string> = {
      [AppView.DASHBOARD]: "Welcome to your Shoutout & Social Connect dashboard. You have upcoming global meetings and your social connections are active.",
      [AppView.MEETING]: "You are in a secure video session on Shoutout. The global connection node is active and participants are ready to engage.",
      [AppView.CHAT]: "This is the Shoutout message hub. Use the neural recap to catch up on missed discussions.",
      [AppView.SOCIAL]: "Discover talent across the world in the Shoutout Social Hub. AI introduction protocols are online.",
      [AppView.CELEBRITY_HUB]: "Explore world icons and legendary nodes in the global network within the Celebrity Hub.",
      [AppView.SUPPORT]: "The Shoutout support economy is vital. Your contributions keep the global network scaling.",
      [AppView.ADVISORY]: "The Advisory Hub connects you to both AI intelligence and human experts.",
      [AppView.TRACKING]: "You are in the control center. Monitor analytics, provision nodes, and manage global users.",
      [AppView.CLOUD]: "Cloud control is optimal. Edge nodes are healthy and latency is low.",
      [AppView.AUTH]: "",
      [AppView.SETTINGS]: "Adjust your global preferences here."
    };

    const text = contextMap[activeView] || "Welcome to Shoutout & Social Connect.";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsNarrating(false);
    utterance.onerror = () => setIsNarrating(false);
    
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-center">
      {isNarrating && (
        <div className="mb-4 px-4 py-2 rounded-2xl bg-black/60 backdrop-blur-xl border border-white/10 animate-in slide-in-from-bottom-2 fade-in">
           <div className="flex gap-1 items-center">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="w-1 h-3 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}></div>
              ))}
              <span className="text-[10px] font-black uppercase text-white ml-2">Narrating Node</span>
           </div>
        </div>
      )}
      <button 
        onClick={handleNarrate}
        className={`w-16 h-16 rounded-full flex items-center justify-center shadow-[0_15px_30px_rgba(0,0,0,0.3)] border transition-all transform hover:scale-110 active:scale-95 ${
          isGold 
            ? 'bg-amber-500 text-amber-950 border-amber-400' 
            : 'bg-slate-900 text-white border-slate-700'
        } ${isNarrating ? 'ring-4 ring-emerald-500/50' : ''}`}
      >
        {isNarrating ? <ICONS.PhoneOff /> : <div className="scale-125"><ICONS.Sparkles /></div>}
      </button>
    </div>
  );
};

export default FloatingNarrator;
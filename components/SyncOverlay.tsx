
import React, { useEffect, useState } from 'react';
import { User } from '../types';

interface SyncOverlayProps {
  user1: { name: string; avatar: string; location: string };
  user2: { name: string; avatar: string; location: string };
  onComplete?: () => void;
  theme: 'gold' | 'silver';
}

const SyncOverlay: React.FC<SyncOverlayProps> = ({ user1, user2, onComplete, theme }) => {
  const [progress, setProgress] = useState(0);
  const isGold = theme === 'gold';

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => onComplete?.(), 500);
          return 100;
        }
        return prev + 1.5;
      });
    }, 40);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-8 bg-black/90 backdrop-blur-3xl animate-in fade-in duration-500">
      <div className="w-full max-w-3xl text-center space-y-16">
        
        <div className="relative flex items-center justify-between px-12 md:px-20">
          
          {/* User 1 */}
          <div className="flex flex-col items-center gap-6 animate-in slide-in-from-left duration-1000">
            <div className={`w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] border-4 overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.2)] transition-all transform hover:scale-105 ${isGold ? 'border-amber-500' : 'border-slate-400'}`}>
              <img src={user1.avatar} className="w-full h-full object-cover" alt={user1.name} />
            </div>
            <div>
              <p className="text-white font-black text-2xl uppercase tracking-tighter">{user1.name}</p>
              <p className="text-amber-500 text-[10px] font-black uppercase tracking-widest mt-1">{user1.location}</p>
            </div>
          </div>

          {/* Neural Bridge */}
          <div className="flex-1 px-8 relative h-40 flex flex-col items-center justify-center">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className={`w-full h-[2px] ${isGold ? 'bg-amber-900' : 'bg-white/10'} rounded-full`}></div>
              <div 
                className={`absolute left-0 h-[4px] bg-emerald-500 shadow-[0_0_20px_#10b981] transition-all duration-100 ease-linear rounded-full`} 
                style={{ width: `${progress}%` }}
              ></div>
              
              {/* Dynamic Pulse Particles */}
              {[1, 2, 3].map(i => (
                <div 
                  key={i} 
                  className="absolute w-2 h-2 bg-white rounded-full animate-ping"
                  style={{ 
                    left: `${(progress + (i * 10)) % 100}%`,
                    opacity: progress > 10 ? 0.6 : 0,
                    animationDuration: '1s'
                  }}
                ></div>
              ))}
            </div>
            
            <div className="z-10 bg-black/80 px-8 py-3 rounded-full border border-white/10 backdrop-blur-2xl shadow-2xl">
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500 animate-pulse">Syncing Protocols</p>
            </div>
          </div>

          {/* User 2 */}
          <div className="flex flex-col items-center gap-6 animate-in slide-in-from-right duration-1000">
            <div className={`w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] border-4 overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.2)] transition-all transform hover:scale-105 ${isGold ? 'border-amber-500' : 'border-slate-400'}`}>
              <img src={user2.avatar} className="w-full h-full object-cover" alt={user2.name} />
            </div>
            <div>
              <p className="text-white font-black text-2xl uppercase tracking-tighter">{user2.name}</p>
              <p className="text-amber-500 text-[10px] font-black uppercase tracking-widest mt-1">{user2.location}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 max-w-lg mx-auto">
          <p className="text-white/40 text-sm font-medium tracking-wide uppercase">Establishing secure neural handshake between partner nodes...</p>
          <div className="flex justify-center gap-1.5">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className={`w-2 h-2 rounded-full transition-all duration-300 ${progress > (i * 20) ? 'bg-emerald-500 scale-125' : 'bg-white/10'}`}></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SyncOverlay;

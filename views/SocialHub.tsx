
import React, { useState, useEffect } from 'react';
import { ICONS, MOCK_USERS, MOCK_CELEBRITIES } from '../constants';
import { generateNetworkingIntro, getLocationInsights } from '../services/geminiService';

interface SocialHubProps {
  theme?: 'gold' | 'silver';
  isOnline?: boolean;
}

const InsightSkeleton: React.FC = () => (
  <div className="space-y-4">
    <div className="h-2 w-1/3 bg-white/10 shimmer rounded-full opacity-20"></div>
    <div className="space-y-2">
      <div className="h-3 w-full bg-white/5 shimmer rounded-full opacity-10"></div>
      <div className="h-3 w-[90%] bg-white/5 shimmer rounded-full opacity-10"></div>
      <div className="h-3 w-[75%] bg-white/5 shimmer rounded-full opacity-10"></div>
    </div>
  </div>
);

const SocialHub: React.FC<SocialHubProps> = ({ theme, isOnline = true }) => {
  const [currentUserIdx, setCurrentUserIdx] = useState(0);
  const [intro, setIntro] = useState<string | null>(null);
  const [locationInsight, setLocationInsight] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionProgress, setConnectionProgress] = useState(0);

  const nextPerson = () => {
    setCurrentUserIdx((prev) => (prev + 1) % MOCK_USERS.length);
    setIntro(null);
    setLocationInsight(null);
  };

  const currentPerson = MOCK_USERS[currentUserIdx];
  const userMe = { name: 'Alex Rivera', avatar: 'https://picsum.photos/seed/alex/200', role: 'Global Partner', location: 'USA' };

  const handleConnect = async () => {
    if (!isOnline || isConnecting) return;
    
    setIsConnecting(true);
    setConnectionProgress(0);
    
    const interval = setInterval(() => {
      setConnectionProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    const aiPromise = generateNetworkingIntro(userMe, currentPerson);
    
    const [text] = await Promise.all([
      aiPromise,
      new Promise(resolve => setTimeout(resolve, 2500))
    ]);

    setIntro(text);
    setIsConnecting(false);
    setConnectionProgress(0);
    clearInterval(interval);
  };

  const fetchLocationInsight = async () => {
    if (!isOnline) return;
    const insight = await getLocationInsights(currentPerson.location);
    setLocationInsight(insight);
  };

  useEffect(() => {
    if (isOnline) {
      fetchLocationInsight();
    }
  }, [currentUserIdx, isOnline]);

  const isGold = theme === 'gold';
  const cardBg = isGold ? 'bg-amber-950/80 border-amber-900/50' : 'bg-white/40 border-slate-300';

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-right duration-500 pb-20 relative">
      
      {isConnecting && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 bg-black/80 backdrop-blur-2xl animate-in fade-in">
          <div className="w-full max-w-2xl text-center space-y-12">
            <div className="relative flex items-center justify-between px-12">
              <div className="flex flex-col items-center gap-4 animate-in slide-in-from-left duration-1000">
                <div className={`w-32 h-32 rounded-[2.5rem] border-4 overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.3)] ${isGold ? 'border-amber-500' : 'border-slate-400'}`}>
                  <img src={userMe.avatar} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-white font-black text-xl">{userMe.name}</p>
                </div>
              </div>

              <div className="flex-1 px-8 relative h-32 flex flex-col items-center justify-center">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className={`w-full h-[2px] ${isGold ? 'bg-amber-500/20' : 'bg-white/10'}`}></div>
                  <div className={`absolute left-0 h-[3px] bg-emerald-500 shadow-[0_0_20px_#10b981] transition-all duration-100 ease-linear`} style={{ width: `${connectionProgress}%` }}></div>
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500 animate-pulse">Syncing Protocols</p>
              </div>

              <div className="flex flex-col items-center gap-4 animate-in slide-in-from-right duration-1000">
                <div className={`w-32 h-32 rounded-[2.5rem] border-4 overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.3)] ${isGold ? 'border-amber-500' : 'border-slate-400'}`}>
                  <img src={currentPerson.avatar} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-white font-black text-xl">{currentPerson.name}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="text-center mb-12">
        <h2 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent uppercase tracking-tighter">Global Networking Hub</h2>
        <p className="text-amber-500/60 max-w-lg mx-auto font-medium">Discover talent across the world nodes. AI introduction protocols are online.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
            <div className="bg-amber-950 border border-amber-800/50 rounded-[40px] p-8 shadow-2xl relative overflow-hidden group brushed-metal">
                <div className="relative z-10 text-center space-y-6">
                    <div className="inline-block relative">
                        <img src={currentPerson.avatar.replace('200', '400')} className="w-48 h-48 rounded-[30px] object-cover border-4 border-amber-900 shadow-xl group-hover:scale-105 transition-transform" />
                        <div className={`absolute -bottom-2 -right-2 w-8 h-8 border-4 border-amber-950 rounded-full ${currentPerson.status === 'online' ? 'bg-green-500 shadow-green-500/40' : 'bg-slate-500'}`}></div>
                    </div>

                    <div>
                        <h3 className="text-2xl font-black text-amber-50">{currentPerson.name}</h3>
                        <span className="bg-amber-500 text-amber-950 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest mt-2 inline-block">{currentPerson.role}</span>
                        <p className="text-amber-700 text-sm flex items-center justify-center gap-1 mt-2 font-bold"><ICONS.Map /> {currentPerson.location}</p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex gap-2 justify-center">
                            <button className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 via-amber-600 to-amber-900 text-amber-50 flex items-center justify-center hover:scale-110 transition-transform"><ICONS.Instagram /></button>
                            <button className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center hover:scale-110 transition-transform"><ICONS.WhatsApp /></button>
                        </div>
                        <div className="flex gap-4 justify-center pt-2">
                            <button onClick={nextPerson} className="w-14 h-14 bg-amber-900/50 hover:bg-amber-800 border border-amber-500/10 rounded-2xl flex items-center justify-center transition-all">✕</button>
                            <button onClick={handleConnect} disabled={isConnecting || !isOnline} className="flex-1 h-14 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 rounded-2xl font-black transition-all flex items-center justify-center gap-2 uppercase tracking-widest shadow-2xl">
                                <ICONS.Heart /> <span>{isOnline ? 'Neural Connect' : 'Disconnected'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
            <div className="bg-amber-950 border border-amber-800/50 rounded-3xl p-6 shadow-xl backdrop-blur-xl">
                <h4 className="font-bold mb-4 flex items-center gap-2 text-amber-500 uppercase tracking-widest text-sm"><ICONS.Sparkles /> Local Market Insights</h4>
                {locationInsight ? (
                    <div className="p-4 bg-amber-900/20 rounded-2xl border border-amber-500/10 leading-relaxed text-sm text-amber-100/70 italic font-medium">{locationInsight}</div>
                ) : <InsightSkeleton />}
            </div>

            <div className="bg-amber-950 border border-amber-800/50 rounded-3xl p-6 shadow-xl backdrop-blur-xl min-h-[220px]">
                <h4 className="font-bold mb-4 flex items-center gap-2 text-amber-500 uppercase tracking-widest text-sm"><ICONS.Sparkles /> AI Neural Intro</h4>
                {intro ? (
                    <div className="space-y-4 animate-in fade-in slide-in-from-left duration-300">
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl relative overflow-hidden italic text-sm text-amber-50 font-medium">"{intro}"</div>
                        <button className="w-full py-3.5 bg-amber-900/50 border border-amber-500/20 hover:bg-emerald-500 hover:text-emerald-950 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Initiate Neural Shoutout</button>
                    </div>
                ) : (isConnecting ? <InsightSkeleton /> : <div className="h-40 flex items-center justify-center border-2 border-dashed border-amber-800/30 rounded-2xl bg-amber-900/5"><p className="text-amber-800 text-sm font-bold opacity-60">Establish neural connect to unlock AI Intro</p></div>)}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-amber-950 border border-amber-800/50 p-6 rounded-3xl text-center shadow-xl">
                    <p className="text-3xl font-black text-amber-50">1.2k</p>
                    <p className="text-[10px] text-amber-500/40 uppercase font-black tracking-widest mt-1">Common Nodes</p>
                </div>
                <div className="bg-amber-950 border border-amber-800/50 p-6 rounded-3xl text-center shadow-xl">
                    <p className="text-3xl font-black text-emerald-500">98%</p>
                    <p className="text-[10px] text-amber-500/40 uppercase font-black tracking-widest mt-1">Accuracy Pulse</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SocialHub;

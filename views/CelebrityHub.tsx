
import React, { useState, useEffect } from 'react';
import { MOCK_CELEBRITIES, ICONS } from '../constants';
import { User } from '../types';
import Tooltip from '../components/Tooltip';
import { getCelebritySpecificNews, getCelebrityNews } from '../services/geminiService';

interface CelebrityHubProps {
  theme?: 'gold' | 'silver';
}

const PulseSkeleton: React.FC = () => (
  <div className="space-y-6">
    <div className="h-32 w-full shimmer rounded-[2rem] opacity-10"></div>
    <div className="space-y-4">
       <div className="h-3 w-1/4 shimmer rounded opacity-20"></div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="h-20 shimmer rounded-2xl opacity-10"></div>
          <div className="h-20 shimmer rounded-2xl opacity-10"></div>
       </div>
    </div>
  </div>
);

const CelebrityHub: React.FC<CelebrityHubProps> = ({ theme = 'gold' }) => {
  const [selectedCel, setSelectedCel] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [celNews, setCelNews] = useState<{ text: string; sources: any[]; quotaExceeded?: boolean } | null>(null);
  const [globalNews, setGlobalNews] = useState<{ text: string; sources: any[]; quotaExceeded?: boolean } | null>(null);
  const [loadingCelNews, setLoadingCelNews] = useState(false);
  const [loadingGlobalNews, setLoadingGlobalNews] = useState(false);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchGlobalPulse();
  }, []);

  const fetchGlobalPulse = async () => {
    setLoadingGlobalNews(true);
    const news = await getCelebrityNews();
    setGlobalNews(news);
    setLoadingGlobalNews(false);
  };

  const isGold = theme === 'gold';
  const cardBg = isGold ? 'bg-amber-950 border-amber-900 shadow-2xl' : 'bg-white border-slate-300 shadow-xl';
  const textColor = isGold ? 'text-amber-50' : 'text-slate-900';
  const accentText = isGold ? 'text-amber-500' : 'text-slate-600';
  const primaryBtn = isGold ? 'bg-amber-500 text-amber-950 hover:bg-amber-400' : 'bg-slate-700 text-white hover:bg-slate-800';

  const handleSelectCelebrity = async (cel: User) => {
    setSelectedCel(cel);
    setLoadingCelNews(true);
    setCelNews(null);
    const news = await getCelebritySpecificNews(cel.name);
    setCelNews(news);
    setLoadingCelNews(false);
  };

  const toggleFollow = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFollowingIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredCelebrities = MOCK_CELEBRITIES.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto theme-transition pb-20">
      <div className={`${isGold ? 'bg-amber-500/10 border-amber-500/20' : 'bg-white/60 border-slate-300'} border h-12 rounded-2xl flex items-center overflow-hidden backdrop-blur-xl relative`}>
        <div className={`h-full px-6 flex items-center gap-2 z-10 ${isGold ? 'bg-amber-500 text-amber-950' : 'bg-slate-800 text-white'} font-black text-[9px] uppercase tracking-widest shadow-xl`}>
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          Shoutout Live Pulse
        </div>
        <div className="flex-1 px-6 overflow-hidden">
          {loadingGlobalNews ? (
            <div className="h-4 w-full shimmer opacity-20 rounded-full"></div>
          ) : globalNews?.quotaExceeded ? (
            <div className="text-[10px] font-bold text-red-500 flex items-center gap-2">
              Neural Link Interrupted: API Quota Exceeded. 
              <button onClick={fetchGlobalPulse} className="underline uppercase tracking-tighter">Retry Sync</button>
            </div>
          ) : (
            <div className="flex items-center gap-8 animate-marquee whitespace-nowrap">
              <span className={`text-[10px] font-bold ${accentText}`}>{globalNews?.text.slice(0, 150)}...</span>
              <span className={`text-[10px] font-bold ${accentText}`}>•</span>
              <span className={`text-[10px] font-bold ${accentText}`}>Global Shoutout Shouts up 24% this week.</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className={`text-5xl font-black uppercase tracking-tighter ${textColor}`}>Celebrity Hub</h2>
          <p className={`${accentText} font-medium text-lg`}>Global icons, world-class influencers, and legendary nodes.</p>
        </div>
        <div className="relative w-full md:w-80">
          <input 
            type="text" 
            placeholder="Search icons..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-12 pr-6 py-4 rounded-2xl outline-none border transition-all ${isGold ? 'bg-black/20 border-white/5 text-amber-50 focus:border-amber-500' : 'bg-white border-slate-300 text-slate-900 focus:border-slate-500 shadow-inner'}`}
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-40">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredCelebrities.map((cel) => {
          const isFollowing = followingIds.has(cel.id);
          return (
            <div key={cel.id} onClick={() => handleSelectCelebrity(cel)} className={`${cardBg} group rounded-[2.5rem] p-8 relative overflow-hidden cursor-pointer transition-all hover:scale-[1.02] border brushed-metal`}>
              <div className="absolute top-4 left-4 z-20">
                 <div className="bg-emerald-500 text-emerald-950 px-2.5 py-1 rounded-xl text-[8px] font-black uppercase tracking-widest flex items-center gap-1 shadow-lg">🔥 Trending</div>
              </div>
              <div className="relative z-10 text-center space-y-4">
                <div className="inline-block relative">
                  <img src={cel.avatar} className="w-32 h-32 rounded-3xl object-cover border-4 border-amber-500/20 shadow-xl" alt={cel.name} />
                  <div className="absolute -bottom-2 -right-2 bg-amber-950 rounded-full p-1 border border-white/10"><ICONS.Verified /></div>
                </div>
                <h3 className={`text-xl font-black ${textColor}`}>{cel.name}</h3>
                <button onClick={(e) => toggleFollow(cel.id, e)} className={`w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${isFollowing ? 'bg-emerald-500 text-emerald-950 border-emerald-400' : (isGold ? 'bg-amber-900/40 text-amber-500 border-amber-800 hover:bg-amber-800' : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200')}`}>{isFollowing ? '✓ Following' : '+ Follow'}</button>
              </div>
            </div>
          );
        })}
      </div>

      {selectedCel && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className={`${cardBg} w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-[3rem] p-10 relative ${textColor} brushed-metal border-t border-white/10 shadow-3xl no-scrollbar`}>
            <button onClick={() => setSelectedCel(null)} className="absolute top-8 right-8 text-2xl opacity-40 hover:opacity-100 transition-opacity">✕</button>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 space-y-6">
                <img src={selectedCel.avatar} className="w-full aspect-square rounded-[2rem] object-cover shadow-2xl border-2 border-white/10" alt={selectedCel.name} />
                <button onClick={(e) => toggleFollow(selectedCel.id, e)} className={`w-full py-4 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl ${followingIds.has(selectedCel.id) ? 'bg-emerald-500 text-emerald-950' : primaryBtn}`}>{followingIds.has(selectedCel.id) ? '✓ Following' : '+ Follow Icon'}</button>
              </div>

              <div className="lg:col-span-8 space-y-8">
                <h2 className="text-6xl font-black uppercase tracking-tighter mb-2 leading-none">{selectedCel.name}</h2>
                <div className="space-y-6 pt-6 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 opacity-50"><ICONS.Globe /> Real-Time Pulse</h4>
                  </div>
                  {loadingCelNews ? <PulseSkeleton /> : celNews?.quotaExceeded ? (
                    <div className="p-10 text-center space-y-4 rounded-[2.5rem] bg-red-500/5 border border-red-500/10">
                      <div className="text-red-500 mx-auto w-12 h-12 flex items-center justify-center bg-red-500/10 rounded-2xl mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
                      </div>
                      <h5 className="font-black uppercase text-sm text-red-500">Node Sync Limited</h5>
                      <p className="text-xs opacity-50 max-w-sm mx-auto">This node's intelligence relay is currently over capacity. High-priority bandwidth is available via <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline">paid configuration</a>.</p>
                      <button 
                        onClick={() => handleSelectCelebrity(selectedCel)}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isGold ? 'bg-amber-500 text-amber-950' : 'bg-slate-700 text-white'}`}
                      >
                        Retry Telemetry
                      </button>
                    </div>
                  ) : celNews ? (
                    <div className="space-y-6">
                      <div className={`p-8 rounded-[2.5rem] bg-black/30 border border-white/5 text-sm leading-relaxed opacity-90 whitespace-pre-wrap font-medium ${isGold ? 'text-amber-100' : 'text-slate-800'}`}>{celNews.text}</div>
                      {celNews.sources?.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {celNews.sources.map((chunk: any, i: number) => chunk.web && (
                            <a key={i} href={chunk.web.uri} target="_blank" className={`group p-4 rounded-2xl border ${isGold ? 'bg-amber-900/10 border-amber-500/10' : 'bg-slate-50 border-slate-200'}`}>
                              <p className="text-[10px] font-black uppercase truncate group-hover:text-emerald-500 transition-colors">{chunk.web.title || "Source Node"}</p>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : <div className="p-10 text-center border-2 border-dashed border-white/5 rounded-[2.5rem] opacity-30 italic font-black uppercase tracking-widest text-[10px]">Telemetry unavailable</div>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CelebrityHub;

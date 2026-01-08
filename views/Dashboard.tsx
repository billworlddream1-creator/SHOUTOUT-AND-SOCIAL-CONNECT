
import React, { useState, useEffect } from 'react';
import { MOCK_MEETINGS, MOCK_USERS, MOCK_CELEBRITIES, ICONS } from '../constants';
import { User } from '../types';
import { getCelebrityNews } from '../services/geminiService';
import Tooltip from '../components/Tooltip';

interface DashboardProps {
  user: User | null;
  onJoinMeeting: (id: string) => void;
  theme: 'gold' | 'silver';
}

const NewsSkeleton: React.FC = () => (
  <div className="space-y-6 py-6">
    <div className="h-4 w-1/2 shimmer rounded-lg opacity-20"></div>
    <div className="space-y-3">
      <div className="h-20 w-full shimmer rounded-2xl opacity-10"></div>
      <div className="h-20 w-full shimmer rounded-2xl opacity-10"></div>
      <div className="h-20 w-full shimmer rounded-2xl opacity-10"></div>
    </div>
    <div className="pt-6 border-t border-white/5">
       <div className="h-3 w-1/4 shimmer rounded-lg opacity-20 mb-4"></div>
       <div className="flex gap-2">
         <div className="h-8 w-24 shimmer rounded-xl opacity-10"></div>
         <div className="h-8 w-32 shimmer rounded-xl opacity-10"></div>
       </div>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ user, onJoinMeeting, theme }) => {
  const [salutation, setSalutation] = useState('');
  const [news, setNews] = useState<{ text: string; sources: any[]; quotaExceeded?: boolean } | null>(null);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [loadingNews, setLoadingNews] = useState(false);

  useEffect(() => {
    const hours = new Date().getHours();
    if (hours < 12) setSalutation('Welcome Morning');
    else if (hours < 18) setSalutation('Good Day');
    else setSalutation('Evening Vibes');
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoadingNews(true);
    const data = await getCelebrityNews();
    setNews(data);
    setLoadingNews(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-emerald-500';
      case 'busy': return 'bg-amber-400';
      case 'offline': return 'bg-slate-400';
      default: return 'bg-slate-400';
    }
  };

  const isGold = theme === 'gold';
  const cardBg = isGold ? 'bg-amber-950 border-amber-900 shadow-2xl' : 'bg-slate-200/90 border-slate-400/40 shadow-xl';
  const primaryBtn = isGold ? 'bg-amber-500 text-amber-950 hover:bg-amber-400' : 'bg-slate-700 text-white hover:bg-slate-800 shadow-md shadow-slate-900/10';
  const secondaryBtn = isGold ? 'bg-amber-900 border-amber-800 text-amber-500 hover:bg-amber-800' : 'bg-slate-300 border-slate-400/50 text-slate-700 hover:bg-slate-400/30';
  const accentText = isGold ? 'text-amber-500' : 'text-slate-600';
  const textColor = isGold ? 'text-amber-50' : 'text-slate-900';

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto theme-transition">
      {showNewsModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in">
          <div className={`${cardBg} w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl p-8 relative ${textColor} brushed-metal`}>
            <button onClick={() => setShowNewsModal(false)} className={`absolute top-6 right-6 ${accentText} hover:text-slate-900 transition-colors text-2xl`}>✕</button>
            <h3 className={`text-2xl font-black uppercase tracking-widest mb-6 flex items-center gap-3 ${accentText}`}>
              <ICONS.Globe /> Shoutout Global Pulse
            </h3>
            <div className={`${isGold ? 'text-amber-100/80' : 'text-slate-700'} leading-relaxed font-medium`}>
              {loadingNews ? (
                <NewsSkeleton />
              ) : news?.quotaExceeded ? (
                <div className="text-center py-10 space-y-6">
                  <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-3xl flex items-center justify-center mx-auto shadow-inner border border-red-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
                  </div>
                  <h4 className="text-xl font-black uppercase text-red-500">Neural Link Throttled</h4>
                  <p className="text-sm opacity-60">The Global Intelligence Node has reached its session limit. Please wait or check your <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline hover:text-red-400">billing configuration</a>.</p>
                  <button 
                    onClick={fetchNews}
                    className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${isGold ? 'bg-amber-500 text-amber-950' : 'bg-slate-700 text-white'}`}
                  >
                    Retry Sync
                  </button>
                </div>
              ) : (
                <>
                  <div className={`prose prose-slate max-w-none ${isGold ? 'prose-invert text-amber-100/90' : 'text-slate-800'}`}>
                    {news?.text.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                  </div>
                  {news?.sources?.length ? (
                    <div className={`pt-6 border-t ${isGold ? 'border-amber-900' : 'border-slate-400/50'} mt-6`}>
                      <p className={`text-[10px] font-black uppercase tracking-widest ${accentText} mb-3`}>Shoutout Intelligence Node</p>
                      <div className="flex flex-wrap gap-2">
                        {news.sources.map((chunk: any, i: number) => chunk.web && (
                            <a key={i} href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className={`text-[10px] ${secondaryBtn} px-3 py-2 rounded-xl border transition-all truncate max-w-[240px]`}>
                              {chunk.web.title || chunk.web.uri}
                            </a>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <div className={`${cardBg} rounded-[2.5rem] p-12 relative overflow-hidden group border brushed-metal`}>
                <div className="relative z-10">
                    <h2 className={`text-5xl font-black mb-3 ${textColor} tracking-tighter`}>{salutation}, {user?.name.split(' ')[0]}!</h2>
                    <p className={`${accentText} max-w-md font-medium text-lg leading-snug`}>Your personal gateway to Shoutout & Social Connect. Connect. Collaborate. Lead.</p>
                    <div className="flex gap-4 mt-12">
                        <Tooltip text="Start an instant node session" theme={theme}>
                          <button 
                              onClick={() => onJoinMeeting('new-instant')}
                              className={`px-8 py-4 ${primaryBtn} font-black rounded-2xl shadow-xl transition-all transform hover:scale-[1.02]`}
                          >
                              Quick Connect
                          </button>
                        </Tooltip>
                        <Tooltip text="Fetch live global intelligence" theme={theme}>
                          <button onClick={() => setShowNewsModal(true)} className={`px-8 py-4 ${secondaryBtn} font-bold rounded-2xl flex items-center gap-2 border`}>
                              <ICONS.Globe /> World Pulse
                          </button>
                        </Tooltip>
                    </div>
                </div>
            </div>

            <section>
                <div className="flex items-center justify-between mb-8">
                    <h3 className={`text-xl font-black flex items-center gap-3 ${textColor} uppercase tracking-tighter`}>
                        <div className={`w-1.5 h-6 ${isGold ? 'bg-amber-500' : 'bg-slate-700'} rounded-full`}></div>
                        Upcoming Sessions
                    </h3>
                    <button className={`text-[10px] font-black ${accentText} hover:text-slate-900 transition-colors uppercase tracking-widest ${isGold ? 'bg-amber-950 border-amber-900' : 'bg-slate-300/50 border-slate-400'} px-4 py-2 rounded-full border`}>Full Schedule</button>
                </div>
                <div className="space-y-4">
                    {MOCK_MEETINGS.map(meeting => (
                        <div key={meeting.id} className={`${cardBg} p-6 rounded-3xl flex items-center justify-between hover:border-slate-500 transition-all group border`}>
                            <div className="flex items-center gap-6">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${
                                    meeting.type === 'class' ? primaryBtn : 
                                    isGold ? 'bg-amber-900 text-amber-100' : 'bg-slate-300 text-slate-600 border border-slate-400/30'
                                }`}>
                                    <ICONS.Video />
                                </div>
                                <div>
                                    <h4 className={`text-lg font-bold group-hover:${isGold ? 'text-amber-400' : 'text-slate-900'} transition-colors ${textColor}`}>{meeting.title}</h4>
                                    <p className={`text-[10px] ${accentText} font-black uppercase tracking-widest mt-1`}>{meeting.startTime} • {meeting.participants.length} Active Nodes</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <Tooltip text="Set node notification" theme={theme}>
                                  <button className={`p-3 rounded-xl border ${secondaryBtn} transition-all`}>
                                      <ICONS.Bell />
                                  </button>
                                </Tooltip>
                                <Tooltip text="Connect to this session" theme={theme}>
                                  <button 
                                      onClick={() => onJoinMeeting(meeting.id)}
                                      className={`px-8 py-3 ${primaryBtn} font-bold rounded-2xl text-xs uppercase tracking-widest transition-all`}
                                  >
                                      JOIN
                                  </button>
                                </Tooltip>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>

        <div className="space-y-8">
            <section className={`${cardBg} rounded-[2.5rem] p-8 relative border brushed-metal`}>
                <div className={`flex items-center justify-between mb-8 border-b ${isGold ? 'border-amber-900' : 'border-slate-400/40'} pb-4`}>
                    <h3 className={`text-xs font-black flex items-center gap-3 ${textColor} uppercase tracking-widest`}>
                        <div className="w-2.5 h-2.5 bg-emerald-600 rounded-full animate-pulse"></div>
                        Global Icons
                    </h3>
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                  {MOCK_CELEBRITIES.slice(0, 3).map(cel => (
                    <div key={cel.id} className="min-w-[80px] text-center space-y-1">
                      <img src={cel.avatar} className="w-16 h-16 rounded-2xl object-cover border border-white/10" alt="" />
                      <p className="text-[8px] font-black uppercase truncate">{cel.name}</p>
                    </div>
                  ))}
                </div>
            </section>

            <section className={`${cardBg} rounded-[2.5rem] p-8 relative border brushed-metal`}>
                <div className={`flex items-center justify-between mb-8 border-b ${isGold ? 'border-amber-900' : 'border-slate-400/40'} pb-4`}>
                    <h3 className={`text-xs font-black flex items-center gap-3 ${textColor} uppercase tracking-widest`}>
                        <div className="w-2.5 h-2.5 bg-emerald-600 rounded-full animate-pulse"></div>
                        Shoutout Social Hub
                    </h3>
                </div>
                <div className="space-y-4">
                    {MOCK_USERS.map(user => (
                        <div key={user.id} className={`flex items-center justify-between group cursor-pointer hover:bg-slate-400/20 p-2 rounded-2xl transition-all`}>
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <img src={user.avatar} className={`w-12 h-12 rounded-2xl border ${isGold ? 'border-amber-900' : 'border-slate-400'} transition-all object-cover shadow-sm`} alt={user.name} />
                                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 ${isGold ? 'border-amber-950' : 'border-slate-300'} rounded-full shadow-md ${getStatusColor(user.status)}`}></div>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className={`text-sm font-bold ${textColor}`}>{user.name}</p>
                                    </div>
                                    <p className={`text-[10px] ${accentText} font-bold uppercase tracking-widest`}>{user.location}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

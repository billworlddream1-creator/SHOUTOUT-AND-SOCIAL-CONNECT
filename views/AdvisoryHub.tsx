
import React, { useState } from 'react';
import { ICONS, MOCK_USERS } from '../constants';
import { getAiAssistantResponse } from '../services/geminiService';

interface AdvisoryHubProps {
  theme?: 'gold' | 'silver';
  isOnline: boolean;
}

const ExpertSkeleton: React.FC = () => (
  <div className="p-4 rounded-3xl bg-black/5 border border-white/5 flex items-center justify-between group animate-pulse">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl shimmer opacity-10"></div>
      <div className="space-y-2">
        <div className="h-3 w-32 shimmer rounded-full opacity-10"></div>
        <div className="h-2 w-20 shimmer rounded-full opacity-10"></div>
      </div>
    </div>
    <div className="w-10 h-10 rounded-xl shimmer opacity-10"></div>
  </div>
);

const AdvisoryHub: React.FC<AdvisoryHubProps> = ({ theme, isOnline }) => {
  const [query, setQuery] = useState('');
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isProvisioning, setIsProvisioning] = useState(false); // For experts loading demo
  const [selectedTopic, setSelectedTopic] = useState('Professional Growth');

  const advisors = MOCK_USERS.filter(u => u.role === 'Moderator' || u.role === 'Admin' || u.role === 'Speaker');

  const handleSeekAiAdvice = async () => {
    if (!query.trim() || !isOnline) return;
    setIsLoading(true);
    const response = await getAiAssistantResponse(`Professional advice regarding ${selectedTopic}: ${query}`);
    setAiAdvice(response);
    setIsLoading(false);
  };

  const isGold = theme === 'gold';
  const cardBg = isGold ? 'bg-amber-950 border-amber-900 shadow-2xl' : 'bg-slate-200/90 border-slate-400/40 shadow-xl';
  const accentText = isGold ? 'text-amber-500' : 'text-slate-600';
  const textColor = isGold ? 'text-amber-50' : 'text-slate-900';
  const primaryBtn = isGold ? 'bg-amber-500 text-amber-950 hover:bg-amber-400' : 'bg-slate-700 text-white hover:bg-slate-800';

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className={`text-5xl font-black uppercase tracking-tighter ${textColor}`}>Advisory Hub</h2>
          <p className={`${accentText} font-medium text-lg`}>Consult with Global Experts or Integrated AI Nodes.</p>
        </div>
        <div className="flex gap-2">
            {['Career', 'Tech', 'Ethics', 'General'].map(t => (
                <button 
                  key={t}
                  onClick={() => setSelectedTopic(t)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${selectedTopic === t ? primaryBtn : 'bg-black/10 border-white/5'}`}
                >
                    {t}
                </button>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
            <div className={`${cardBg} p-10 rounded-[3rem] border brushed-metal relative overflow-hidden`}>
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 bg-indigo-500/10 text-indigo-500 rounded-2xl flex items-center justify-center"><ICONS.Sparkles /></div>
                    <div>
                        <h3 className={`text-xl font-black uppercase ${textColor}`}>Global Insight AI</h3>
                        <p className={`text-[10px] font-black uppercase tracking-widest ${accentText}`}>Immediate Technical & Professional Advisory</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="relative">
                        <textarea 
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Describe your challenge for our global model..."
                          className={`w-full h-40 p-6 rounded-[2rem] outline-none border transition-all focus:border-indigo-500/50 ${isGold ? 'bg-black/40 border-white/5 text-amber-50' : 'bg-white border-slate-300 text-slate-900'}`}
                        />
                        <button 
                          onClick={handleSeekAiAdvice}
                          disabled={isLoading || !query.trim()}
                          className={`absolute bottom-6 right-6 px-8 py-3 bg-indigo-600 text-white font-black rounded-xl text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-500/20 hover:bg-indigo-500 transition-all transform active:scale-95 disabled:opacity-50`}
                        >
                            {isLoading ? 'Synthesizing...' : 'Seek Advice'}
                        </button>
                    </div>

                    {isLoading ? (
                      <div className="p-8 rounded-[2rem] bg-indigo-500/5 border border-indigo-500/10">
                        <ExpertSkeleton />
                      </div>
                    ) : aiAdvice && (
                        <div className="animate-in slide-in-from-bottom-4 duration-500">
                             <div className={`p-8 rounded-[2rem] border ${isGold ? 'bg-amber-500/10 border-amber-500/20 text-amber-100' : 'bg-indigo-50/50 border-indigo-100 text-indigo-950'} font-medium leading-relaxed italic`}>
                                <div className="text-[8px] font-black uppercase tracking-widest mb-2 opacity-50 flex items-center gap-2">AI SYNERGY PROTOCOL <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div></div>
                                {aiAdvice}
                             </div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
            <div className={`${cardBg} p-8 rounded-[3rem] border brushed-metal h-full flex flex-col`}>
                <h3 className={`text-xs font-black uppercase tracking-widest ${textColor} mb-8 flex items-center gap-2`}>
                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
                    Verified Human Advisors
                </h3>
                <div className="space-y-4 flex-1 overflow-y-auto pr-2 no-scrollbar">
                    {isProvisioning ? (
                      <>
                        <ExpertSkeleton />
                        <ExpertSkeleton />
                        <ExpertSkeleton />
                      </>
                    ) : (
                      advisors.map(adv => (
                        <div key={adv.id} className="p-4 rounded-3xl bg-black/10 border border-white/5 flex items-center justify-between group hover:bg-white/5 transition-all">
                            <div className="flex items-center gap-4">
                                <img src={adv.avatar} className="w-12 h-12 rounded-xl border border-white/10" alt="" />
                                <div>
                                    <p className={`text-sm font-black ${textColor}`}>{adv.name}</p>
                                    <div className="flex gap-1 mt-1">
                                        <span className="text-[7px] font-black uppercase bg-emerald-500/20 text-emerald-500 px-1.5 py-0.5 rounded">Expert</span>
                                    </div>
                                </div>
                            </div>
                            <button className="p-3 bg-white/5 text-white/50 hover:bg-emerald-500 hover:text-emerald-950 rounded-xl transition-all"><ICONS.MessageCircle /></button>
                        </div>
                      ))
                    )}
                </div>
                <div className={`mt-8 p-6 rounded-[2rem] ${isGold ? 'bg-amber-500 text-amber-950' : 'bg-slate-700 text-white'} shadow-xl`}>
                    <p className="text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2"><ICONS.Sparkles /> Advisor Tip</p>
                    <p className="text-xs font-bold leading-relaxed">Direct human consulting provides empathetic professional bridge-building across global nodes.</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdvisoryHub;

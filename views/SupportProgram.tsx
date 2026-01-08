
import React, { useState, useEffect, useMemo } from 'react';
import { ICONS, MOCK_SUPPORT_ACTIVITIES, MOCK_USERS } from '../constants';
import { generateCreativeText } from '../services/geminiService';

interface SupportShoutoutProps {
  theme: 'gold' | 'silver';
}

const TIERS = [
  { id: 'seed', name: 'Seed Supporter', amount: 5, icon: '🌱', benefits: ['Special Badge', 'Ad-free', 'Discord Role'] },
  { id: 'sprout', name: 'Growth Sprout', amount: 50, icon: '🌿', benefits: ['AI Priority', 'Profile Themes', 'Beta Access'] },
  { id: 'tree', name: 'Core Pillar', amount: 250, icon: '🌳', benefits: ['Token Boost', 'Featured Status', 'Founder Wall'] },
  { id: 'forest', name: 'World Partner', amount: 1000, icon: '🌌', benefits: ['Direct Channel', 'Custom Branding', 'Lifetime Status'] },
];

const SupportShoutout: React.FC<SupportShoutoutProps> = ({ theme }) => {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [thankYouMessage, setThankYouMessage] = useState<string | null>(null);
  const [referralCount, setReferralCount] = useState(12); // Mock count
  const [shuffledSupporters, setShuffledSupporters] = useState(MOCK_SUPPORT_ACTIVITIES);

  const isGold = theme === 'gold';
  const cardBg = isGold ? 'bg-amber-950 border-amber-900 shadow-2xl' : 'bg-slate-200/90 border-slate-400/40 shadow-xl';
  const accentText = isGold ? 'text-amber-500' : 'text-slate-600';
  const primaryBtn = isGold ? 'bg-amber-500 text-amber-950 hover:bg-amber-400' : 'bg-slate-700 text-white hover:bg-slate-800';
  const earnings = Math.floor(referralCount / 5) * 2;

  // Random Supporter Shuffle Effect
  useEffect(() => {
    const interval = setInterval(() => {
      setShuffledSupporters([...MOCK_SUPPORT_ACTIVITIES].sort(() => Math.random() - 0.5));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSupport = async (tierName: string) => {
    setIsProcessing(true);
    const msg = await generateCreativeText(`a heartfelt thank you for a ${tierName} donation to Shoutout & Social Connect`, 'paragraph');
    setThankYouMessage(msg);
    setIsProcessing(false);
  };

  const currentSpotlight = shuffledSupporters[0];

  if (thankYouMessage) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center animate-in fade-in zoom-in-95">
        <div className={`w-24 h-24 rounded-full mx-auto mb-8 flex items-center justify-center text-5xl ${isGold ? 'bg-amber-500 text-amber-950' : 'bg-slate-700 text-white'}`}><ICONS.Heart /></div>
        <h2 className="text-4xl font-black uppercase mb-6">Gratitude!</h2>
        <div className={`${cardBg} p-10 rounded-[3rem] border brushed-metal italic`}>{thankYouMessage}</div>
        <button onClick={() => setThankYouMessage(null)} className={`mt-10 px-8 py-4 ${primaryBtn} font-black rounded-2xl uppercase tracking-widest text-xs transition-all`}>Return</button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20 theme-transition">
      <div className="text-center space-y-4">
        <h2 className={`text-5xl font-black uppercase tracking-tighter ${isGold ? 'text-amber-50' : 'text-slate-900'}`}>Support Shoutout & Social Connect</h2>
        <p className={`${accentText} max-w-2xl mx-auto text-lg font-medium`}>Empowering a global network of connection through collective contribution.</p>
      </div>

      {/* Randomized Supporter Spotlight Ticker */}
      <div className={`${cardBg} p-4 rounded-3xl border flex items-center gap-6 overflow-hidden relative`}>
        <div className="bg-emerald-500 text-white px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] whitespace-nowrap z-10 shadow-lg">Supporter Spotlight</div>
        <div className="flex-1 flex items-center gap-4 animate-in slide-in-from-right-full duration-[5000ms]">
            <img src={`https://picsum.photos/seed/${currentSpotlight.userName}/100`} className="w-8 h-8 rounded-lg border border-white/20" alt="" />
            <p className="text-xs font-bold whitespace-nowrap">
              <span className={accentText}>{currentSpotlight.userName}</span>
              <span className="mx-2 opacity-30">•</span>
              <span className="text-emerald-500 uppercase tracking-widest text-[9px]">{currentSpotlight.tier}</span>
              <span className="ml-2 opacity-50">just fueled the platform!</span>
            </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Referee Program Section */}
        <div className={`${cardBg} p-10 rounded-[3rem] border brushed-metal relative overflow-hidden group`}>
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h3 className={`text-2xl font-black uppercase tracking-tighter mb-2 ${isGold ? 'text-amber-50' : 'text-slate-900'}`}>Referee Economy</h3>
                    <p className={`text-[10px] ${accentText} font-black uppercase tracking-widest`}>Earn $2/mo per 5 global referrals</p>
                </div>
                <div className="text-right">
                    <p className={`text-[10px] font-black uppercase tracking-widest ${accentText}`}>Active Income</p>
                    <p className="text-3xl font-black text-emerald-500">${earnings.toFixed(2)}<span className="text-xs opacity-50 ml-1">/mo</span></p>
                </div>
            </div>

            <div className="space-y-6">
                <div className="relative">
                    <div className="flex justify-between text-[10px] font-black uppercase mb-2">
                        <span className={accentText}>Progress to Next Tier</span>
                        <span className={isGold ? 'text-amber-50' : 'text-slate-900'}>{referralCount % 5} / 5</span>
                    </div>
                    <div className={`h-4 ${isGold ? 'bg-black/40' : 'bg-white/50'} rounded-full overflow-hidden border border-white/5 shadow-inner`}>
                        <div className="h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all duration-1000" style={{ width: `${(referralCount % 5) * 20}%` }}></div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="p-5 rounded-3xl bg-black/10 border border-white/5 text-center">
                        <p className="text-2xl font-black">{referralCount}</p>
                        <p className={`text-[8px] font-black uppercase tracking-widest ${accentText}`}>Global Referees</p>
                    </div>
                    <div className="p-5 rounded-3xl bg-black/10 border border-white/5 text-center">
                        <p className="text-2xl font-black">{Math.floor(referralCount / 5)}</p>
                        <p className={`text-[8px] font-black uppercase tracking-widest ${accentText}`}>Profit Tiers Met</p>
                    </div>
                </div>

                <div className={`p-6 rounded-[2rem] ${isGold ? 'bg-amber-900/30' : 'bg-slate-300/30'} border border-white/5`}>
                   <p className="text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                       <ICONS.Globe /> Referral Node Link
                   </p>
                   <div className="flex items-center gap-3">
                       <code className="flex-1 text-[10px] font-mono p-3 bg-black/40 rounded-xl truncate">shoutout.app/ref/sh-{referralCount}x99</code>
                       <button className="p-3 bg-emerald-500 text-emerald-950 rounded-xl hover:bg-emerald-400 transition-all"><ICONS.Send /></button>
                   </div>
                </div>
            </div>
        </div>

        {/* Support Goals */}
        <div className={`${cardBg} p-10 rounded-[3rem] border brushed-metal flex flex-col justify-center`}>
            <div className="text-center space-y-4 mb-8">
                <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto"><ICONS.Cloud /></div>
                <h3 className="text-xl font-black uppercase">Infrastructure Pulse</h3>
                <p className={`text-xs ${accentText} font-medium`}>94% of global maintenance goals met through user support. New nodes deploying in South Africa.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
               {['High Latency Security', '24/7 Node Stability', 'AI Context Expansion', 'Quantum Link Active'].map(t => (
                   <div key={t} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-tight opacity-70">
                       <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                       {t}
                   </div>
               ))}
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {TIERS.map((tier) => (
          <div key={tier.id} className={`${cardBg} p-8 rounded-[3rem] border group hover:scale-[1.02] transition-all flex flex-col`}>
            <div className="text-4xl mb-4">{tier.icon}</div>
            <h4 className="text-lg font-black uppercase tracking-tighter mb-1">{tier.name}</h4>
            <div className={`text-3xl font-black mb-6 ${accentText}`}>${tier.amount}</div>
            <ul className="space-y-3 mb-8 flex-1">
              {tier.benefits.map((b, i) => <li key={i} className="text-xs font-bold flex items-center gap-2 opacity-70"><ICONS.Sparkles /> {b}</li>)}
            </ul>
            <button onClick={() => handleSupport(tier.name)} className={`w-full py-4 rounded-2xl ${primaryBtn} font-black text-[10px] uppercase tracking-widest`}>Support Now</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SupportShoutout;
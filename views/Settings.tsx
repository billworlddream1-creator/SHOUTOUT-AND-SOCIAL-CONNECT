
import React from 'react';
import { ICONS } from '../constants';

interface SettingsProps {
  theme: 'gold' | 'silver';
  soundAlerts: boolean;
  setSoundAlerts: (val: boolean) => void;
  inviteAlerts: boolean;
  setInviteAlerts: (val: boolean) => void;
}

const Settings: React.FC<SettingsProps> = ({ theme, soundAlerts, setSoundAlerts, inviteAlerts, setInviteAlerts }) => {
  const isGold = theme === 'gold';
  const cardBg = isGold ? 'bg-amber-950 border-amber-900 shadow-2xl' : 'bg-white border-slate-300 shadow-xl';
  const textColor = isGold ? 'text-amber-50' : 'text-slate-900';
  const accentText = isGold ? 'text-amber-500' : 'text-slate-600';

  const Toggle = ({ active, onToggle }: { active: boolean; onToggle: () => void }) => (
    <button 
      onClick={onToggle}
      className={`w-14 h-7 rounded-full relative transition-all duration-300 ${active ? 'bg-emerald-500' : 'bg-slate-700'}`}
    >
      <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all duration-300 ${active ? 'left-8' : 'left-1'}`} />
    </button>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20 theme-transition">
      <div>
        <h2 className={`text-5xl font-black uppercase tracking-tighter ${textColor}`}>Preferences</h2>
        <p className={`${accentText} font-medium text-lg`}>Configure your global node parameters and alerts.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <section className={`${cardBg} p-10 rounded-[3rem] border brushed-metal space-y-8`}>
          <h3 className="text-xl font-black uppercase tracking-widest flex items-center gap-3">
            <ICONS.Bell /> Notification Protocols
          </h3>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 rounded-2xl bg-black/10 border border-white/5">
              <div>
                <p className="font-bold text-lg">Sound Alerts</p>
                <p className="text-xs opacity-50 mt-1">Play neural feedback sounds for new messages and calls.</p>
              </div>
              <Toggle active={soundAlerts} onToggle={() => setSoundAlerts(!soundAlerts)} />
            </div>

            <div className="flex items-center justify-between p-6 rounded-2xl bg-black/10 border border-white/5">
              <div>
                <p className="font-bold text-lg">Invitation Alerts</p>
                <p className="text-xs opacity-50 mt-1">Enable visual popups for incoming meeting invitations.</p>
              </div>
              <Toggle active={inviteAlerts} onToggle={() => setInviteAlerts(!inviteAlerts)} />
            </div>
          </div>
        </section>

        <section className={`${cardBg} p-10 rounded-[3rem] border brushed-metal space-y-8`}>
          <h3 className="text-xl font-black uppercase tracking-widest flex items-center gap-3">
            <ICONS.Settings /> Node Identity
          </h3>
          <div className="grid grid-cols-2 gap-8 opacity-40 grayscale pointer-events-none">
             <div className="p-4 rounded-xl border border-white/5 bg-black/20">
                <p className="text-[10px] font-black uppercase tracking-widest mb-1">Node Version</p>
                <p className="text-sm font-bold">Shoutout Core v9.0</p>
             </div>
             <div className="p-4 rounded-xl border border-white/5 bg-black/20">
                <p className="text-[10px] font-black uppercase tracking-widest mb-1">Encrypted Link</p>
                <p className="text-sm font-bold">Level 4 Active</p>
             </div>
          </div>
          <p className="text-center text-[10px] font-black uppercase tracking-widest opacity-30 italic">Identity settings are currently locked by global admin.</p>
        </section>
      </div>
    </div>
  );
};

export default Settings;
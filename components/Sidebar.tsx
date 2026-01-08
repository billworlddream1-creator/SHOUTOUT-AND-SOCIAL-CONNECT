
import React from 'react';
import { AppView } from '../types';
import { ICONS } from '../constants';
import Tooltip from './Tooltip';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  onLogout: () => void;
  onOpenInvite?: () => void;
  theme: 'gold' | 'silver';
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, activeView, setActiveView, onLogout, onOpenInvite, theme }) => {
  const navItems = [
    { id: AppView.DASHBOARD, label: 'Dashboard', icon: ICONS.Home, desc: 'View global activity summary' },
    { id: AppView.MEETING, label: 'Meetings', icon: ICONS.Video, desc: 'Join or host video conferences' },
    { id: AppView.CHAT, label: 'Shouts', icon: ICONS.MessageCircle, desc: 'Real-time neural messaging' },
    { id: AppView.SOCIAL, label: 'Connect', icon: ICONS.Heart, desc: 'Global social matchmaking' },
    { id: AppView.CELEBRITY_HUB, label: 'Celebrity Hub', icon: ICONS.Star, desc: 'World icons and influencers' },
    { id: AppView.ADVISORY, label: 'Advisory Hub', icon: ICONS.FileText, desc: 'Consult AI and human experts' },
    { id: AppView.TRACKING, label: 'Analytics', icon: ICONS.BarChart, desc: 'Network node telemetry' },
    { id: AppView.CLOUD, label: 'Systems', icon: ICONS.Cloud, desc: 'Manage edge server nodes' },
    { id: AppView.SUPPORT, label: 'Support Shoutout', icon: ICONS.Sparkles, desc: 'Manage financial contributions' },
    { id: AppView.SETTINGS, label: 'Preferences', icon: ICONS.Settings, desc: 'Configure your node settings' },
  ];

  const sidebarBg = theme === 'gold' ? 'bg-amber-950 border-amber-900' : 'bg-slate-300 border-slate-400';
  const activeBtn = theme === 'gold' ? 'bg-amber-500 text-amber-950 shadow-[0_10px_20px_rgba(245,158,11,0.2)]' : 'bg-slate-700 text-white shadow-lg shadow-slate-900/20';
  const inactiveText = theme === 'gold' ? 'text-amber-500/60 hover:text-amber-400' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-400/20';
  const streamBtn = theme === 'gold' ? 'bg-amber-500 text-amber-950 hover:bg-amber-400' : 'bg-slate-100 text-slate-700 hover:bg-slate-200';
  const accentText = theme === 'gold' ? 'text-amber-500' : 'text-slate-800';

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-[60] md:relative
      ${isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full md:translate-x-0 md:w-0'} 
      ${sidebarBg} border-r flex flex-col h-full transition-all duration-300 ease-in-out overflow-hidden theme-transition
    `}>
      <div className="p-8 flex items-center justify-between whitespace-nowrap min-w-[256px]">
        <div className={`flex items-center gap-2 ${accentText}`}>
            <div className={`p-2 ${theme === 'gold' ? 'bg-amber-500/10' : 'bg-slate-400/30'} rounded-lg`}><ICONS.Sparkles /></div>
            <div className="flex flex-col -space-y-1">
              <span className={`font-black text-xl tracking-tighter uppercase ${theme === 'gold' ? 'text-amber-50' : 'text-slate-900'}`}>Shoutout</span>
              <span className={`text-[8px] font-black uppercase tracking-widest opacity-60 ${theme === 'gold' ? 'text-amber-500' : 'text-slate-600'}`}>& Social Connect</span>
            </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="md:hidden p-2 text-slate-500 hover:text-slate-900">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-1.5 mt-4 md:mt-0 min-w-[256px] overflow-y-auto no-scrollbar">
        {navItems.map((item) => (
          <Tooltip key={item.id} text={item.desc} theme={theme}>
            <button
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-4 p-3.5 rounded-2xl transition-all whitespace-nowrap ${
                activeView === item.id ? activeBtn + ' font-black' : inactiveText
              }`}
            >
              <div className="scale-110 flex-shrink-0"><item.icon /></div>
              <span className="text-sm font-bold">{item.label}</span>
            </button>
          </Tooltip>
        ))}
      </nav>

      <div className="p-4 space-y-4 min-w-[256px]">
        <div className={`${theme === 'gold' ? 'bg-amber-900/40 border-amber-800/50' : 'bg-slate-400/40 border-slate-500/20'} p-4 rounded-2xl border brushed-metal`}>
            <p className={`text-[10px] font-black ${theme === 'gold' ? 'text-amber-500' : 'text-slate-600'} uppercase tracking-widest mb-1`}>Economic Hub</p>
            <p className={`text-xs font-bold ${theme === 'gold' ? 'text-amber-100' : 'text-slate-800'}`}>Referral Earnings</p>
            <div className="flex gap-2 mt-3">
              <Tooltip text="Invite new network partners" theme={theme}>
                <button onClick={onOpenInvite} className={`flex-1 py-2 ${theme === 'gold' ? 'bg-emerald-600 text-white' : 'bg-emerald-700 text-white'} rounded-xl text-[10px] font-black transition-all shadow-sm uppercase tracking-widest`}>Invite</button>
              </Tooltip>
              <button onClick={() => setActiveView(AppView.SUPPORT)} className={`flex-1 py-2 ${streamBtn} rounded-xl text-[10px] font-black transition-all shadow-sm`}>EARN</button>
            </div>
        </div>
        <button onClick={onLogout} className={`w-full flex items-center gap-4 p-3.5 rounded-2xl ${inactiveText} hover:bg-red-500/10 hover:text-red-600 transition-all whitespace-nowrap`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
          <span className="text-sm font-bold">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

import React, { useState, useEffect, useCallback } from 'react';
import { AppView, User } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import MeetingRoom from './views/MeetingRoom';
import ChatRoom from './views/ChatRoom';
import SocialHub from './views/SocialHub';
import CelebrityHub from './views/CelebrityHub';
import TrackingManagement from './views/TrackingManagement';
import CloudControl from './views/CloudControl';
import Auth from './views/Auth';
import SupportShoutout from './views/SupportProgram';
import AdvisoryHub from './views/AdvisoryHub';
import Settings from './views/Settings';
import FloatingNarrator from './components/FloatingNarrator';
import { ICONS } from './constants';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import ErrorBoundary from './components/ErrorBoundary';

const LoadingScreen: React.FC<{ theme: 'gold' | 'silver' }> = ({ theme }) => {
  const isGold = theme === 'gold';
  return (
    <div className={`fixed inset-0 z-[200] flex flex-col items-center justify-center p-8 transition-colors duration-700 ${isGold ? 'bg-[#451a03]' : 'bg-[#cbd5e1]'}`}>
      <div className="relative w-full max-w-5xl aspect-video md:aspect-[21/9] rounded-[4.5rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.6)] border-[12px] border-white/5 group">
        <img 
          src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=1500" 
          className="w-full h-full object-cover transition-transform duration-[15s] group-hover:scale-110 ease-out" 
          alt="Lady chatting on phone" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-16">
          <div className="space-y-6 animate-in slide-in-from-bottom-12 duration-1000">
            <div className="flex items-center gap-4">
               <div className="w-12 h-1 bg-amber-500 rounded-full"></div>
               <p className="text-amber-500 font-black uppercase tracking-[0.4em] text-xs md:text-sm">Neural Sync in Progress</p>
            </div>
            <h2 className="text-5xl md:text-8xl font-black text-white uppercase tracking-tighter leading-none">Initializing <br/> Global Node</h2>
          </div>
        </div>
        <div className="absolute top-12 right-12">
           <div className="flex gap-3 bg-black/40 backdrop-blur-xl p-4 rounded-full border border-white/10">
             {[1, 2, 3].map(i => (
               <div key={i} className="w-3.5 h-3.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }}></div>
             ))}
           </div>
        </div>
      </div>
      <p className={`mt-16 text-[11px] font-black uppercase tracking-[0.6em] animate-pulse ${isGold ? 'text-amber-500/60' : 'text-slate-600'}`}>Establishing Secure Global Handshake</p>
    </div>
  );
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeView, setActiveView] = useState<AppView>(AppView.AUTH);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'gold' | 'silver'>('gold');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(window.navigator.onLine);
  const [showGlobalInvite, setShowGlobalInvite] = useState(false);
  const [presenceStatus, setPresenceStatus] = useState<'online' | 'busy' | 'stealth' | 'focus'>('online');
  const [showPresenceMenu, setShowPresenceMenu] = useState(false);
  const [showShortcutHelp, setShowShortcutHelp] = useState(false);

  const [soundAlerts, setSoundAlerts] = useState(() => {
    const saved = localStorage.getItem('shoutout_sound_alerts');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [inviteAlerts, setInviteAlerts] = useState(() => {
    const saved = localStorage.getItem('shoutout_invite_alerts');
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('shoutout_sound_alerts', JSON.stringify(soundAlerts));
  }, [soundAlerts]);

  useEffect(() => {
    localStorage.setItem('shoutout_invite_alerts', JSON.stringify(inviteAlerts));
  }, [inviteAlerts]);

  useEffect(() => {
    document.body.className = theme === 'gold' ? 'theme-gold' : 'theme-silver';
  }, [theme]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsAuthenticated(true);
      setActiveView(AppView.DASHBOARD);
    }, 3500);
  };

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setActiveView(AppView.AUTH);
    setIsSidebarOpen(false);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'gold' ? 'silver' : 'gold');
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  const startMeeting = (id: string) => {
    setSelectedMeetingId(id);
    setActiveView(AppView.MEETING);
    if (soundAlerts) {
       const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
       audio.volume = 0.2;
       audio.play().catch(() => {});
    }
  };

  useKeyboardShortcuts({
    onNavigate: (view) => {
      if (isAuthenticated) setActiveView(view);
    },
    onToggleTheme: toggleTheme,
    onLogout: handleLogout,
    onToggleSidebar: toggleSidebar,
    onToggleMute: () => {
      console.log('Global shortcut: Toggle Mute');
    },
    onToggleVideo: () => {
      console.log('Global shortcut: Toggle Video');
    },
    onCloseModals: () => {
      setShowGlobalInvite(false);
      setShowShortcutHelp(false);
      setShowPresenceMenu(false);
    }
  });

  const renderView = () => {
    if (!isAuthenticated) return <Auth onAuthSuccess={handleLogin} theme={theme} />;

    switch (activeView) {
      case AppView.DASHBOARD:
        return <Dashboard user={currentUser} onJoinMeeting={startMeeting} theme={theme} />;
      case AppView.MEETING:
        return <MeetingRoom meetingId={selectedMeetingId || 'global-lobby'} onLeave={() => setActiveView(AppView.DASHBOARD)} theme={theme} />;
      case AppView.CHAT:
        return <ChatRoom onStartCall={(id) => startMeeting(id)} theme={theme} isOnline={isOnline} currentUser={currentUser} />;
      case AppView.SOCIAL:
        return <SocialHub theme={theme} isOnline={isOnline} />;
      case AppView.CELEBRITY_HUB:
        return <CelebrityHub theme={theme} />;
      case AppView.TRACKING:
        return <TrackingManagement theme={theme} />;
      case AppView.CLOUD:
        return <CloudControl theme={theme} />;
      case AppView.SUPPORT:
        return <SupportShoutout theme={theme} />;
      case AppView.ADVISORY:
        return <AdvisoryHub theme={theme} isOnline={isOnline} />;
      case AppView.SETTINGS:
        return (
          <Settings 
            theme={theme} 
            soundAlerts={soundAlerts} 
            setSoundAlerts={setSoundAlerts}
            inviteAlerts={inviteAlerts}
            setInviteAlerts={setInviteAlerts}
          />
        );
      default:
        return <Dashboard user={currentUser} onJoinMeeting={startMeeting} theme={theme} />;
    }
  };

  const bgClass = theme === 'gold' 
    ? "bg-[radial-gradient(circle_at_top_right,_#78350f,_#451a03)]" 
    : "bg-gradient-to-br from-[#f1f5f9] via-[#cbd5e1] to-[#94a3b8]";

  const headerBg = theme === 'gold' ? "bg-amber-950/80 border-amber-900/50" : "bg-white/50 border-slate-400/30";
  const accentText = theme === 'gold' ? "text-amber-500" : "text-slate-700";

  const getPresenceColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-emerald-500';
      case 'busy': return 'bg-amber-500';
      case 'focus': return 'bg-purple-500';
      case 'stealth': return 'bg-slate-500';
      default: return 'bg-slate-500';
    }
  };

  return (
    <ErrorBoundary theme={theme}>
      <div className={`flex h-screen w-full transition-colors duration-500 overflow-hidden ${theme === 'gold' ? 'bg-[#451a03] text-amber-50' : 'bg-[#cbd5e1] text-slate-900'}`}>
        
        {isLoading && <LoadingScreen theme={theme} />}

        {isAuthenticated && !isLoading && (
          <Sidebar 
            isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen}
            activeView={activeView} setActiveView={(view) => {
              setActiveView(view);
              if (window.innerWidth < 768) setIsSidebarOpen(false);
            }} 
            onLogout={handleLogout} 
            onOpenInvite={() => setShowGlobalInvite(true)}
            theme={theme} 
          />
        )}

        <main className={`flex-1 overflow-auto relative theme-transition ${bgClass}`}>
          {isAuthenticated && !isLoading && (
            <header className={`h-16 flex items-center justify-between px-8 border-b ${headerBg} backdrop-blur-xl sticky top-0 z-50 shadow-md theme-transition`}>
              <div className="flex items-center gap-4">
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={`p-2 rounded-xl transition-all ${theme === 'gold' ? 'bg-amber-900/40 text-amber-500 hover:bg-amber-900' : 'bg-slate-400/20 text-slate-700 hover:bg-slate-400/40'}`}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                </button>
                
                <div className="relative">
                  <button 
                    onClick={() => setShowPresenceMenu(!showPresenceMenu)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/10 border border-white/5 hover:bg-black/20 transition-all"
                  >
                    <div className={`w-2 h-2 rounded-full ${isOnline ? getPresenceColor(presenceStatus) : 'bg-red-500 animate-pulse'}`}></div>
                    <span className={`text-[8px] font-black uppercase tracking-widest ${theme === 'gold' ? 'text-amber-500/80' : 'text-slate-500'}`}>
                      {isOnline ? presenceStatus : 'Offline'}
                    </span>
                    <ICONS.ChevronDown />
                  </button>

                  {showPresenceMenu && (
                    <div className={`absolute top-full left-0 mt-2 w-48 p-2 rounded-2xl border shadow-2xl z-[100] animate-in slide-in-from-top-2 brushed-metal ${theme === 'gold' ? 'bg-amber-950 border-amber-900' : 'bg-white border-slate-200'}`}>
                      {[
                        { id: 'online', label: 'Online Mode', color: 'bg-emerald-500' },
                        { id: 'busy', label: 'Busy Node', color: 'bg-amber-500' },
                        { id: 'focus', label: 'Neural Focus', color: 'bg-purple-500' },
                        { id: 'stealth', label: 'Go Stealth', color: 'bg-slate-500' },
                      ].map(mode => (
                        <button 
                          key={mode.id}
                          onClick={() => { setPresenceStatus(mode.id as any); setShowPresenceMenu(false); }}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl hover:bg-black/5 transition-all text-left group`}
                        >
                          <div className={`w-2.5 h-2.5 rounded-full ${mode.color} ${presenceStatus === mode.id ? 'ring-4 ring-white/10' : ''}`}></div>
                          <span className={`text-[10px] font-black uppercase tracking-widest ${presenceStatus === mode.id ? 'opacity-100' : 'opacity-40'}`}>{mode.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowShortcutHelp(true)}
                  className={`p-2 hidden md:flex items-center gap-2 text-[9px] font-black uppercase tracking-widest ${accentText} opacity-50 hover:opacity-100 transition-opacity`}
                >
                  <ICONS.Smile />
                  Shortcuts
                </button>

                <div className="h-6 w-px bg-slate-400/20 mx-1"></div>

                <button onClick={toggleTheme} className={`p-2 hover:bg-black/5 rounded-full transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest ${accentText}`}>
                  {theme === 'gold' ? <ICONS.Sparkles /> : <ICONS.Globe />}
                  <span className="hidden md:inline">{theme === 'gold' ? 'Silver Theme' : 'Gold Theme'}</span>
                </button>
                <div className="h-6 w-px bg-slate-400/50 mx-2"></div>
                <div className="flex items-center gap-2">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-bold">{currentUser?.name || 'User'}</p>
                    <p className={`text-[10px] uppercase font-black ${accentText}`}>Account Profile</p>
                  </div>
                  <img src={currentUser?.avatar || "https://picsum.photos/seed/alex/100"} className={`w-9 h-9 rounded-full border-2 shadow-lg ${theme === 'gold' ? 'border-amber-500' : 'border-slate-400'} object-cover`} alt="Avatar" />
                </div>
              </div>
            </header>
          )}
          <div className={isAuthenticated && !isLoading ? "p-4 md:p-8" : "h-full"}>
            <ErrorBoundary theme={theme}>
              {renderView()}
            </ErrorBoundary>
          </div>
        </main>

        {showGlobalInvite && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-black/60 backdrop-blur-md animate-in fade-in">
              <div className={`w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative border brushed-metal ${theme === 'gold' ? 'bg-amber-950 border-amber-800 text-amber-50' : 'bg-slate-900 border-slate-700 text-white'}`}>
                  <button onClick={() => setShowGlobalInvite(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">✕</button>
                  <h3 className="text-2xl font-black uppercase tracking-tighter mb-4">Invite Others</h3>
                  <p className={`text-xs opacity-60 mb-6 font-medium leading-relaxed`}>Invite your friends to join the network and connect with you.</p>
                  <div className={`p-4 rounded-2xl border mb-6 flex items-center justify-between ${theme === 'gold' ? 'bg-black/20 border-white/5' : 'bg-white/5 border-white/10'}`}>
                      <code className="text-[10px] truncate mr-4 text-emerald-500">shoutout.app/invite/u-{Math.floor(Math.random()*9999)}</code>
                      <button onClick={() => { navigator.clipboard.writeText('shoutout.app/invite/link'); alert('Link Copied!'); }} className="text-[10px] font-black uppercase hover:text-white transition-colors">Copy</button>
                  </div>
                  <div className="flex gap-2">
                      <button className="flex-1 py-4 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all">WhatsApp</button>
                      <button className="flex-1 py-4 bg-sky-500/10 text-sky-500 border border-sky-500/20 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-sky-500 hover:text-white transition-all">Email</button>
                  </div>
              </div>
          </div>
        )}

        {showShortcutHelp && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-black/60 backdrop-blur-md animate-in fade-in">
            <div className={`w-full max-w-md rounded-[3rem] p-10 shadow-3xl relative border brushed-metal ${theme === 'gold' ? 'bg-amber-950 border-amber-800 text-amber-50' : 'bg-white border-slate-200 text-slate-900'}`}>
              <button onClick={() => setShowShortcutHelp(false)} className="absolute top-8 right-8 text-slate-400 hover:text-white transition-colors">✕</button>
              <h3 className="text-3xl font-black uppercase tracking-tighter mb-8">Quick Commands</h3>
              <div className="space-y-4">
                {[
                  { key: 'Alt + D', action: 'Global Dashboard' },
                  { key: 'Alt + V', action: 'Video Conference' },
                  { key: 'Alt + C', action: 'Chat & Shouts' },
                  { key: 'Alt + S', action: 'Social Hub' },
                  { key: 'Alt + T', action: 'Toggle Theme' },
                  { key: 'Alt + H', action: 'Toggle Sidebar' },
                  { key: 'Alt + L', action: 'Secure Logout' },
                  { key: 'Esc', action: 'Close Modals' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-black/20 border border-white/5">
                    <span className="text-xs font-bold opacity-60 uppercase">{item.action}</span>
                    <kbd className={`px-3 py-1.5 rounded-lg border text-[10px] font-black ${theme === 'gold' ? 'bg-amber-500 text-amber-950 border-amber-400' : 'bg-slate-700 text-white border-slate-600'}`}>{item.key}</kbd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {isAuthenticated && !isLoading && <FloatingNarrator theme={theme} activeView={activeView} />}
      </div>
    </ErrorBoundary>
  );
};

export default App;

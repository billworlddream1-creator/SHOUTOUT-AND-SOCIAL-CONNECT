
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ICONS, MOCK_USERS } from '../constants';
import { User } from '../types';
import Tooltip from '../components/Tooltip';

interface MeetingRoomProps {
  meetingId: string;
  onLeave: () => void;
  theme?: 'gold' | 'silver';
}

type BgEffect = 'none' | 'blur' | 'custom' | 'green-screen';
type PresenceStatus = 'online' | 'busy' | 'offline' | 'dnd';
type LayoutMode = 'grid' | 'speaker' | 'gallery';

const PRESET_BGS = [
  { id: 'office-1', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800', name: 'Modern Office' },
  { id: 'office-2', url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=800', name: 'Creative Studio' },
  { id: 'nature-1', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=800', name: 'Forest Path' },
  { id: 'nature-2', url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&q=80&w=800', name: 'Zen Garden' },
  { id: 'abstract-1', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800', name: 'Digital Flow' },
  { id: 'abstract-2', url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&q=80&w=800', name: 'Glass Gradients' },
];

const Kbd: React.FC<{ children: React.ReactNode; theme: 'gold' | 'silver' }> = ({ children, theme }) => (
  <kbd className={`px-1.5 py-0.5 rounded border text-[7px] font-black uppercase tracking-widest ${
    theme === 'gold' ? 'bg-amber-50 text-amber-950 border-amber-200 shadow-sm' : 'bg-slate-300 text-slate-900 border-slate-400'
  }`}>
    {children}
  </kbd>
);

const MeetingRoom: React.FC<MeetingRoomProps> = ({ meetingId, onLeave, theme = 'gold' }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'people' | 'settings'>('chat');
  const [participants] = useState(MOCK_USERS.slice(0, 5));
  const [showBgModal, setShowBgModal] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [bgEffect, setBgEffect] = useState<BgEffect>('none');
  const [blurIntensity, setBlurIntensity] = useState(10);
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'speaker' | 'gallery'>('grid');
  const [focusedUserId, setFocusedUserId] = useState<string | null>(null);
  
  const [elapsedTime, setElapsedTime] = useState(0);
  const [presenceStatus, setPresenceStatus] = useState<PresenceStatus>('online');
  const [mockHands] = useState(new Set(['2', '5']));

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isGold = theme === 'gold';

  // Local Keyboard Shortcut Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdKey = isMac ? e.metaKey : e.ctrlKey;

      if (cmdKey) {
        const key = e.key.toLowerCase();
        if (key === 'm') {
          e.preventDefault();
          setIsMuted(prev => !prev);
        }
        if (key === 'e') {
          e.preventDefault();
          setIsVideoOff(prev => !prev);
        }
        // Screen Share Shortcut: Ctrl/Cmd + Shift + S
        if (e.shiftKey && key === 's') {
          e.preventDefault();
          setIsSharingScreen(prev => !prev);
        }
        // Record Shortcut: Ctrl/Cmd + Shift + R
        if (e.shiftKey && key === 'r') {
          e.preventDefault();
          setIsRecording(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return [h, m, s].map(v => v < 10 ? '0' + v : v).join(':');
  };

  const getRoleBadgeColor = (role: string) => {
    switch(role) {
      case 'Admin': return 'bg-amber-500 text-amber-950';
      case 'Moderator': return 'bg-amber-400/20 text-amber-400 border border-amber-500/30';
      case 'Speaker': return 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30';
      case 'Viewer': return 'bg-slate-500/20 text-slate-300 border border-slate-500/30';
      case 'Guest': return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      default: return 'bg-slate-800 text-slate-400 border border-slate-700';
    }
  };

  const getStatusColor = (status: PresenceStatus) => {
    switch (status) {
      case 'online': return 'bg-emerald-500 shadow-[0_0_8px_#10b981]';
      case 'busy': return 'bg-amber-500 shadow-[0_0_8px_#f59e0b]';
      case 'dnd': return 'bg-red-500 shadow-[0_0_8px_#ef4444]';
      case 'offline': return 'bg-slate-500';
      default: return 'bg-slate-400';
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomBgUrl(reader.result as string);
        setBgEffect('custom');
      };
      reader.readAsDataURL(file);
    }
  };

  const renderParticipantVideo = (user: User | { id: string; name: string; avatar: string; role?: string }, isMe = false) => {
    const isFocused = focusedUserId === user.id;

    return (
      <div key={user.id} className={`relative rounded-[3rem] overflow-hidden group shadow-2xl border transition-all duration-700 ${isGold ? 'bg-black/40' : 'bg-slate-900'} ${isFocused ? 'border-emerald-500 ring-4 ring-emerald-500/20' : 'border-white/10'}`}>
        {isMe ? (
          <>
            <div className="absolute inset-0 z-0">
              {bgEffect === 'custom' && customBgUrl && (
                <img src={customBgUrl} className="w-full h-full object-cover transition-all duration-700" style={{ filter: `blur(${blurIntensity}px) scale(1.05)` }} alt="bg" />
              )}
              {bgEffect === 'green-screen' && <div className="w-full h-full bg-[#00ff00]" />}
              {bgEffect === 'none' && <div className={`w-full h-full bg-gradient-to-br ${isGold ? 'from-amber-900/20 to-amber-950/20' : 'from-slate-800 to-slate-950'}`} />}
            </div>
            <div className="relative z-10 w-full h-full flex items-center justify-center">
               {isSharingScreen ? (
                 <div className="w-full h-full flex flex-col items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-500">
                    <div className="w-24 h-24 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center mb-6 shadow-2xl border border-emerald-500/20">
                      <ICONS.MonitorUp />
                    </div>
                    <p className="text-white font-black text-xl uppercase tracking-widest mb-2">Screen Sharing Active</p>
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">Partner nodes can see your display</p>
                    <button 
                      onClick={() => setIsSharingScreen(false)}
                      className="mt-8 px-6 py-2 bg-red-600 hover:bg-red-500 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-red-600/20"
                    >
                      Stop Sharing
                    </button>
                 </div>
               ) : !isVideoOff ? (
                 <div className="relative w-full h-full">
                   <img src="https://picsum.photos/seed/me/800/600" className={`w-full h-full object-cover transition-all duration-500 ${bgEffect !== 'none' ? (bgEffect === 'blur' ? `blur-[${blurIntensity}px] opacity-100` : 'opacity-40 brightness-50') : 'opacity-100'}`} style={bgEffect === 'blur' ? { filter: `blur(${blurIntensity}px)` } : {}} alt="me" />
                   {(bgEffect !== 'none' && bgEffect !== 'blur') && (
                     <div className="absolute inset-0 flex items-center justify-center">
                       <img src="https://picsum.photos/seed/me/800/600" className="w-[70%] h-[85%] object-cover rounded-[4rem] shadow-3xl border-4 border-white/20 transform hover:scale-[1.02] transition-transform" style={{ maskImage: 'radial-gradient(circle, black 80%, transparent 100%)', WebkitMaskImage: 'radial-gradient(circle, black 80%, transparent 100%)' }} alt="me-cutout" />
                     </div>
                   )}
                 </div>
               ) : (
                 <div className="w-32 h-32 rounded-[2.5rem] bg-white/10 backdrop-blur-3xl border border-white/10 flex flex-col items-center justify-center text-3xl font-black text-white/40 uppercase z-10 animate-pulse">
                   <ICONS.Video />
                   <span className="text-[10px] mt-2 tracking-widest">Video Off</span>
                 </div>
               )}
            </div>
          </>
        ) : (
          <img src={user.avatar.replace('200', '800/600')} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-1000" alt={user.name} />
        )}

        {(isMe ? isHandRaised : mockHands.has(user.id)) && (
          <div className="absolute top-6 right-6 z-30 animate-in zoom-in bounce-in duration-500">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-amber-950 shadow-lg border-2 border-white/20">
              <ICONS.Hand />
            </div>
          </div>
        )}

        {isFocused && (
          <div className="absolute top-6 left-6 z-30 animate-in fade-in slide-in-from-top-1 duration-500">
            <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-lg border border-white/20">
              <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
              Pinned
            </div>
          </div>
        )}

        <div className="absolute bottom-6 left-6 flex items-center gap-2 z-30">
            <div className="bg-black/60 backdrop-blur-2xl px-4 py-2 rounded-2xl text-[9px] font-black uppercase tracking-widest border border-white/10 shadow-lg flex items-center gap-2">
                {isMe && isMuted && <span className="text-red-500 animate-pulse">●</span>}
                {isMe ? 'Me' : user.name} {isMe && isMuted && '(Muted)'}
            </div>
            {!isMe && user.role && (
                <span className={`px-3 py-1.5 rounded-xl text-[7px] font-black uppercase tracking-widest ${getRoleBadgeColor(user.role)}`}>
                    {user.role}
                </span>
            )}
        </div>
        
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 z-40">
           <button 
             onClick={() => setFocusedUserId(focusedUserId === user.id ? null : user.id)}
             className={`px-6 py-2 rounded-full font-black text-[9px] uppercase tracking-widest shadow-2xl transition-all transform hover:scale-105 ${isFocused ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-white/90 text-black hover:bg-emerald-500 hover:text-white'}`}
           >
             {isFocused ? 'Unpin Node' : 'Pin for Focus'}
           </button>
        </div>
      </div>
    );
  };

  const currentSpeaker = useMemo(() => {
    if (focusedUserId === 'me') return { id: 'me', name: 'Me', avatar: 'https://picsum.photos/seed/me/200' };
    return participants.find(p => p.id === focusedUserId) || participants[0];
  }, [focusedUserId, participants]);

  const otherParticipants = useMemo(() => {
    const list = [{ id: 'me', name: 'Me', avatar: 'https://picsum.photos/seed/me/200' }, ...participants];
    return list.filter(p => p.id !== currentSpeaker.id);
  }, [currentSpeaker, participants]);

  return (
    <div className="h-[calc(100vh-140px)] flex gap-4 animate-in slide-in-from-bottom-4 duration-500 relative">
      {/* Background Effects Modal */}
      {showBgModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-8 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className={`w-full max-w-2xl rounded-[3rem] p-10 shadow-3xl relative border brushed-metal ${isGold ? 'bg-amber-950 border-amber-800 text-amber-50' : 'bg-white border-slate-200 text-slate-900'}`}>
                <button onClick={() => setShowBgModal(false)} className="absolute top-8 right-8 text-2xl opacity-40 hover:opacity-100 transition-opacity">✕</button>
                <h3 className="text-3xl font-black uppercase tracking-tighter mb-8 flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m19 21-7-7"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 18H3"/><path d="M16.5 3.5 19 6"/><path d="m12 12 5.5-5.5"/></svg>
                  Background Effects
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                  <div className="md:col-span-4 space-y-6">
                    <div className="aspect-video rounded-3xl overflow-hidden border-2 border-white/10 relative shadow-2xl bg-black">
                       {/* Preview */}
                       {bgEffect === 'custom' && customBgUrl ? (
                         <img src={customBgUrl} className="w-full h-full object-cover" style={{ filter: `blur(${blurIntensity}px)` }} />
                       ) : bgEffect === 'blur' ? (
                         <img src="https://picsum.photos/seed/me/200" className="w-full h-full object-cover" style={{ filter: `blur(${blurIntensity}px)` }} />
                       ) : bgEffect === 'green-screen' ? (
                         <div className="w-full h-full bg-[#00ff00]" />
                       ) : (
                         <div className={`w-full h-full ${isGold ? 'bg-amber-900/20' : 'bg-slate-200'}`} />
                       )}
                       <div className="absolute inset-0 flex items-center justify-center">
                          <img src="https://picsum.photos/seed/me/200" className={`w-20 h-20 rounded-2xl border-2 border-white/20 object-cover ${bgEffect === 'blur' ? 'hidden' : ''}`} />
                       </div>
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black uppercase tracking-widest opacity-60">Blur Intensity</label>
                       <input 
                         type="range" min="0" max="40" value={blurIntensity} 
                         onChange={(e) => setBlurIntensity(parseInt(e.target.value))}
                         className={`w-full h-1.5 rounded-full appearance-none cursor-pointer ${isGold ? 'bg-amber-900' : 'bg-slate-200'}`}
                       />
                       <div className="flex justify-between text-[8px] font-black opacity-40 uppercase">
                          <span>Sharp</span>
                          <span>Soft Focus</span>
                       </div>
                    </div>
                  </div>

                  <div className="md:col-span-8 space-y-6">
                    <div className="grid grid-cols-3 gap-3 h-64 overflow-y-auto pr-2 no-scrollbar">
                       <button onClick={() => setBgEffect('none')} className={`aspect-video rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${bgEffect === 'none' ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/5 bg-black/10 hover:border-white/20'}`}>
                          <div className="text-xl">✕</div>
                          <span className="text-[8px] font-black uppercase">None</span>
                       </button>
                       <button onClick={() => setBgEffect('blur')} className={`aspect-video rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${bgEffect === 'blur' ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/5 bg-black/10 hover:border-white/20'}`}>
                          <div className="w-6 h-6 rounded-full border-2 border-dashed opacity-40"></div>
                          <span className="text-[8px] font-black uppercase">Blur</span>
                       </button>
                       <button 
                         onClick={() => fileInputRef.current?.click()}
                         className={`aspect-video rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all border-white/5 bg-black/10 hover:border-white/20`}
                       >
                          <div className="text-xl">+</div>
                          <span className="text-[8px] font-black uppercase">Upload</span>
                          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                       </button>
                       {PRESET_BGS.map(bg => (
                         <button 
                           key={bg.id} 
                           onClick={() => { setCustomBgUrl(bg.url); setBgEffect('custom'); }}
                           className={`aspect-video rounded-2xl border-2 overflow-hidden transition-all ${bgEffect === 'custom' && customBgUrl === bg.url ? 'border-emerald-500' : 'border-white/5'}`}
                         >
                            <img src={bg.url} className="w-full h-full object-cover" />
                         </button>
                       ))}
                    </div>
                    <button 
                      onClick={() => setShowBgModal(false)}
                      className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl ${isGold ? 'bg-amber-500 text-amber-950 hover:bg-amber-400' : 'bg-slate-700 text-white'}`}
                    >
                      Apply Background Link
                    </button>
                  </div>
                </div>
            </div>
        </div>
      )}

      {/* Recording Indicator Overlay */}
      {isRecording && (
        <div className="absolute top-8 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-3 px-6 py-3 bg-red-600 rounded-full shadow-2xl animate-in slide-in-from-top-4 duration-500 border border-white/20">
          <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">REC 0:00:12</span>
        </div>
      )}

      {showEndConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-8 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className={`w-full max-w-sm rounded-[2.5rem] p-10 shadow-3xl relative border brushed-metal text-center ${isGold ? 'bg-amber-950 border-amber-800 text-amber-50' : 'bg-slate-900 border-slate-700 text-white'}`}>
                <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6"><ICONS.PhoneOff /></div>
                <h3 className="text-2xl font-black uppercase tracking-tighter mb-4">Disconnect Session?</h3>
                <p className="text-xs opacity-60 mb-8 font-medium leading-relaxed">Terminate this global neural conference link?</p>
                <div className="flex flex-col gap-3">
                    <button onClick={onLeave} className="w-full py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all">Yes, Disconnect</button>
                    <button onClick={() => setShowEndConfirm(false)} className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest border ${isGold ? 'bg-white/5 text-amber-500 border-white/10' : 'bg-slate-800 text-slate-400'}`}>Cancel</button>
                </div>
            </div>
        </div>
      )}

      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <div className="flex-1 min-h-0 relative">
          {layoutMode === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 h-full animate-in fade-in duration-700">
              {renderParticipantVideo({ id: 'me', name: 'Me', avatar: 'https://picsum.photos/seed/me/200' }, true)}
              {participants.map(p => renderParticipantVideo(p))}
            </div>
          )}

          {layoutMode === 'gallery' && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 h-full content-start overflow-auto no-scrollbar animate-in zoom-in-95 duration-500">
              {renderParticipantVideo({ id: 'me', name: 'Me', avatar: 'https://picsum.photos/seed/me/200' }, true)}
              {participants.map(p => renderParticipantVideo(p))}
              {[7, 8, 9, 10, 11, 12, 13, 14, 15].map(i => renderParticipantVideo({ id: `p-${i}`, name: `External Node ${i}`, avatar: `https://picsum.photos/seed/${i+100}/200`, role: 'Viewer' }))}
            </div>
          )}

          {layoutMode === 'speaker' && (
            <div className="flex gap-4 h-full animate-in slide-in-from-right-4 duration-700">
              <div className="flex-[4] h-full">
                {renderParticipantVideo(currentSpeaker, currentSpeaker.id === 'me')}
              </div>
              <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2 no-scrollbar">
                {otherParticipants.map(p => (
                  <div key={p.id} className="h-44 flex-shrink-0">
                    {renderParticipantVideo(p, p.id === 'me')}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={`h-24 rounded-[3rem] px-10 flex items-center justify-between shadow-3xl border transition-all ${isGold ? 'bg-black/60 border-white/5' : 'bg-slate-950/90 border-white/10'} backdrop-blur-2xl`}>
            <div className="flex items-center gap-4">
                <div className="flex items-center bg-black/40 p-1.5 rounded-2xl border border-white/5 gap-1 shadow-inner">
                   <Tooltip text="Focused Speaker Mode" theme={theme}>
                    <button 
                      onClick={() => setLayoutMode('speaker')} 
                      className={`p-3 rounded-xl transition-all flex items-center gap-2 ${layoutMode === 'speaker' ? (isGold ? 'bg-amber-500 text-amber-950 shadow-lg' : 'bg-emerald-500 text-white shadow-lg') : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      <ICONS.LayoutSpeaker />
                      {layoutMode === 'speaker' && <span className="text-[8px] font-black uppercase tracking-widest hidden sm:inline">Stage</span>}
                    </button>
                   </Tooltip>
                   <Tooltip text="Standard Matrix Mode" theme={theme}>
                    <button 
                      onClick={() => setLayoutMode('grid')} 
                      className={`p-3 rounded-xl transition-all flex items-center gap-2 ${layoutMode === 'grid' ? (isGold ? 'bg-amber-500 text-amber-950 shadow-lg' : 'bg-emerald-500 text-white shadow-lg') : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      <ICONS.LayoutGrid />
                      {layoutMode === 'grid' && <span className="text-[8px] font-black uppercase tracking-widest hidden sm:inline">Grid</span>}
                    </button>
                   </Tooltip>
                   <Tooltip text="Global Gallery Mode" theme={theme}>
                    <button 
                      onClick={() => setLayoutMode('gallery')} 
                      className={`p-3 rounded-xl transition-all flex items-center gap-2 ${layoutMode === 'gallery' ? (isGold ? 'bg-amber-500 text-amber-950 shadow-lg' : 'bg-emerald-500 text-white shadow-lg') : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      <ICONS.LayoutGallery />
                      {layoutMode === 'gallery' && <span className="text-[8px] font-black uppercase tracking-widest hidden sm:inline">Gallery</span>}
                    </button>
                   </Tooltip>
                </div>

                <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-black/30 border border-white/5 shadow-inner">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                    <span className="text-[10px] font-mono font-black tracking-widest text-white/80">{formatTime(elapsedTime)}</span>
                </div>
            </div>

            <div className="flex items-center gap-4 bg-black/30 p-2 rounded-[2.5rem] border border-white/5">
                <Tooltip text={<>Mute Node <Kbd theme={theme}>Ctrl+M</Kbd></>} theme={theme}>
                  <button onClick={() => setIsMuted(!isMuted)} className={`w-14 h-14 rounded-[1.5rem] flex items-center justify-center transition-all ${isMuted ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'bg-white/5 text-slate-100 hover:bg-white/10'}`}>
                      <ICONS.Mic />
                  </button>
                </Tooltip>
                <Tooltip text={<>Toggle Vision <Kbd theme={theme}>Ctrl+E</Kbd></>} theme={theme}>
                  <button onClick={() => setIsVideoOff(!isVideoOff)} className={`w-14 h-14 rounded-[1.5rem] flex items-center justify-center transition-all ${isVideoOff ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'bg-white/5 text-slate-100 hover:bg-white/10'}`}>
                      <ICONS.Video />
                  </button>
                </Tooltip>

                {/* VISUALLY DISTINCT: SCREEN SHARE & RECORD */}
                <div className="h-10 w-px bg-white/10 mx-1 hidden lg:block"></div>

                <Tooltip text={<>Share Display <Kbd theme={theme}>Shift+S</Kbd></>} theme={theme}>
                  <button 
                    onClick={() => setIsSharingScreen(!isSharingScreen)} 
                    className={`w-14 h-14 rounded-[1.5rem] flex items-center justify-center transition-all ${isSharingScreen ? 'bg-emerald-500 text-emerald-950 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'bg-white/5 text-slate-100 hover:bg-white/10'}`}
                  >
                      <ICONS.MonitorUp />
                  </button>
                </Tooltip>

                <Tooltip text={<>Record Neural Stream <Kbd theme={theme}>Shift+R</Kbd></>} theme={theme}>
                  <button 
                    onClick={() => setIsRecording(!isRecording)} 
                    className={`w-14 h-14 rounded-[1.5rem] flex items-center justify-center transition-all relative ${isRecording ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)]' : 'bg-white/5 text-slate-100 hover:bg-white/10'}`}
                  >
                      {isRecording && <span className="absolute inset-2 border-2 border-white/40 rounded-full animate-ping"></span>}
                      <ICONS.CircleDot />
                  </button>
                </Tooltip>

                <div className="h-10 w-px bg-white/10 mx-1 hidden lg:block"></div>

                <button onClick={() => setIsHandRaised(!isHandRaised)} className={`w-14 h-14 rounded-[1.5rem] flex items-center justify-center transition-all ${isHandRaised ? 'bg-amber-500 text-amber-950 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)]' : 'bg-white/5 text-slate-100 hover:bg-white/10'}`}>
                    <ICONS.Hand />
                </button>
                <button onClick={() => setShowEndConfirm(true)} className="flex items-center gap-3 px-6 h-14 rounded-[1.5rem] bg-red-600 hover:bg-red-500 text-white transition-all shadow-xl shadow-red-600/30">
                    <ICONS.PhoneOff />
                    <span className="text-[10px] font-black uppercase tracking-widest hidden lg:block">Disconnect Node</span>
                </button>
            </div>

            <div className="flex items-center gap-2">
                <button onClick={() => setShowBgModal(true)} className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all border border-white/5 hover:bg-white/10">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m19 21-7-7"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 18H3"/><path d="M16.5 3.5 19 6"/><path d="m12 12 5.5-5.5"/></svg>
                </button>
                <button className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all border border-white/5 hover:bg-white/10"><ICONS.Settings /></button>
            </div>
        </div>
      </div>

      <div className={`w-80 rounded-[3rem] flex flex-col hidden xl:flex shadow-3xl border transition-all ${isGold ? 'bg-amber-950/80 border-white/5' : 'bg-slate-950/80 border-white/10'} backdrop-blur-xl`}>
        <div className="p-6 border-b border-white/10 flex items-center justify-around">
            <button onClick={() => setActiveTab('chat')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'chat' ? (isGold ? 'text-amber-500 border-b-2 border-amber-500' : 'text-emerald-400 border-b-2 border-emerald-400') : 'text-slate-500 border-b-2 border-transparent hover:text-slate-300'}`}>Neural Shouts</button>
            <button onClick={() => setActiveTab('people')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'people' ? (isGold ? 'text-amber-500 border-b-2 border-amber-500' : 'text-emerald-400 border-b-2 border-emerald-400') : 'text-slate-500 border-b-2 border-transparent hover:text-slate-300'}`}>Active Nodes ({participants.length + 1})</button>
        </div>
        <div className="flex-1 overflow-auto p-8 space-y-6 no-scrollbar">
            {activeTab === 'chat' ? (
                <div className="space-y-4 text-center">
                  <div className={`p-5 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-medium opacity-50 leading-relaxed italic`}>Establishing encrypted chat stream...</div>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                        <div className="relative">
                          <img src="https://picsum.photos/seed/me/200" className="w-10 h-10 rounded-xl" alt="me" />
                          <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-950 ${getStatusColor(presenceStatus)}`}></div>
                        </div>
                        <div>
                          <p className="text-xs font-black">Alex Rivera (Host)</p>
                          <p className="text-[7px] font-black uppercase tracking-widest text-emerald-500">Node Provisioned</p>
                        </div>
                    </div>
                    {participants.map(p => (
                        <div key={p.id} className={`flex items-center justify-between p-3 hover:bg-white/5 rounded-2xl transition-all ${focusedUserId === p.id ? 'bg-emerald-500/10 border border-emerald-500/30' : ''}`}>
                            <div className="flex items-center gap-4">
                                <img src={p.avatar} className="w-10 h-10 rounded-xl" alt={p.name} />
                                <div>
                                    <p className="text-xs font-black">{p.name}</p>
                                    <p className="text-[7px] font-black uppercase tracking-widest opacity-40">{p.role}</p>
                                </div>
                            </div>
                            <button onClick={() => setFocusedUserId(focusedUserId === p.id ? null : p.id)} className={`p-2 rounded-lg transition-colors ${focusedUserId === p.id ? 'text-emerald-500' : 'text-white/20 hover:text-white'}`}>
                               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m19 21-7-7"/><path d="M12 18H3"/><path d="M16.5 3.5 19 6"/><path d="m12 12 5.5-5.5"/></svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default MeetingRoom;

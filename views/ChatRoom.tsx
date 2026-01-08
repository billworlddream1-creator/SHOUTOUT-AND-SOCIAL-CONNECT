
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MOCK_USERS, ICONS } from '../constants';
import { getAiAssistantResponse, summarizeConversation, autoCorrectText } from '../services/geminiService';
import { Message as MessageType, User } from '../types';
import Tooltip from '../components/Tooltip';
import SyncOverlay from '../components/SyncOverlay';
import _sodium from 'libsodium-wrappers';

interface Attachment {
    name: string;
    type: 'image' | 'file' | 'audio' | 'gif';
    url: string;
}

interface ChatMessage extends MessageType {
    sender: { name: string; id: string; avatar?: string };
    time: string;
    attachments?: Attachment[];
    translatedText?: string;
    encrypted?: boolean;
}

interface Conversation {
    id: string;
    name: string;
    avatar: string;
    lastMessage: string;
    unreadCount: number;
    type: 'dm' | 'group';
    status?: 'online' | 'busy' | 'offline';
    location?: string;
}

const MOCK_CONVERSATIONS: Conversation[] = [
  { id: 'c1', name: 'Dr. Sarah Chen', avatar: 'https://picsum.photos/seed/sarah/200', lastMessage: 'The new neural interface feels incredibly responsive.', unreadCount: 0, type: 'dm', status: 'online', location: 'Singapore' },
  { id: 'c2', name: 'Global AI Ethics Symposium', avatar: 'https://picsum.photos/seed/ethics/200', lastMessage: 'Should AI training data be globally standardized?', unreadCount: 5, type: 'group' },
  { id: 'c3', name: 'James Wilson', avatar: 'https://picsum.photos/seed/james/200', lastMessage: 'See you at the workshop!', unreadCount: 2, type: 'dm', status: 'busy', location: 'London, UK' },
];

const MOCK_GIFS = [
  { id: 'g1', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHN3OHR4Nml4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKSjPQC1Q7UsC88/giphy.gif', category: 'Tech' },
  { id: 'g2', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHN3OHR4Nml4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l41lTfO3U43yT+eX6/giphy.gif', category: 'Reaction' },
  { id: 'g3', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHN3OHR4Nml4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/26vUw5xW320/giphy.gif', category: 'Celebrate' },
  { id: 'g4', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHN3OHR4Nml4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKMGpxofM9283m0/giphy.gif', category: 'AI' },
];

interface ChatRoomProps {
    onStartCall?: (id: string) => void;
    theme?: 'gold' | 'silver';
    isOnline?: boolean;
    currentUser?: User | null;
}

const PALETTES = [
  { name: 'Emerald', accent: 'text-emerald-400', bgAccent: 'bg-emerald-500', borderAccent: 'border-emerald-500/50', glow: 'shadow-emerald-500/30' },
  { name: 'Electric Blue', accent: 'text-blue-400', bgAccent: 'bg-blue-500', borderAccent: 'border-blue-500/50', glow: 'shadow-blue-500/30' },
];

const FormattedText: React.FC<{ text: string }> = ({ text }) => {
    const processed = text
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
        .replace(/\*(.*?)\*/g, '<i>$1</i>')
        .replace(/__(.*?)__/g, '<u>$1</u>')
        .replace(/`(.*?)`/g, '<code class="bg-black/20 px-1 rounded font-mono">$1</code>');

    return <div dangerouslySetInnerHTML={{ __html: processed.replace(/\n/g, '<br/>') }} />;
};

const ChatRoom: React.FC<ChatRoomProps> = ({ onStartCall, theme, isOnline = true, currentUser }) => {
  const isGold = theme === 'gold';
  const primaryBtn = isGold ? 'bg-amber-500 text-amber-950 hover:bg-amber-400' : 'bg-slate-700 text-white hover:bg-slate-800 shadow-md shadow-slate-900/10';
  
  const [activeConv, setActiveConv] = useState<Conversation>(MOCK_CONVERSATIONS[1]);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [isE2eeEnabled, setIsE2eeEnabled] = useState(true);
  const [activeSummary, setActiveSummary] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isCorrecting, setIsCorrecting] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<Attachment | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeConv, isAiThinking]);

  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({
    'c1': [
        { id: '1', senderId: '1', senderName: 'Dr. Sarah Chen', sender: { name: 'Dr. Sarah Chen', id: '1' }, text: 'Welcome to the updated neural interface! It feels so much cleaner.', time: '9:00 AM', timestamp: new Date(), encrypted: false },
        { id: '2', senderId: 'me', senderName: 'You', sender: { name: 'You', id: 'me' }, text: 'The focus on performance and clarity is exactly what we needed.', time: '9:05 AM', timestamp: new Date(), encrypted: false },
    ],
    'c2': [
        { id: 's1', senderId: 'system', senderName: 'System', sender: { name: 'System', id: 'system' }, text: 'Welcome to the Global AI Ethics Room.', time: '8:00 AM', isSystem: true, timestamp: new Date() },
    ],
  });

  const handleSendMessage = async () => {
    if ((!inputValue.trim() && !pendingAttachment) || !isOnline) return;
    
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      senderId: 'me',
      senderName: 'You',
      sender: { name: 'You', id: 'me' },
      text: inputValue,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: new Date(),
      encrypted: isE2eeEnabled,
      attachments: pendingAttachment ? [pendingAttachment] : []
    };

    setMessages(prev => ({
      ...prev,
      [activeConv.id]: [...(prev[activeConv.id] || []), newMsg]
    }));
    setInputValue('');
    setPendingAttachment(null);

    if (inputValue.toLowerCase().includes('shoutout ai')) {
      setIsAiThinking(true);
      const response = await getAiAssistantResponse(inputValue);
      const aiMsg: ChatMessage = {
        id: Date.now().toString() + '-ai',
        senderId: 'ai',
        senderName: 'Shoutout AI',
        sender: { name: 'Shoutout AI', id: 'ai' },
        text: response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        timestamp: new Date(),
        isAi: true
      };
      setMessages(prev => ({
        ...prev,
        [activeConv.id]: [...(prev[activeConv.id] || []), aiMsg]
      }));
      setIsAiThinking(false);
    }
  };

  const handleAutoCorrect = async () => {
    if (!inputValue.trim() || isCorrecting) return;
    setIsCorrecting(true);
    try {
      const corrected = await autoCorrectText(inputValue);
      setInputValue(corrected);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCorrecting(false);
    }
  };

  const handleSummarize = async () => {
    const currentMsgs = messages[activeConv.id]?.map(m => `${m.sender.name}: ${m.text}`) || [];
    if (currentMsgs.length === 0) return;
    setIsSummarizing(true);
    const summary = await summarizeConversation(currentMsgs);
    setActiveSummary(summary);
    setShowSummary(true);
    setIsSummarizing(false);
  };

  const selectGif = (url: string) => {
    setPendingAttachment({ name: 'Neural Expression', type: 'gif', url });
    setShowGifPicker(false);
  };

  return (
    <div className="h-[calc(100vh-140px)] flex gap-6 animate-in fade-in duration-500">
      <div className={`w-80 rounded-[3rem] overflow-hidden flex flex-col border transition-all ${isGold ? 'bg-amber-950/40 border-amber-900/30' : 'bg-slate-200 border-slate-300'}`}>
        <div className="p-8 border-b border-white/5">
           <h3 className={`text-xl font-black uppercase tracking-tighter ${isGold ? 'text-amber-50' : 'text-slate-900'}`}>Messages</h3>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-2">
            {MOCK_CONVERSATIONS.map(conv => (
              <button 
                key={conv.id} 
                onClick={() => setActiveConv(conv)}
                className={`w-full p-4 rounded-[2rem] flex items-center gap-4 transition-all border ${activeConv.id === conv.id ? (isGold ? 'bg-amber-500 text-amber-950 border-amber-400 shadow-xl' : 'bg-slate-800 text-white border-slate-700 shadow-lg') : 'hover:bg-black/5 border-transparent'}`}
              >
                  <div className="relative flex-shrink-0">
                    <img src={conv.avatar} className="w-12 h-12 rounded-2xl object-cover" alt="" />
                    {conv.status && (
                        <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 border-2 ${activeConv.id === conv.id ? 'border-amber-500' : (isGold ? 'border-amber-950' : 'border-slate-200')} rounded-full ${conv.status === 'online' ? 'bg-emerald-500' : 'bg-amber-400'}`}></div>
                    )}
                  </div>
                  <div className="text-left overflow-hidden">
                    <p className="font-black text-sm truncate">{conv.name}</p>
                    <p className={`text-[10px] truncate opacity-60 font-bold uppercase tracking-widest`}>{conv.lastMessage}</p>
                  </div>
              </button>
            ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-6 min-w-0">
        <div className={`flex-1 rounded-[3.5rem] border overflow-hidden flex flex-col relative transition-all ${isGold ? 'bg-black/40 border-amber-900/30' : 'bg-white border-slate-300 shadow-2xl'}`}>
          <div className="h-20 px-10 border-b border-white/5 flex items-center justify-between backdrop-blur-xl z-20">
             <div className="flex items-center gap-4">
                <img src={activeConv.avatar} className="w-10 h-10 rounded-xl object-cover" alt="" />
                <div>
                   <h4 className={`text-lg font-black uppercase tracking-tighter ${isGold ? 'text-amber-50' : 'text-slate-900'}`}>{activeConv.name}</h4>
                   <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Neural Stream Active</p>
                </div>
             </div>
             <div className="flex items-center gap-3">
                <Tooltip text="Recap AI Summary" theme={theme}>
                   <button onClick={handleSummarize} disabled={isSummarizing} className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all border border-white/5">
                      {isSummarizing ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : <ICONS.FileText />}
                   </button>
                </Tooltip>
                <button onClick={() => onStartCall?.(activeConv.id)} className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all border border-white/5"><ICONS.Video /></button>
             </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-6 no-scrollbar">
            {(messages[activeConv.id] || []).map((msg, i) => (
              <div key={msg.id} className={`flex ${msg.senderId === 'me' ? 'justify-end' : 'justify-start'} group animate-in slide-in-from-bottom-2 duration-300`}>
                 <div className={`max-w-[70%] space-y-2 ${msg.senderId === 'me' ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div className={`
                      px-6 py-4 rounded-[2.5rem] text-sm relative transition-all shadow-xl border
                      ${msg.isSystem ? 'bg-white/5 text-slate-500 italic mx-auto text-center border-white/5 font-medium' : 
                        msg.senderId === 'me' ? (isGold ? 'bg-amber-500 text-amber-950 rounded-tr-none border-amber-400' : 'bg-slate-800 text-white rounded-tr-none border-slate-700') : 
                        (isGold ? 'bg-white/5 text-amber-50 border-white/10 rounded-tl-none' : 'bg-slate-100 text-slate-900 border-slate-200 rounded-tl-none')
                      }
                    `}>
                        {msg.attachments?.map((at, idx) => (
                            <div key={idx} className="mb-3 rounded-2xl overflow-hidden border border-white/10 shadow-lg max-w-sm">
                                <img src={at.url} className="w-full object-cover" alt="attachment" />
                            </div>
                        ))}
                        <FormattedText text={msg.text} />
                        {msg.encrypted && <div className="absolute -bottom-1 -right-1 p-1 bg-inherit rounded-full"><ICONS.Lock /></div>}
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-widest opacity-40 px-2">{msg.sender.name} • {msg.time}</span>
                 </div>
              </div>
            ))}
            {isAiThinking && (
              <div className="flex justify-start animate-pulse">
                <div className="bg-white/5 px-6 py-4 rounded-[2.5rem] rounded-tl-none flex gap-2">
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            )}
          </div>

          <div className="p-8 border-t border-white/5">
             {pendingAttachment && (
                 <div className="mb-4 p-3 rounded-2xl bg-black/20 border border-white/5 flex items-center gap-4 animate-in zoom-in-95">
                     <img src={pendingAttachment.url} className="w-16 h-16 rounded-xl object-cover border border-white/10" alt="pending" />
                     <div className="flex-1">
                         <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Neural Buffer Ready</p>
                         <p className="text-xs opacity-50">{pendingAttachment.name}</p>
                     </div>
                     <button onClick={() => setPendingAttachment(null)} className="p-2 hover:bg-white/10 rounded-lg opacity-40 hover:opacity-100 transition-all text-sm">✕</button>
                 </div>
             )}
             <div className={`p-4 rounded-[2.5rem] border flex items-end gap-3 transition-all ${isGold ? 'bg-black/20 border-white/5 focus-within:border-amber-500/50' : 'bg-slate-50 border-slate-200 focus-within:border-slate-400 shadow-inner'}`}>
                <div className="relative">
                    <button onClick={() => setShowGifPicker(!showGifPicker)} className={`p-3 rounded-2xl hover:bg-black/10 transition-colors ${showGifPicker ? 'text-amber-500' : 'text-slate-400'}`}><ICONS.Gif /></button>
                    {showGifPicker && (
                        <div className={`absolute bottom-full mb-4 left-0 w-80 p-6 rounded-[2.5rem] border shadow-3xl z-[100] animate-in slide-in-from-bottom-4 brushed-metal ${isGold ? 'bg-amber-950 border-amber-900' : 'bg-white border-slate-200'}`}>
                            <h5 className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-50">Neural GIF Pulse</h5>
                            <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto no-scrollbar">
                                {MOCK_GIFS.map(gif => (
                                    <button key={gif.id} onClick={() => selectGif(gif.url)} className="rounded-xl overflow-hidden group relative border border-white/5 hover:border-amber-500 transition-all">
                                        <img src={gif.url} className="w-full h-24 object-cover" alt="gif" />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                                            <span className="text-[8px] font-black uppercase text-white">Select</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <textarea 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                  placeholder="Shout neural packet..."
                  className="flex-1 bg-transparent border-none outline-none resize-none py-3 text-sm min-h-[44px] max-h-[120px] no-scrollbar placeholder:opacity-30"
                />
                
                <Tooltip text="Neural Refine (AI Auto-Correct)" theme={theme}>
                  <button 
                    onClick={handleAutoCorrect}
                    disabled={!inputValue.trim() || isCorrecting}
                    className={`p-3 rounded-2xl transition-all relative ${isCorrecting ? 'text-emerald-500 animate-pulse' : (isGold ? 'text-amber-500/50 hover:text-amber-500' : 'text-slate-400 hover:text-slate-900')} disabled:opacity-20`}
                  >
                    {isCorrecting ? <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div> : <ICONS.Sparkles />}
                  </button>
                </Tooltip>

                <button 
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() && !pendingAttachment}
                  className={`p-3 rounded-2xl transition-all ${isGold ? 'bg-amber-500 text-amber-950 shadow-lg hover:scale-105' : 'bg-slate-800 text-white shadow-md hover:bg-slate-900'} disabled:opacity-50`}
                >
                  <ICONS.Send />
                </button>
             </div>
          </div>
        </div>
      </div>

      {showSummary && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className={`w-full max-w-lg rounded-[3rem] p-10 border shadow-3xl brushed-metal ${isGold ? 'bg-amber-950 border-amber-800 text-amber-50' : 'bg-white border-slate-200 text-slate-900'}`}>
             <h3 className="text-2xl font-black uppercase tracking-tighter mb-6 flex items-center gap-3">
                <ICONS.FileText /> AI Conversation Recap
             </h3>
             <div className="p-6 rounded-2xl bg-black/20 border border-white/5 italic text-sm leading-relaxed opacity-80 whitespace-pre-wrap">
                {activeSummary}
             </div>
             <button onClick={() => setShowSummary(false)} className={`w-full mt-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest ${primaryBtn}`}>Acknowledge Recap</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatRoom;

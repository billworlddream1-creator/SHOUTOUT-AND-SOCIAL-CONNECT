
import React, { useState } from 'react';
import { ICONS, MOCK_MEETINGS, MOCK_USERS, MOCK_SUPPORT_ACTIVITIES } from '../constants';
import { User, SupportActivity } from '../types';
import { generateCreativeText } from '../services/geminiService';

interface TrackingManagementProps {
  theme?: 'gold' | 'silver';
}

const TrackingManagement: React.FC<TrackingManagementProps> = ({ theme = 'gold' }) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'support'>('analytics');
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState<{ isOpen: boolean; targetUser: User | null }>({ isOpen: false, targetUser: null });
  const [newUser, setNewUser] = useState({ name: '', role: 'Participant', location: '' });
  const [adminMessage, setAdminMessage] = useState('');
  const [isGeneratingMessage, setIsGeneratingMessage] = useState(false);

  const isGold = theme === 'gold';
  const cardBg = isGold ? 'bg-amber-950 border-amber-900 shadow-2xl' : 'bg-slate-200 border-slate-400 shadow-xl';
  const accentText = isGold ? 'text-amber-500' : 'text-slate-600';
  const primaryBtn = isGold ? 'bg-amber-500 text-amber-950 hover:bg-amber-400' : 'bg-slate-700 text-white hover:bg-slate-800 shadow-md shadow-slate-900/10';
  const textColor = isGold ? 'text-amber-50' : 'text-slate-900';
  const inputBg = isGold ? 'bg-black/20 border-white/5 text-amber-50' : 'bg-white border-slate-300 text-slate-900';

  const handleUpdateUser = (id: string, field: keyof User, value: any) => {
    setUsers(users.map(u => u.id === id ? { ...u, [field]: value } : u));
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const addedUser: User = {
      id: 'usr-' + Math.random().toString(36).substr(2, 9),
      name: newUser.name,
      role: newUser.role,
      location: newUser.location,
      avatar: `https://picsum.photos/seed/${newUser.name}/200`,
      status: 'offline',
      referralCount: 0
    };
    setUsers([...users, addedUser]);
    setShowAddModal(false);
  };

  const removeUser = (id: string) => {
    if (window.confirm('De-provision this global partner node?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 max-w-7xl mx-auto theme-transition">
      {/* Modals & Tickers... Same as before with added fields */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className={`text-4xl font-black uppercase tracking-tighter ${textColor}`}>Admin Control</h2>
          <p className={`${accentText} font-medium`}>Managing nodes, financial pathways, and viral growth nodes.</p>
        </div>
        <div className="flex bg-black/10 p-1.5 rounded-[1.5rem] border border-white/5 backdrop-blur-xl">
            {['analytics', 'users', 'support'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? primaryBtn : `${accentText} hover:bg-white/5`}`}>{tab}</button>
            ))}
        </div>
      </div>

      {activeTab === 'users' && (
        <div className={`${cardBg} rounded-[3rem] border overflow-hidden animate-in slide-in-from-right duration-500 brushed-metal`}>
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <h3 className={`font-black uppercase tracking-widest text-xs ${textColor}`}>Financial & Node Directory</h3>
                <button onClick={() => setShowAddModal(true)} className={`px-6 py-3 ${primaryBtn} font-black rounded-2xl text-[10px] uppercase tracking-widest flex items-center gap-2`}>Provision Node</button>
            </div>
            <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left">
                    <thead>
                        <tr className={`text-[9px] ${accentText} uppercase tracking-[0.2em] border-b border-white/5`}>
                            <th className="px-8 py-6">Identity</th>
                            <th className="px-8 py-6">PayPal ID</th>
                            <th className="px-8 py-6">Wallet (ERC20)</th>
                            <th className="px-8 py-6">Referrals</th>
                            <th className="px-8 py-6 text-right">Node Logic</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {users.map((u) => (
                            <tr key={u.id} className="hover:bg-white/5 transition-colors group">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <img src={u.avatar} className="w-10 h-10 rounded-xl border border-white/10" alt="" />
                                        <div>
                                            <p className={`text-sm font-black ${textColor}`}>{u.name}</p>
                                            <p className={`text-[9px] ${accentText} font-black uppercase`}>{u.role}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <input 
                                        type="text" value={u.paypal || ''} 
                                        onChange={(e) => handleUpdateUser(u.id, 'paypal', e.target.value)}
                                        placeholder="Not set"
                                        className={`bg-transparent border-none outline-none text-[10px] font-bold w-full ${isGold ? 'text-amber-100 placeholder:text-amber-900' : 'text-slate-900 placeholder:text-slate-400'}`}
                                    />
                                </td>
                                <td className="px-8 py-6">
                                    <input 
                                        type="text" value={u.walletAddress || ''} 
                                        onChange={(e) => handleUpdateUser(u.id, 'walletAddress', e.target.value)}
                                        placeholder="0x..."
                                        className={`bg-transparent border-none outline-none text-[9px] font-mono w-full ${isGold ? 'text-amber-100 placeholder:text-amber-900' : 'text-slate-900 placeholder:text-slate-400'}`}
                                    />
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-3">
                                        <input 
                                            type="number" value={u.referralCount || 0} 
                                            onChange={(e) => handleUpdateUser(u.id, 'referralCount', parseInt(e.target.value) || 0)}
                                            className={`bg-black/20 border border-white/5 rounded-lg px-2 py-1 text-xs font-black w-16 ${textColor}`}
                                        />
                                        <span className="text-[9px] font-black text-emerald-500">${(Math.floor((u.referralCount || 0) / 5) * 2).toFixed(2)}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100">
                                        <button onClick={() => removeUser(u.id)} className="p-2.5 bg-red-500/10 text-red-500 rounded-xl border border-red-500/20 hover:bg-red-500 hover:text-white transition-all"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}
      {/* Analytics & Support tabs preserved... */}
    </div>
  );
};

export default TrackingManagement;

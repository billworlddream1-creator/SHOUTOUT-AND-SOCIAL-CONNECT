
import React, { useState, useRef } from 'react';
import { User, UserRole } from '../types';
import { ICONS } from '../constants';

interface AuthProps {
  onAuthSuccess: (user: User) => void;
  theme?: 'gold' | 'silver';
}

type AuthMode = 'login' | 'signup' | 'reset';

const Auth: React.FC<AuthProps> = ({ onAuthSuccess, theme = 'gold' }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isResetSuccess, setIsResetSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isRemembered, setIsRemembered] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'Participant' as UserRole,
    country: 'United States',
    agreeToTerms: false
  });

  const isGold = theme === 'gold';
  const mainBg = isGold ? 'bg-[#2d1202]' : 'bg-[#e2e8f0]';
  const cardBg = isGold ? 'bg-[#1c0b01]/95' : 'bg-white';
  const accentColor = isGold ? 'bg-amber-500 text-amber-950 shadow-amber-500/20' : 'bg-slate-800 text-white shadow-slate-900/20';
  const primaryBtn = isGold ? 'bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-lg' : 'bg-slate-800 hover:bg-slate-900 text-white shadow-xl';
  const inputBg = isGold ? 'bg-black/40 border-amber-900/30 text-amber-50' : 'bg-slate-50 border-slate-200 text-slate-900';
  const accentText = isGold ? 'text-amber-500' : 'text-slate-600';
  const headingColor = isGold ? 'text-amber-50' : 'text-slate-900';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'reset') {
      setIsResetSuccess(true);
      setTimeout(() => {
        setIsResetSuccess(false);
        setMode('login');
      }, 3000);
      return;
    }
    if (mode === 'signup' && !formData.agreeToTerms) {
      alert("Please agree to the terms and conditions.");
      return;
    }
    handleMockLogin();
  };

  const handleMockLogin = (name?: string) => {
    const newUser: User = {
      id: 'usr-' + Math.random().toString(36).substr(2, 9),
      name: name || formData.fullName || 'Authorized Node',
      avatar: avatarPreview || `https://picsum.photos/seed/${name || formData.fullName || 'user'}/200`,
      status: 'online',
      role: formData.role,
      location: formData.country,
      email: formData.email,
    };
    onAuthSuccess(newUser);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData({ ...formData, [name]: val });
  };

  return (
    <div className={`h-full flex flex-col md:flex-row ${mainBg} overflow-hidden font-inter`}>
      {/* Professional Information Sidebar (Left) */}
      <div className={`hidden lg:flex w-[40%] flex-col p-16 justify-between relative overflow-hidden ${isGold ? 'bg-amber-950' : 'bg-slate-800 text-white'}`}>
        <div className="z-10 space-y-12">
          <div className="flex items-center gap-4 group">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl ${accentColor} transform group-hover:rotate-12 transition-transform`}>S</div>
            <div>
              <h1 className="text-3xl font-black uppercase tracking-tighter leading-none">Shoutout</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Global Neural Connect</p>
            </div>
          </div>

          <div className="space-y-8 max-w-sm">
            <h2 className="text-5xl font-black leading-tight tracking-tighter uppercase">Connect <br/> The World <br/> Professionally.</h2>
            <p className="text-sm opacity-60 font-medium leading-relaxed">
              Shoutout provides an enterprise-grade neural bridge for conferences, class meetings, and individual high-fidelity calls across the global node network.
            </p>
          </div>

          <div className="space-y-6">
            {[
              { icon: <ICONS.Lock />, title: 'End-to-End Encryption', desc: 'Secure neural packets' },
              { icon: <ICONS.Globe />, title: 'Global Edge Nodes', desc: 'Minimal latency routing' },
              { icon: <ICONS.Sparkles />, title: 'AI Assistant Node', desc: 'Real-time neural summaries' }
            ].map((feature, i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className={`p-2 rounded-lg bg-white/5 border border-white/10 ${isGold ? 'text-amber-500' : 'text-white'}`}>{feature.icon}</div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest">{feature.title}</h4>
                  <p className="text-[10px] opacity-40 uppercase font-bold">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="z-10 pt-10 border-t border-white/5">
          <p className="text-[10px] font-black uppercase tracking-widest opacity-30 italic">Trusted by 1.2M nodes worldwide</p>
        </div>

        {/* Background Pattern */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[80%] h-[80%] border-[40px] border-white/20 rounded-full animate-spin-slow"></div>
        </div>
      </div>

      {/* Auth Form Section (Right) */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 z-20 overflow-y-auto no-scrollbar">
        <div className={`w-full max-w-xl ${cardBg} p-10 md:p-16 rounded-[4rem] shadow-3xl border ${isGold ? 'border-amber-900/30' : 'border-slate-200'} animate-in zoom-in-95 duration-500 relative`}>
          
          <div className="text-center mb-10 lg:hidden">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl mx-auto mb-4 ${accentColor}`}>S</div>
            <h2 className={`text-3xl font-black uppercase tracking-tighter ${headingColor}`}>Shoutout</h2>
          </div>

          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className={`text-4xl font-black uppercase tracking-tighter ${headingColor}`}>
                {mode === 'login' ? 'Authentication' : mode === 'signup' ? 'Node Provision' : 'Recovery'}
              </h2>
              <p className={`text-[10px] ${accentText} font-black uppercase tracking-[0.3em] mt-1`}>Secure Global Gateway</p>
            </div>
          </div>

          {isResetSuccess ? (
            <div className="text-center py-10 animate-in fade-in zoom-in-95">
              <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <h3 className={`text-xl font-black uppercase ${headingColor}`}>Transmission Sent</h3>
              <p className={`text-xs ${accentText} mt-2`}>Check your neural address for the restoration link.</p>
            </div>
          ) : (
            <>
              <div className="space-y-6">
                {/* Google Login as Primary SSO */}
                <button 
                  onClick={() => handleMockLogin('Google Associate')}
                  className={`w-full py-4 rounded-2xl border flex items-center justify-center gap-4 transition-all transform hover:scale-[1.01] active:scale-95 group relative shadow-md ${
                    isGold ? 'bg-amber-900/10 border-amber-900/30 text-amber-100' : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <ICONS.Google />
                  <span className="text-[11px] font-black uppercase tracking-widest">Connect with Google SSO</span>
                </button>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center"><div className={`w-full border-t ${isGold ? 'border-amber-900/30' : 'border-slate-100'}`}></div></div>
                  <div className="relative flex justify-center"><span className={`px-4 text-[9px] font-black uppercase tracking-widest ${isGold ? 'bg-[#1c0b01] text-amber-900' : 'bg-white text-slate-400'}`}>Neural Relay Auth</span></div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {mode === 'signup' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-[9px] uppercase tracking-widest font-black ${accentText} mb-2 ml-2`}>Node Identity</label>
                        <input required name="fullName" value={formData.fullName} onChange={handleChange} type="text" placeholder="Full Legal Name" className={`w-full ${inputBg} rounded-2xl px-5 py-4 text-sm outline-none transition-all placeholder:opacity-30 border shadow-inner`} />
                      </div>
                      <div>
                        <label className={`block text-[9px] uppercase tracking-widest font-black ${accentText} mb-2 ml-2`}>Neural Role</label>
                        <select name="role" value={formData.role} onChange={handleChange} className={`w-full ${inputBg} rounded-2xl px-5 py-4 text-sm outline-none transition-all border shadow-inner appearance-none cursor-pointer`}>
                          <option value="Participant">Participant</option>
                          <option value="Speaker">Speaker</option>
                          <option value="Moderator">Moderator</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className={`block text-[9px] uppercase tracking-widest font-black ${accentText} mb-2 ml-2`}>Relay Address</label>
                    <input required name="email" value={formData.email} onChange={handleChange} type="email" placeholder="node@shoutout.network" className={`w-full ${inputBg} rounded-2xl px-5 py-4 text-sm outline-none transition-all placeholder:opacity-30 border shadow-inner`} />
                  </div>

                  {mode !== 'reset' && (
                    <div className="relative">
                      <label className={`block text-[9px] uppercase tracking-widest font-black ${accentText} mb-2 ml-2`}>Neural Key</label>
                      <div className="relative">
                        <input 
                          required 
                          name="password" 
                          value={formData.password} 
                          onChange={handleChange} 
                          type={showPassword ? "text" : "password"} 
                          placeholder="••••••••" 
                          className={`w-full ${inputBg} rounded-2xl px-5 py-4 pr-14 text-sm outline-none transition-all placeholder:opacity-30 border shadow-inner`} 
                        />
                        <button 
                          type="button" 
                          onClick={() => setShowPassword(!showPassword)}
                          className={`absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-lg ${accentText} opacity-40 hover:opacity-100`}
                        >
                          {showPassword ? <ICONS.EyeOff /> : <ICONS.Eye />}
                        </button>
                      </div>
                    </div>
                  )}

                  {mode === 'login' && (
                    <div className="flex items-center justify-between px-2">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" checked={isRemembered} onChange={() => setIsRemembered(!isRemembered)} className="hidden" />
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${isRemembered ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'}`}>
                          {isRemembered && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest ${accentText}`}>Remember Key</span>
                      </label>
                      <button type="button" onClick={() => setMode('reset')} className={`text-[9px] font-black uppercase tracking-widest ${accentText} hover:underline`}>Forgot Key?</button>
                    </div>
                  )}

                  {mode === 'signup' && (
                    <label className="flex items-center gap-3 cursor-pointer group px-2">
                        <input type="checkbox" name="agreeToTerms" checked={formData.agreeToTerms} onChange={handleChange} className="hidden" />
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${formData.agreeToTerms ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'}`}>
                          {formData.agreeToTerms && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest ${accentText}`}>Accept Neural Protocols</span>
                    </label>
                  )}

                  <button 
                    type="submit" 
                    className={`w-full py-5 ${primaryBtn} font-black rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 mt-4 uppercase tracking-[0.2em] text-xs`}
                  >
                    {mode === 'login' ? 'Establish Link' : mode === 'signup' ? 'Provision Account' : 'Request Recovery'}
                  </button>
                </form>

                <div className="text-center pt-6">
                  {mode === 'login' ? (
                    <p className={`text-[10px] font-black uppercase tracking-widest ${accentText}`}>
                      New to the network? <button onClick={() => setMode('signup')} className="underline hover:text-amber-400">Request Provision</button>
                    </p>
                  ) : (
                    <button onClick={() => { setMode('login'); setIsResetSuccess(false); }} className={`text-[10px] font-black uppercase tracking-widest ${accentText} hover:underline flex items-center gap-2 mx-auto`}>
                      <ICONS.ArrowLeft /> Return to Login Relay
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;

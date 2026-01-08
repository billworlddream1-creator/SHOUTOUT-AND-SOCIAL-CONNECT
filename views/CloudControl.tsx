
import React, { useState } from 'react';
import { ICONS } from '../constants';

const CloudControl: React.FC = () => {
  const [activeNodes] = useState([
    { id: 'node-01', region: 'US-East-1', status: 'Healthy', load: 45, uptime: '142d 4h' },
    { id: 'node-02', region: 'EU-West-2', status: 'Healthy', load: 68, uptime: '12d 18h' },
    { id: 'node-03', region: 'AP-South-1', status: 'Maintenance', load: 12, uptime: '0d 2h' },
    { id: 'node-04', region: 'SA-East-1', status: 'Healthy', load: 31, uptime: '89d 12h' },
  ]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-700 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Cloud Infrastructure</h2>
          <p className="text-slate-400">Manage global edge nodes and real-time scaling services.</p>
        </div>
        <div className="flex gap-2">
            <button className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold flex items-center gap-2 transition-all">
                <ICONS.Sparkles /> Deploy New Node
            </button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] shadow-xl ring-1 ring-white/5">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Storage Capacity</h4>
            <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-bold">4.2</span>
                <span className="text-slate-500 mb-1 font-bold uppercase text-sm">Petabytes</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 w-[65%]"></div>
            </div>
            <p className="text-[10px] text-slate-500 mt-2 font-medium">65% of available world cloud allocated</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] shadow-xl ring-1 ring-white/5">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Network Latency (Avg)</h4>
            <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-bold text-emerald-400">18</span>
                <span className="text-slate-500 mb-1 font-bold uppercase text-sm">ms</span>
            </div>
            <div className="flex gap-1 h-8 items-end">
                {[4, 6, 3, 7, 5, 8, 4, 6, 2, 5].map((h, i) => (
                    <div key={i} className="flex-1 bg-emerald-500/20 rounded-t-sm" style={{ height: `${h * 10}%` }}></div>
                ))}
            </div>
            <p className="text-[10px] text-slate-500 mt-2 font-medium">Optimal performance across 56 regions</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] shadow-xl ring-1 ring-white/5">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Security Protocol</h4>
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <span className="text-xl font-bold text-emerald-400 tracking-tight">Level 4 Active</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">End-to-end quantum encryption enabled for all global voice and data packets.</p>
        </div>
      </div>

      {/* Node Management */}
      <div className="bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
            <h3 className="font-bold flex items-center gap-2">
                <ICONS.Cloud /> Edge Node Control System
            </h3>
            <span className="text-xs font-bold text-indigo-400">System Ver: 4.8.2-Stable</span>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="text-[10px] text-slate-500 uppercase tracking-[0.2em] border-b border-slate-800 bg-slate-950/20">
                        <th className="px-8 py-4 font-bold">Node ID</th>
                        <th className="px-8 py-4 font-bold">Region</th>
                        <th className="px-8 py-4 font-bold">CPU Load</th>
                        <th className="px-8 py-4 font-bold">Status</th>
                        <th className="px-8 py-4 font-bold text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                    {activeNodes.map((node) => (
                        <tr key={node.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="px-8 py-5 font-mono text-xs text-indigo-300">{node.id}</td>
                            <td className="px-8 py-5 text-sm font-medium">{node.region}</td>
                            <td className="px-8 py-5">
                                <div className="flex items-center gap-3 w-40">
                                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                        <div className={`h-full ${node.load > 60 ? 'bg-amber-500' : 'bg-indigo-500'}`} style={{ width: `${node.load}%` }}></div>
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-400">{node.load}%</span>
                                </div>
                            </td>
                            <td className="px-8 py-5">
                                <span className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-widest ${
                                    node.status === 'Healthy' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                                }`}>
                                    {node.status}
                                </span>
                            </td>
                            <td className="px-8 py-5 text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-[10px] font-bold transition-all">Reboot</button>
                                    <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-[10px] font-bold transition-all">Console</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-900/40 via-indigo-900/40 to-slate-950 border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden">
        <div className="max-w-2xl relative z-10">
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <ICONS.Sparkles /> Intelligent Auto-Scaling
            </h3>
            <p className="text-indigo-100/70 leading-relaxed mb-6">
                Our AI-driven cloud controller predicted a traffic surge in <b>Asia Pacific</b> for the upcoming "React Performance" workshop. 
                New instances are being provisioned automatically to maintain <b>10ms</b> latency.
            </p>
            <div className="flex gap-4">
                <button className="px-6 py-2 bg-white text-indigo-950 font-bold rounded-xl text-sm transition-transform hover:scale-105">View Forecast</button>
                <button className="px-6 py-2 bg-white/10 text-white font-bold rounded-xl text-sm border border-white/20 transition-all hover:bg-white/20">Scaling Policy</button>
            </div>
        </div>
        <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
            <ICONS.Cloud />
        </div>
      </div>
    </div>
  );
};

export default CloudControl;


import React, { useState } from 'react';

interface TooltipProps {
  text: string | React.ReactNode;
  children: React.ReactNode;
  theme: 'gold' | 'silver';
}

const Tooltip: React.FC<TooltipProps> = ({ text, children, theme }) => {
  const [show, setShow] = useState(false);
  const isGold = theme === 'gold';

  return (
    <div className="relative flex items-center" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <div className={`absolute left-full ml-3 px-3 py-1.5 rounded-lg whitespace-nowrap z-[100] pointer-events-none animate-in fade-in slide-in-from-left-1 duration-200 border shadow-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 ${
          isGold 
            ? 'bg-amber-500 text-amber-950 border-amber-400' 
            : 'bg-slate-800 text-white border-slate-700'
        }`}>
          {text}
          {/* Arrow */}
          <div className={`absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 border-l border-b ${
            isGold ? 'bg-amber-500 border-amber-400' : 'bg-slate-800 border-slate-700'
          }`}></div>
        </div>
      )}
    </div>
  );
};

export default Tooltip;

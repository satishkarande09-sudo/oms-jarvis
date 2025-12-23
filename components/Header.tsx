
import React from 'react';
import { JarvisMode, SystemStats } from '../types';

interface HeaderProps {
  mode: JarvisMode;
  stats: SystemStats;
}

const Header: React.FC<HeaderProps> = ({ mode, stats }) => {
  return (
    <header className="h-16 border-b border-[var(--jarvis-primary)]/30 flex items-center justify-between px-6 jarvis-glass z-10">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-[var(--jarvis-primary)] flex items-center justify-center animate-pulse">
          <i className="fa-solid fa-atom text-[var(--jarvis-primary)] text-xl"></i>
        </div>
        <div>
          <h1 className="font-orbitron text-xl font-bold tracking-tighter text-[var(--jarvis-primary)]">JARVIS OS</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] opacity-60">Neural Network Assistant</p>
        </div>
      </div>

      <div className="flex gap-8 items-center">
        <div className="flex flex-col items-end">
          <span className="text-[10px] opacity-40 uppercase font-orbitron">Network Load</span>
          <div className="w-32 h-1 bg-white/5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[var(--jarvis-primary)] transition-all duration-500 shadow-[0_0_8px_var(--jarvis-primary-glow)]" 
              style={{ width: `${(stats.network / 1000) * 100}%` }}
            ></div>
          </div>
        </div>
        
        <div className="flex gap-4">
          <div className={`px-3 py-1 border border-[var(--jarvis-primary)]/40 rounded text-[12px] font-orbitron flex items-center gap-2 text-[var(--jarvis-primary)]`}>
            <span className={`w-2 h-2 rounded-full animate-pulse bg-[var(--jarvis-primary)]`}></span>
            {mode} PROTOCOL
          </div>
          <button className="text-[var(--jarvis-primary)]/40 hover:text-[var(--jarvis-primary)] transition-colors">
            <i className="fa-solid fa-gear text-lg"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;

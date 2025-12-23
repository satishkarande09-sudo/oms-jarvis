
import React from 'react';
import { SystemStats } from '../types';

interface SidebarProps {
  stats: SystemStats;
}

const Sidebar: React.FC<SidebarProps> = ({ stats }) => {
  const StatItem = ({ label, value, unit, icon }: { label: string, value: number, unit: string, icon: string }) => (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs uppercase tracking-wider text-gray-400 flex items-center gap-2">
          <i className={`fa-solid ${icon} text-[var(--jarvis-primary)]/50`}></i>
          {label}
        </span>
        <span className="font-orbitron text-sm text-[var(--jarvis-primary)]">{value.toFixed(1)}{unit}</span>
      </div>
      <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
        <div 
          className="h-full transition-all duration-1000 bg-[var(--jarvis-primary)] shadow-[0_0_8px_var(--jarvis-primary-glow)]" 
          style={{ width: `${Math.min(100, (value / (unit === 'KB/s' ? 10 : 1)))}%` }}
        ></div>
      </div>
    </div>
  );

  return (
    <div className="jarvis-glass rounded-lg p-4 flex-1">
      <h3 className="font-orbitron text-xs text-[var(--jarvis-primary)] uppercase mb-6 tracking-[0.3em] border-b border-white/5 pb-2">System Vitals</h3>
      
      <StatItem label="Central Processing" value={stats.cpu} unit="%" icon="fa-microchip" />
      <StatItem label="Physical Memory" value={stats.ram} unit="%" icon="fa-memory" />
      <StatItem label="Graphics Engine" value={stats.gpu} unit="%" icon="fa-ghost" />
      <StatItem label="Thermal Core" value={stats.temp} unit="°C" icon="fa-temperature-half" />
      
      <div className="mt-8">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-2 border border-white/5 rounded bg-white/5">
            <div className="text-[10px] opacity-40 uppercase">Fans</div>
            <div className="text-lg font-orbitron text-[var(--jarvis-primary)]">3240 <span className="text-[10px]">RPM</span></div>
          </div>
          <div className="p-2 border border-white/5 rounded bg-white/5">
            <div className="text-[10px] opacity-40 uppercase">Uptime</div>
            <div className="text-lg font-orbitron text-[var(--jarvis-primary)]">14<span className="text-[10px]">H</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

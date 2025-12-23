
import React, { useState, useEffect } from 'react';
import { JarvisMode, SystemLog, SystemStats } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import CentralCore from './components/CentralCore';
import TerminalLog from './components/TerminalLog';
import SecurityMonitor from './components/SecurityMonitor';
import SearchInterface from './components/SearchInterface';
import VoiceController from './components/VoiceController';
import Fabricator from './components/Fabricator';

const App: React.FC = () => {
  const [mode, setMode] = useState<JarvisMode>(JarvisMode.NORMAL);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [activeTab, setActiveTab] = useState<'CORE' | 'FABRICATE'>('CORE');
  const [stats, setStats] = useState<SystemStats>({
    cpu: 12,
    ram: 45,
    gpu: 8,
    network: 150,
    temp: 42
  });
  const [isLiveActive, setIsLiveActive] = useState(false);

  // Theme Engine: Update CSS Variables when mode changes
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    
    // Remove old mode classes
    Object.values(JarvisMode).forEach(m => body.classList.remove(`mode-${m}`));
    body.classList.add(`mode-${mode}`);

    switch (mode) {
      case JarvisMode.STEALTH:
        root.style.setProperty('--jarvis-primary', '#a855f7');
        root.style.setProperty('--jarvis-primary-glow', 'rgba(168, 85, 247, 0.5)');
        root.style.setProperty('--jarvis-bg', '#020617');
        root.style.setProperty('--jarvis-accent', 'rgba(168, 85, 247, 0.05)');
        break;
      case JarvisMode.SENTRY:
        root.style.setProperty('--jarvis-primary', '#10b981');
        root.style.setProperty('--jarvis-primary-glow', 'rgba(16, 185, 129, 0.5)');
        root.style.setProperty('--jarvis-bg', '#052e16');
        root.style.setProperty('--jarvis-accent', 'rgba(16, 185, 129, 0.1)');
        break;
      case JarvisMode.COMBAT:
        root.style.setProperty('--jarvis-primary', '#ef4444');
        root.style.setProperty('--jarvis-primary-glow', 'rgba(239, 68, 68, 0.5)');
        root.style.setProperty('--jarvis-bg', '#450a0a');
        root.style.setProperty('--jarvis-accent', 'rgba(239, 68, 68, 0.15)');
        break;
      default: // NORMAL
        root.style.setProperty('--jarvis-primary', '#00f2ff');
        root.style.setProperty('--jarvis-primary-glow', 'rgba(0, 242, 255, 0.5)');
        root.style.setProperty('--jarvis-bg', '#000000');
        root.style.setProperty('--jarvis-accent', 'rgba(0, 242, 255, 0.1)');
        break;
    }
  }, [mode]);

  // Initialize JARVIS with a boot sequence
  useEffect(() => {
    addLog('System initialization sequence started...', 'info');
    setTimeout(() => addLog('Memory kernels loaded.', 'success'), 800);
    setTimeout(() => addLog('Neural interface established.', 'success'), 1500);
    setTimeout(() => addLog('JARVIS online. Standing by for instructions.', 'info'), 2200);

    const interval = setInterval(() => {
      setStats(prev => ({
        cpu: Math.min(100, Math.max(5, prev.cpu + (Math.random() * 10 - 5))),
        ram: Math.min(100, Math.max(20, prev.ram + (Math.random() * 2 - 1))),
        gpu: Math.min(100, Math.max(2, prev.gpu + (Math.random() * 5 - 2.5))),
        network: Math.min(1000, Math.max(10, prev.network + (Math.random() * 100 - 50))),
        temp: Math.min(95, Math.max(30, prev.temp + (Math.random() * 4 - 2)))
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const addLog = (message: string, type: SystemLog['type'] = 'info') => {
    setLogs(prev => [
      {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        message,
        type
      },
      ...prev
    ].slice(0, 50));
  };

  const handleCommand = (cmd: string) => {
    addLog(`Operator: ${cmd}`, 'info');
    const c = cmd.toLowerCase();
    
    if (c.includes('stealth') || c.includes('go dark') || c.includes('quiet')) {
      setMode(JarvisMode.STEALTH);
      addLog('Protocol: STEALTH. Cloaking active.', 'warning');
    } else if (c.includes('sentry') || c.includes('watch') || c.includes('security')) {
      setMode(JarvisMode.SENTRY);
      addLog('Protocol: SENTRY. Surveillance operational.', 'warning');
    } else if (c.includes('combat') || c.includes('red alert') || c.includes('attack')) {
      setMode(JarvisMode.COMBAT);
      addLog('Protocol: COMBAT. Weapon systems simulated.', 'error');
    } else if (c.includes('fabricate') || c.includes('design')) {
      setActiveTab('FABRICATE');
      addLog('Accessing Fabrication Module.', 'info');
    } else if (c.includes('core') || c.includes('reset') || c.includes('normal') || c.includes('stand down')) {
      setMode(JarvisMode.NORMAL);
      setActiveTab('CORE');
      addLog('Returning to Standard Protocol.', 'success');
    } else {
      addLog(`Analyzing command: ${cmd}`, 'info');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col overflow-hidden">
      <Header mode={mode} stats={stats} />
      
      <main className="flex-1 flex p-4 gap-4 overflow-hidden">
        {/* Left Column: System Status & Camera */}
        <div className="w-1/4 flex flex-col gap-4">
          <Sidebar stats={stats} />
          <SecurityMonitor mode={mode} onEvent={(msg) => addLog(msg, 'warning')} />
        </div>

        {/* Center: Core UI & Voice Interface */}
        <div className="flex-1 flex flex-col gap-4 relative">
          <div className="flex-1 flex flex-col items-center justify-center relative jarvis-glass rounded-lg">
            {/* View Toggle */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-4 z-10">
              <button 
                onClick={() => setActiveTab('CORE')}
                className={`text-[10px] font-orbitron tracking-widest px-4 py-1 border transition-all ${activeTab === 'CORE' ? 'border-[var(--jarvis-primary)] text-[var(--jarvis-primary)] bg-[var(--jarvis-primary-glow)] opacity-100' : 'border-white/10 text-white/20'}`}
              >
                NEURAL CORE
              </button>
              <button 
                onClick={() => setActiveTab('FABRICATE')}
                className={`text-[10px] font-orbitron tracking-widest px-4 py-1 border transition-all ${activeTab === 'FABRICATE' ? 'border-[var(--jarvis-primary)] text-[var(--jarvis-primary)] bg-[var(--jarvis-primary-glow)] opacity-100' : 'border-white/10 text-white/20'}`}
              >
                FABRICATION
              </button>
            </div>

            {activeTab === 'CORE' ? (
              <div className="flex flex-col items-center">
                <CentralCore mode={mode} isActive={isLiveActive} />
                <div className="mt-8">
                  <VoiceController 
                    isActive={isLiveActive} 
                    onToggle={setIsLiveActive} 
                    onLog={addLog}
                  />
                </div>
              </div>
            ) : (
              <Fabricator onLog={addLog} />
            )}
          </div>
          <div className="h-1/3 jarvis-glass rounded-lg overflow-hidden flex flex-col">
            <SearchInterface onCommand={handleCommand} onLog={addLog} />
          </div>
        </div>

        {/* Right Column: Console & History */}
        <div className="w-1/4 flex flex-col gap-4">
          <TerminalLog logs={logs} />
        </div>
      </main>

      {/* Footer / Status Bar */}
      <footer className="h-8 border-t border-[var(--jarvis-primary)]/30 bg-black/50 px-4 flex items-center justify-between text-[10px] font-orbitron uppercase tracking-widest text-[var(--jarvis-primary)]">
        <div className="flex gap-4">
          <span>PROTOCOL: {mode}</span>
          <span className="opacity-50">|</span>
          <span>ACTIVE_TAB: {activeTab}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full ${isLiveActive ? 'bg-red-500 animate-pulse' : 'bg-gray-600'}`}></span>
          NEURAL LINK: {isLiveActive ? 'ACTIVE' : 'STANDBY'}
        </div>
        <div className="flex gap-4">
          <span>LATENCY: 14MS</span>
          <span>ENCRYPTION: AES-256</span>
          <span>POWER: GRID SOURCE</span>
        </div>
      </footer>
    </div>
  );
};

export default App;

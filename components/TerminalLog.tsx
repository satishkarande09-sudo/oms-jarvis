
import React, { useRef, useEffect } from 'react';
import { SystemLog } from '../types';

interface TerminalLogProps {
  logs: SystemLog[];
}

const TerminalLog: React.FC<TerminalLogProps> = ({ logs }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [logs]);

  const getColorClass = (type: SystemLog['type']) => {
    switch (type) {
      case 'success': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-cyan-400';
    }
  };

  return (
    <div className="jarvis-glass rounded-lg p-4 flex-1 flex flex-col overflow-hidden">
      <h3 className="font-orbitron text-xs text-cyan-500 uppercase mb-4 tracking-[0.3em] border-b border-cyan-500/20 pb-2">Event Console</h3>
      <div ref={containerRef} className="flex-1 overflow-y-auto font-mono text-[11px] space-y-2 pr-2">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 animate-fadeIn">
            <span className="text-gray-600 whitespace-nowrap">[{log.timestamp}]</span>
            <span className={getColorClass(log.type)}>
              {log.type === 'success' && '✓ '}
              {log.type === 'warning' && '⚠ '}
              {log.type === 'error' && '✖ '}
              {log.message}
            </span>
          </div>
        ))}
        {logs.length === 0 && <div className="text-gray-600 italic">No events recorded...</div>}
      </div>
    </div>
  );
};

export default TerminalLog;

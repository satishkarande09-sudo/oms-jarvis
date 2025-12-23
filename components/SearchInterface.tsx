
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { ChatMessage, GroundingSource } from '../types';

interface SearchInterfaceProps {
  onCommand: (cmd: string) => void;
  onLog: (msg: string, type: 'info' | 'success' | 'error') => void;
}

const SearchInterface: React.FC<SearchInterfaceProps> = ({ onCommand, onLog }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput('');
    setHistory(prev => [...prev, { id: Date.now().toString(), role: 'user', text: userText }]);
    
    // Check if it's a direct system command
    if (userText.startsWith('/')) {
      onCommand(userText.substring(1));
      return;
    }

    setLoading(true);
    onLog(`Inquiry: "${userText}"`, 'info');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userText,
        config: {
          systemInstruction: 'You are JARVIS, a sophisticated British AI assistant. Be concise, professional, and slightly witty. Use technical terminology when appropriate. If providing factual data, acknowledge grounding sources.',
          tools: [{ googleSearch: {} }]
        }
      });

      const text = response.text || "I'm sorry sir, I couldn't process that request.";
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const sources: GroundingSource[] = groundingChunks?.map((chunk: any) => ({
        title: chunk.web?.title || 'Source',
        uri: chunk.web?.uri || '#'
      })) || [];

      setHistory(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text,
        sources
      }]);
      onLog('Response generated with external grounding.', 'success');
    } catch (err) {
      console.error(err);
      onLog('Failed to retrieve neural data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {history.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center">
            <i className="fa-solid fa-keyboard text-4xl mb-4"></i>
            <p className="text-sm font-orbitron uppercase tracking-widest">Awaiting Input Query or System Command</p>
            <p className="text-[10px] mt-2">Example: "Find the latest news on SpaceX" or "/stealth"</p>
          </div>
        )}
        {history.map(msg => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] rounded p-3 text-sm ${
              msg.role === 'user' 
                ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-200' 
                : 'bg-slate-900/50 border border-cyan-500/10 text-cyan-400 font-medium'
            }`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[9px] uppercase tracking-widest opacity-60 font-orbitron">
                  {msg.role === 'user' ? 'Operator' : 'JARVIS'}
                </span>
                {msg.role === 'assistant' && <i className="fa-solid fa-microchip text-[10px] text-cyan-500"></i>}
              </div>
              <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-3 border-t border-cyan-500/10">
                  <div className="text-[9px] uppercase mb-1 opacity-50">Grounding Chunks:</div>
                  <div className="flex flex-wrap gap-2">
                    {msg.sources.map((s, idx) => (
                      <a 
                        key={idx} 
                        href={s.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[10px] bg-cyan-500/10 hover:bg-cyan-500/20 px-2 py-0.5 rounded border border-cyan-500/20 transition-colors truncate max-w-[150px]"
                      >
                        <i className="fa-solid fa-link mr-1"></i> {s.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-3 text-cyan-500/50 italic animate-pulse">
            <i className="fa-solid fa-circle-notch fa-spin"></i>
            <span className="text-xs font-orbitron">Synthesizing Neural Response...</span>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-cyan-500/20 bg-black/40">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Interrogate JARVIS or enter system protocol..."
            className="w-full bg-slate-900/50 border border-cyan-500/30 rounded-lg py-3 px-4 pl-12 text-cyan-400 placeholder:text-cyan-900 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-rajdhani"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500">
            <i className="fa-solid fa-terminal"></i>
          </div>
          <button 
            type="submit"
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-cyan-600 hover:bg-cyan-500 text-black px-4 py-1.5 rounded font-orbitron text-[10px] font-bold transition-all disabled:opacity-50"
            disabled={loading}
          >
            EXECUTE
          </button>
        </form>
      </div>
    </div>
  );
};

export default SearchInterface;


import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

interface FabricatorProps {
  onLog: (msg: string, type: 'info' | 'success' | 'error') => void;
}

const Fabricator: React.FC<FabricatorProps> = ({ onLog }) => {
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleFabricate = async () => {
    if (!prompt.trim() || generating) return;

    setGenerating(true);
    onLog(`Initiating visual fabrication: ${prompt}`, 'info');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `A high-tech, futuristic holographic blueprint or schematic of ${prompt}. Dark background, cyan neon lines, detailed technical annotations, cinematic lighting, 8k resolution.` }],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9"
          }
        }
      });

      let imageUrl = null;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (imageUrl) {
        setResult(imageUrl);
        onLog('Visual asset fabricated successfully.', 'success');
      } else {
        throw new Error('No image data returned.');
      }
    } catch (err) {
      console.error(err);
      onLog('Fabrication sequence failed. Neural mismatch.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col p-6 animate-fadeIn">
      <div className="flex-1 border-2 border-cyan-500/20 rounded-lg relative overflow-hidden bg-slate-950/50 flex items-center justify-center">
        {result ? (
          <div className="relative w-full h-full p-2">
            <img src={result} alt="Fabricated asset" className="w-full h-full object-contain opacity-80" />
            <div className="absolute inset-0 pointer-events-none border border-cyan-400/30">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-400"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-400"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyan-400"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-400"></div>
              <div className="absolute top-4 left-1/2 -translate-x-1/2 text-[10px] font-orbitron text-cyan-400/50 uppercase tracking-[0.5em]">Schematic Preview</div>
            </div>
          </div>
        ) : (
          <div className="text-cyan-900 flex flex-col items-center">
            <i className={`fa-solid ${generating ? 'fa-atom fa-spin' : 'fa-wand-magic-sparkles'} text-5xl mb-4 opacity-20`}></i>
            <p className="font-orbitron text-xs uppercase tracking-widest opacity-40">
              {generating ? 'Synthesizing Matter...' : 'Awaiting Fabrication Parameters'}
            </p>
          </div>
        )}
        
        {generating && (
          <div className="absolute inset-0 bg-cyan-500/5 flex items-center justify-center">
            <div className="w-full h-1 bg-cyan-400/50 absolute top-0 animate-[scan_2s_linear_infinite]"></div>
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <input 
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Design objective (e.g., 'Arc Reactor Mark II')"
          className="flex-1 bg-black/40 border border-cyan-500/30 rounded px-4 py-2 text-cyan-400 text-sm focus:outline-none focus:border-cyan-400 transition-colors"
        />
        <button 
          onClick={handleFabricate}
          disabled={generating || !prompt.trim()}
          className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-black font-orbitron text-[10px] font-bold px-6 py-2 rounded transition-all"
        >
          {generating ? 'WORKING...' : 'FABRICATE'}
        </button>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default Fabricator;


import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

interface VoiceControllerProps {
  isActive: boolean;
  onToggle: (active: boolean) => void;
  onLog: (msg: string, type: 'info' | 'success' | 'error' | 'warning') => void;
  onTranscription?: (text: string, role: 'user' | 'assistant') => void;
}

const VoiceController: React.FC<VoiceControllerProps> = ({ isActive, onToggle, onLog, onTranscription }) => {
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Utility: Encode/Decode PCM
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const stopLiveSession = useCallback(() => {
    if (sessionRef.current) {
      // sessionRef.current.close(); // Implicitly handled by cleaning up refs
      sessionRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (outAudioContextRef.current) {
      outAudioContextRef.current.close();
      outAudioContextRef.current = null;
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
    onLog('Neural Link Terminated.', 'warning');
    onToggle(false);
  }, [onLog, onToggle]);

  const startLiveSession = async () => {
    try {
      onLog('Establishing Neural Link...', 'info');
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const inCtx = new AudioContext({ sampleRate: 16000 });
      const outCtx = new AudioContext({ sampleRate: 24000 });
      audioContextRef.current = inCtx;
      outAudioContextRef.current = outCtx;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            onLog('Neural Link Established.', 'success');
            const source = inCtx.createMediaStreamSource(stream);
            const processor = inCtx.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const base64Data = encode(new Uint8Array(int16.buffer));
              
              sessionPromise.then(session => {
                session.sendRealtimeInput({
                  media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
                });
              });
            };

            source.connect(processor);
            processor.connect(inCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
              const base64Audio = message.serverContent.modelTurn.parts[0].inlineData.data;
              const audioBuffer = await decodeAudioData(decode(base64Audio), outCtx, 24000, 1);
              
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              const source = outCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outCtx.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Live Error:', e);
            onLog('Neural Link Error Detected.', 'error');
            stopLiveSession();
          },
          onclose: () => {
            onLog('Neural Link closed by remote host.', 'warning');
            stopLiveSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: 'You are JARVIS. Speak as a helpful, slightly witty British AI. Keep responses concise and focused on the desktop interface you are currently powering.'
        }
      });

      sessionRef.current = await sessionPromise;
      onToggle(true);

    } catch (err) {
      console.error(err);
      onLog('Failed to initialize voice interface.', 'error');
      stopLiveSession();
    }
  };

  return (
    <button
      onClick={isActive ? stopLiveSession : startLiveSession}
      className={`relative group px-6 py-3 rounded-full border-2 transition-all duration-500 font-orbitron text-xs tracking-widest overflow-hidden ${
        isActive 
          ? 'border-red-500 text-red-500 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.4)]' 
          : 'border-cyan-500 text-cyan-500 bg-cyan-500/10 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]'
      }`}
    >
      <div className="flex items-center gap-3 relative z-10">
        <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-red-500 animate-ping' : 'bg-cyan-500 animate-pulse'}`}></div>
        {isActive ? 'TERMINATE LINK' : 'ESTABLISH NEURAL LINK'}
      </div>
      {/* Background scanning effect */}
      <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-shimmer`}></div>
    </button>
  );
};

export default VoiceController;

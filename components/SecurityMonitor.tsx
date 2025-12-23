
import React, { useEffect, useRef, useState } from 'react';
import { JarvisMode } from '../types';

interface SecurityMonitorProps {
  mode: JarvisMode;
  onEvent: (msg: string) => void;
}

const SecurityMonitor: React.FC<SecurityMonitorProps> = ({ mode, onEvent }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    if (mode === JarvisMode.SENTRY) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setHasPermission(true);
            onEvent('Surveillance cameras initialized.');
          }
        })
        .catch(() => {
          onEvent('Security feed failed: Permission denied.');
        });
    } else {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
      setHasPermission(false);
    }
  }, [mode]);

  return (
    <div className="jarvis-glass rounded-lg overflow-hidden h-48 relative">
      <div className="absolute top-2 left-2 flex gap-1 z-10">
        <div className={`px-1.5 py-0.5 rounded text-[8px] font-orbitron text-white ${mode === JarvisMode.SENTRY ? 'bg-red-600 animate-pulse' : 'bg-gray-700'}`}>
          {mode === JarvisMode.SENTRY ? 'LIVE FEED' : 'OFFLINE'}
        </div>
        {mode === JarvisMode.SENTRY && (
          <div className="px-1.5 py-0.5 rounded text-[8px] font-orbitron text-white bg-blue-600">
            CAM_01
          </div>
        )}
      </div>

      <div className="w-full h-full bg-slate-900 flex items-center justify-center relative overflow-hidden">
        {mode === JarvisMode.SENTRY && hasPermission ? (
          <>
            <video ref={videoRef} autoPlay muted className="w-full h-full object-cover grayscale opacity-50 contrast-150" />
            <div className="absolute inset-0 pointer-events-none">
              {/* Scanning crosshair */}
              <div className="absolute top-1/2 left-0 w-full h-[1px] bg-cyan-500/30"></div>
              <div className="absolute left-1/2 top-0 w-[1px] h-full bg-cyan-500/30"></div>
              {/* Corner markings */}
              <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-cyan-500"></div>
              <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-cyan-500"></div>
              <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-cyan-500"></div>
              <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-cyan-500"></div>
            </div>
          </>
        ) : (
          <div className="text-gray-700 flex flex-col items-center">
            <i className="fa-solid fa-video-slash text-2xl mb-2"></i>
            <span className="text-[10px] uppercase font-orbitron">Feed Disabled</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecurityMonitor;

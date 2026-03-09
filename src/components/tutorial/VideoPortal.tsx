'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Loader2, Play, Pause, RotateCcw, Maximize2, Minimize2, 
  GripHorizontal, PlayCircle, MessageCircleQuestionMark, Gauge, FastForward, Rewind,
  Volume2, VolumeX, Volume1, Footprints 
} from 'lucide-react';
import { TUTORIALS, TutorialVideo } from './video-data';
import { useNextStep } from 'nextstepjs'; 

export default function VideoPortal() {
  const [activeVideo, setActiveVideo] = useState<TutorialVideo | null>(null);
  const [showWelcomeCard, setShowWelcomeCard] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isMuted, setIsMuted] = useState(false); 
  const [volume, setVolume] = useState(1); 
  const [mounted, setMounted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const { startNextStep } = useNextStep();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgress = () => {
    if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!videoRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = 'touches' in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const x = clientX - rect.left;
    videoRef.current.currentTime = (x / rect.width) * duration;
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      videoRef.current.muted = newVolume === 0;
      setIsMuted(newVolume === 0);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const newMuteState = !isMuted;
      videoRef.current.muted = newMuteState;
      setIsMuted(newMuteState);
      if (!newMuteState && volume === 0) {
        setVolume(0.5);
        videoRef.current.volume = 0.5;
      }
    }
  };

  const skipTime = (amount: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(
        Math.max(videoRef.current.currentTime + amount, 0),
        duration
      );
    }
  };

  const startVideoTour = useCallback((id: string) => {
    const video = TUTORIALS[id];
    if (video) {
      setActiveVideo(video);
      setIsMinimized(false);
      setIsLoading(true);
      setIsFinished(false);
      setShowWelcomeCard(false);
      setCurrentTime(0);
    }
  }, []);

  const handleInteractiveTour = () => {
    localStorage.setItem('protrack_welcome_played', 'true');
    setShowWelcomeCard(false);
    startNextStep('maintour'); 
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeVideo) return;
      if (e.key === 'ArrowRight') skipTime(10);
      if (e.key === 'ArrowLeft') skipTime(-10);
      if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeVideo, duration]);

  const handleDecline = () => {
    localStorage.setItem('protrack_welcome_played', 'true');
    setShowWelcomeCard(false);
    window.dispatchEvent(new Event('tutorial-skipped'));
  };

  const closeVideo = () => setActiveVideo(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    videoRef.current.paused ? videoRef.current.play() : videoRef.current.pause();
  };

  const setSpeed = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
    setShowSpeedMenu(false);
  };

  useEffect(() => {
    setMounted(true);
    const handleTriggerInvite = () => setTimeout(() => setShowWelcomeCard(true), 1000);
    const handleManualPlay = (e: any) => startVideoTour(e.detail.id);
    window.addEventListener('show-welcome-invitation', handleTriggerInvite);
    window.addEventListener('play-tutorial', handleManualPlay as EventListener);
    return () => {
      window.removeEventListener('show-welcome-invitation', handleTriggerInvite);
      window.removeEventListener('play-tutorial', handleManualPlay as EventListener);
    };
  }, [startVideoTour]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 pointer-events-none z-10000 flex items-center justify-center p-4">
      <AnimatePresence>
        {showWelcomeCard && !activeVideo && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm pointer-events-auto" />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 30 }} className="relative bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 shadow-2xl w-full max-w-105 pointer-events-auto text-center border border-gray-100">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-3xl md:rounded-4xl flex items-center justify-center mx-auto mb-6 md:mb-8 shadow-xl shadow-blue-200"><MessageCircleQuestionMark className="text-white" size={window.innerWidth < 768 ? 28 : 36} /></div>
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-2 md:mb-3 tracking-tight">Welcome!</h2>
              <p className="text-gray-500 mb-6 md:mb-10 leading-relaxed text-sm md:text-base">How would you like to get started?</p>
              
              <div className="space-y-3">
                {/* Option 1: Video */}
                <button 
                  onClick={() => startVideoTour('onboarding')} 
                  className="w-full bg-[#1e1e1e] text-white font-bold py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3 hover:bg-black transition-colors"
                >
                  <PlayCircle size={20} /> Watch Video Tour
                </button>

                {/* Option 2: Interactive Tour */}
                <button 
                  onClick={handleInteractiveTour} 
                  className="w-full bg-blue-50 text-blue-600 font-bold py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3 border border-blue-100 hover:bg-blue-100 transition-colors"
                >
                  <Footprints size={20} /> Step-by-Step Tour
                </button>

                {/* Option 3: Decline */}
                <button 
                  onClick={handleDecline} 
                  className="w-full bg-white text-gray-400 font-bold py-4 md:py-5 rounded-xl md:rounded-2xl border border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  No, I'll explore
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeVideo && (
          <motion.div 
            drag 
            dragMomentum={false} 
            initial={{ scale: 0.8, opacity: 0 }} 
            animate={{ 
              scale: 1, 
              opacity: 1, 
              width: isMinimized ? (window.innerWidth < 768 ? 200 : 300) : '100%',
              maxWidth: isMinimized ? 300 : 850
            }} 
            exit={{ scale: 0.8, opacity: 0 }} 
            className="absolute pointer-events-auto bg-zinc-950 rounded-3xl md:rounded-4xl shadow-2xl border border-white/10 overflow-hidden" 
            style={{ 
              left: isMinimized ? 'auto' : (window.innerWidth < 768 ? 'auto' : '12%'), 
              right: isMinimized ? '1rem' : 'auto', 
              bottom: isMinimized ? '1rem' : (window.innerWidth < 768 ? '2rem' : 'auto'), 
              top: isMinimized ? 'auto' : (window.innerWidth < 768 ? 'auto' : '12%'),
              touchAction: 'none' 
            }}
          >
            <div className="flex items-center justify-between p-3 md:p-4 bg-zinc-900/90 border-b border-white/5 cursor-grab active:cursor-grabbing">
              <div className="flex items-center gap-2 md:gap-3"><GripHorizontal className="text-zinc-600 hidden md:block" size={20} /><span className="text-[10px] md:text-[11px] font-black text-zinc-400 uppercase tracking-widest truncate max-w-37.5">{isMinimized ? 'Mini' : activeVideo.title}</span></div>
              <div className="flex items-center gap-1 md:gap-2">
                <button onClick={() => setIsMinimized(!isMinimized)} className="p-2 hover:bg-white/10 rounded-xl text-zinc-400">{isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}</button>
                <button onClick={closeVideo} className="p-2 hover:bg-red-500/20 text-zinc-400 transition-colors"><X size={18} /></button>
              </div>
            </div>

            <div className="relative aspect-video bg-black group/video flex items-center justify-center">
              {isLoading && <Loader2 className="animate-spin text-blue-500" size={32} />}
              <video 
                ref={videoRef} src={activeVideo.src} autoPlay playsInline 
                muted={isMuted} 
                onTimeUpdate={handleProgress}
                onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
                onPlay={() => setIsPaused(false)} onPause={() => setIsPaused(true)}
                onCanPlay={() => { setIsLoading(false); if(videoRef.current) videoRef.current.playbackRate = playbackRate; }}
                onEnded={() => setIsFinished(true)} className={`w-full h-full object-contain ${isLoading ? 'opacity-0' : 'opacity-100'}`}
              />

              {!isLoading && (
                <div className="absolute inset-0 opacity-0 group-hover/video:opacity-100 group-active/video:opacity-100 transition-opacity bg-black/40 flex flex-col items-center justify-center pointer-events-auto">
                  <div className="flex items-center gap-4 md:gap-8">
                    {!isMinimized && (
                      <button onClick={() => skipTime(-10)} className="p-2 text-white/70 hover:text-white rounded-full"><Rewind size={window.innerWidth < 768 ? 24 : 28} fill="currentColor" /></button>
                    )}
                    <button onClick={togglePlay} className={`${isMinimized ? 'p-2' : 'p-4 md:p-6'} bg-white/20 hover:bg-white/30 text-white rounded-full transition-all shadow-xl backdrop-blur-sm`}>
                      {isPaused ? <Play fill="white" size={isMinimized ? 16 : 32} /> : <Pause fill="white" size={isMinimized ? 16 : 32} />}
                    </button>
                    {!isMinimized && (
                      <button onClick={() => skipTime(10)} className="p-2 text-white/70 hover:text-white rounded-full"><FastForward size={window.innerWidth < 768 ? 24 : 28} fill="currentColor" /></button>
                    )}
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 bg-linear-to-t from-black/90 to-transparent">
                    <div className="flex items-center gap-2 md:gap-3 mb-2">
                      <span className="text-[9px] md:text-[10px] font-mono text-zinc-300">{formatTime(currentTime)}</span>
                      <div className="relative h-2 md:h-1.5 flex-1 bg-white/20 rounded-full cursor-pointer" onClick={handleSeek} onTouchStart={handleSeek}>
                        <motion.div className="absolute h-full bg-blue-500 rounded-full" style={{ width: `${(currentTime / duration) * 100}%` }} />
                      </div>
                      <span className="text-[9px] md:text-[10px] font-mono text-zinc-300">{formatTime(duration)}</span>
                    </div>
                    <div className="flex justify-between items-center relative">
                      {/* Interactive Volume Section */}
                      <div className="flex items-center gap-2 group/volume">
                        <button onClick={toggleMute} className="p-1.5 bg-zinc-900/80 text-white rounded-md border border-white/10 hover:bg-zinc-800 transition-colors">
                          {isMuted || volume === 0 ? <VolumeX size={14} className="text-red-400" /> : volume < 0.5 ? <Volume1 size={14} className="text-blue-400" /> : <Volume2 size={14} className="text-blue-400" />}
                        </button>
                        <input 
                          type="range" min="0" max="1" step="0.05" 
                          value={isMuted ? 0 : volume} 
                          onChange={handleVolumeChange}
                          className="w-0 group-hover/volume:w-16 md:group-hover/volume:w-20 transition-all duration-300 accent-blue-500 h-1 cursor-pointer opacity-0 group-hover/volume:opacity-100"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <AnimatePresence>
                          {showSpeedMenu && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute bottom-10 right-0 bg-zinc-900 border border-white/10 rounded-xl overflow-hidden flex flex-col min-w-15">
                              {[2, 1.5, 1].map((rate) => (
                                <button key={rate} onClick={() => setSpeed(rate)} className={`px-3 py-2 text-[10px] font-bold ${playbackRate === rate ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:bg-white/5'}`}>{rate}x</button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <button onClick={() => setShowSpeedMenu(!showSpeedMenu)} className="flex items-center gap-1.5 px-2 py-1 bg-zinc-900/80 text-white rounded-md border border-white/10">
                          <Gauge size={12} className="text-blue-400" />
                          <span className="text-[9px] font-bold">{playbackRate}x</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {!isMinimized && <div className="p-3 md:p-5 bg-zinc-900/50 border-t border-white/5 hidden md:block"><p className="text-[11px] md:text-[12px] text-zinc-400 italic truncate">{activeVideo.description}</p></div>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
}
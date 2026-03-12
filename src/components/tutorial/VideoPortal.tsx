/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/immutability */
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Loader2,
    PlayCircle,
    GripHorizontal,
    Monitor,
    Laptop,
    Maximize2,
    Minimize2,
    MessageCircleQuestion, // Corrected name
    Footprints,
} from 'lucide-react';
import { TUTORIALS, TutorialVideo } from './video-data';

export default function VideoPortal() {
    const [activeVideo, setActiveVideo] = useState<TutorialVideo | null>(null);
    const [showWelcomeCard, setShowWelcomeCard] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [mounted, setMounted] = useState(false);

    // ASPECT RATIO 16:9
    const ASPECT_RATIO = 16 / 9;

    // Helper to get dynamic sizes
    const getDefaultSize = useCallback(() => {
        const width = typeof window !== 'undefined' ? window.innerWidth * 0.5 : 800;
        return { width, height: width / ASPECT_RATIO };
    }, [ASPECT_RATIO]);

    const getMiniSize = useCallback(() => {
        const width = typeof window !== 'undefined' ? window.innerWidth * 0.25 : 400;
        return { width, height: width / ASPECT_RATIO };
    }, [ASPECT_RATIO]);

    const [playerSize, setPlayerSize] = useState({ width: 800, height: 450 });
    const [isResizing, setIsResizing] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const playerRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const constraintsRef = useRef<HTMLDivElement>(null);

    const resizeStartPos = useRef({ x: 0, y: 0 });
    const resizeStartSize = useRef({ width: 800, height: 450 });

    // Set initial sizes on mount
    useEffect(() => {
        setMounted(true);
        const initial = getDefaultSize();
        setPlayerSize(initial);
    }, [getDefaultSize]);

    const startVideoTour = useCallback((id: string) => {
        const video = TUTORIALS[id];
        if (video) {
            setActiveVideo(video);
            setIsFullscreen(false);
            setIsLoading(true);
            setShowWelcomeCard(false);
            const width = typeof window !== 'undefined' ? window.innerWidth * 0.5 : 800;
            setPlayerSize({ width, height: width / (16 / 9) });
        }
    }, []);

    const togglePlay = () => {
        if (videoRef.current) {
            if (videoRef.current.paused) videoRef.current.play();
            else videoRef.current.pause();
        }
    };

    const skipTime = (amount: number) => {
        if (videoRef.current) videoRef.current.currentTime += amount;
    };

    const handleInteractiveTour = () => {
        localStorage.setItem('protrack_welcome_played', 'true');
        setShowWelcomeCard(false);
        // Trigger your tour logic here
    };

    const handleDecline = () => {
        localStorage.setItem('protrack_welcome_played', 'true');
        setShowWelcomeCard(false);
    };

    // ==============================================
    // RESIZE LOGIC
    // ==============================================
    const handleResizeMove = useCallback((e: MouseEvent) => {
        const deltaX = e.clientX - resizeStartPos.current.x;
        const minW = window.innerWidth * 0.15;
        const maxW = window.innerWidth * 0.9;

        let newWidth = resizeStartSize.current.width + deltaX;
        newWidth = Math.min(maxW, Math.max(minW, newWidth));

        setPlayerSize({
            width: newWidth,
            height: newWidth / ASPECT_RATIO,
        });
    }, [ASPECT_RATIO]);

    const handleResizeEnd = useCallback(() => {
        setIsResizing(false);
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
        document.body.style.cursor = 'default';
    }, [handleResizeMove]);

    const startResize = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!playerRef.current || isFullscreen) return;

        resizeStartPos.current = { x: e.clientX, y: e.clientY };
        resizeStartSize.current = {
            width: playerSize.width,
            height: playerSize.height,
        };

        setIsResizing(true);
        document.addEventListener('mousemove', handleResizeMove);
        document.addEventListener('mouseup', handleResizeEnd);
        document.body.style.cursor = 'nwse-resize';
    };

    // ==============================================
    // EVENT LISTENERS (FIXED BRACES HERE)
    // ==============================================
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!activeVideo) return;
            if (e.key === 'ArrowRight') skipTime(10);
            if (e.key === 'ArrowLeft') skipTime(-10);
            if (e.key === ' ') {
                e.preventDefault();
                togglePlay();
            }
        };

        const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
        
        document.addEventListener('fullscreenchange', handleFsChange);
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('fullscreenchange', handleFsChange);
        }; // <--- Fixed the missing brace here
    }, [activeVideo]);

    useEffect(() => {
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
        <div className='fixed inset-0 pointer-events-none z-[10000] flex items-center justify-center p-4'>
            <div ref={constraintsRef} className='absolute inset-0 pointer-events-none' />

            <AnimatePresence>
                {showWelcomeCard && !activeVideo && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className='absolute inset-0 bg-zinc-950/40 backdrop-blur-sm pointer-events-auto'
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 30 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 30 }}
                            className='relative bg-white rounded-[2rem] p-6 md:p-10 shadow-2xl w-full max-w-md pointer-events-auto text-center border border-gray-100'
                        >
                            <div className='w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-200'>
                                <MessageCircleQuestion className='text-white' size={36} />
                            </div>
                            <h2 className='text-2xl md:text-3xl font-black text-gray-900 mb-2 tracking-tight'>
                                Welcome!
                            </h2>
                            <p className='text-gray-500 mb-8 leading-relaxed'>
                                How would you like to get started?
                            </p>

                            <div className='space-y-3'>
                                <button
                                    onClick={() => startVideoTour('onboarding')}
                                    className='w-full bg-[#1e1e1e] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-black transition-colors'
                                >
                                    <PlayCircle size={20} /> Watch Video Tour
                                </button>
                                <button
                                    onClick={handleInteractiveTour}
                                    className='w-full bg-blue-50 text-blue-600 font-bold py-4 rounded-xl flex items-center justify-center gap-3 border border-blue-100 hover:bg-blue-100 transition-colors'
                                >
                                    <Footprints size={20} /> Step-by-Step Tour
                                </button>
                                <button
                                    onClick={handleDecline}
                                    className='w-full bg-white text-gray-400 font-bold py-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors'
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
                        ref={playerRef}
                        drag={!isFullscreen && !isResizing}
                        dragMomentum={false}
                        dragConstraints={constraintsRef}
                        animate={{
                            width: isFullscreen ? '100vw' : playerSize.width,
                            height: isFullscreen ? '100vh' : 'auto',
                            borderRadius: isFullscreen ? 0 : '1.5rem',
                        }}
                        className={`pointer-events-auto bg-zinc-950 shadow-2xl border-2 overflow-hidden ${isFullscreen ? 'fixed inset-0 z-[9999]' : 'absolute'} ${isResizing ? 'border-blue-500' : 'border-white/10'}`}
                        style={{
                            left: isFullscreen ? 0 : '10%',
                            top: isFullscreen ? 0 : '10%',
                        }}
                    >
                        {/* Header */}
                        <div className='flex items-center justify-between p-3 bg-zinc-900/90 border-b border-white/5 cursor-grab active:cursor-grabbing'>
                            <div className='flex items-center gap-3'>
                                <GripHorizontal className='text-zinc-600' size={18} />
                                <span className='text-[10px] font-bold text-zinc-400 uppercase tracking-widest'>
                                    {activeVideo.title}
                                </span>
                            </div>

                            <div className='flex items-center gap-1'>
                                {!isFullscreen && (
                                    <div className='flex bg-black/40 rounded-lg p-1 mr-2 border border-white/5'>
                                        <button
                                            onClick={() => setPlayerSize(getMiniSize())}
                                            className='p-1.5 text-zinc-500 hover:text-zinc-300'
                                        >
                                            <Laptop size={14} />
                                        </button>
                                        <button
                                            onClick={() => setPlayerSize(getDefaultSize())}
                                            className='p-1.5 text-zinc-500 hover:text-zinc-300'
                                        >
                                            <Monitor size={14} />
                                        </button>
                                    </div>
                                )}
                                <button
                                    onClick={() => {
                                        if (!isFullscreen) containerRef.current?.requestFullscreen();
                                        else document.exitFullscreen();
                                    }}
                                    className='p-2 hover:bg-white/10 rounded-xl text-zinc-400'
                                >
                                    {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                                </button>
                                <button
                                    onClick={() => setActiveVideo(null)}
                                    className='p-2 hover:bg-red-500/20 text-zinc-400 transition-colors ml-1'
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        <div
                            ref={containerRef}
                            className='relative bg-black group/video'
                            style={{ aspectRatio: ASPECT_RATIO }}
                        >
                            {isLoading && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Loader2 className='animate-spin text-blue-500' size={32} />
                                </div>
                            )}
                            <video
                                ref={videoRef}
                                src={activeVideo.src}
                                autoPlay
                                playsInline
                                muted={isMuted}
                                onCanPlay={() => setIsLoading(false)}
                                className='w-full h-full object-contain'
                            />

                            {!isFullscreen && (
                                <div
                                    onMouseDown={startResize}
                                    className='absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize z-50 flex items-end justify-end p-1 group'
                                >
                                    <div className='w-2 h-2 border-r-2 border-b-2 border-white/30 group-hover:border-blue-500 transition-colors' />
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>,
        document.body,
    );
}
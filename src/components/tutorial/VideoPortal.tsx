/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/immutability */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X,Loader2,Play,Pause,Maximize2,Minimize2,GripHorizontal,PlayCircle,MessageCircleQuestionMark,Gauge, FastForward, Rewind,Volume2, VolumeX,
    Volume1,
    Footprints,
    Maximize,
    Layout,
} from 'lucide-react';
import { TUTORIALS, TutorialVideo } from './video-data';
import { useNextStep } from 'nextstepjs';
// Assuming you have a hook or context to get the current user
import { useUser } from '@/context/UserContext'; 

export default function VideoPortal() {
    const { realUser } = useUser(); // Get user with dateRegistered property
    const [activeVideo, setActiveVideo] = useState<TutorialVideo | null>(null);
    const [showWelcomeCard, setShowWelcomeCard] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isPaused, setIsPaused] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [volume, setVolume] = useState(1);
    const [mounted, setMounted] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [showSpeedMenu, setShowSpeedMenu] = useState(false);

    const [playerSize, setPlayerSize] = useState({ width: 0, height: 0 });
    const [isResizing, setIsResizing] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const videoRef = useRef<HTMLVideoElement>(null);
    const playerRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const constraintsRef = useRef<HTMLDivElement>(null);
    const { startNextStep } = useNextStep();

    const aspectRatio = 16 / 9;

    useEffect(() => {
        const userId = realUser?.userId;
        const dateRegistered = realUser?.dateRegistered;

        if (!userId || !dateRegistered) return;

        const checkRegistrationWindow = () => {
            const registrationDate = new Date(dateRegistered as string).getTime();
            const now = new Date().getTime();
            
            const diffInMinutes = (now - registrationDate) / (1000 * 60);

            const alreadyShown = localStorage.getItem(`tutorial_shown_${userId}`);
            if (diffInMinutes >= 10 && diffInMinutes <= 20 && !alreadyShown) {
                setShowWelcomeCard(true);
                localStorage.setItem(`tutorial_shown_${userId}`, 'true');
            }
        };

        checkRegistrationWindow();

        const interval = setInterval(checkRegistrationWindow, 60000);
        return () => clearInterval(interval);
    }, [realUser?.userId, realUser?.dateRegistered]); 

    const handlePresetSize = useCallback((type: 'full' | 'half' | 'quarter') => {
        const screenW = window.innerWidth;
        let targetWidth = 0;

        if (type === 'full') {
            targetWidth = screenW * 0.95;
        } else if (type === 'half') {
            targetWidth = screenW * 0.5;
        } else if (type === 'quarter') {
            targetWidth = screenW * 0.25;
        }

        targetWidth = Math.max(300, Math.min(targetWidth, 1400));
        setPlayerSize({ width: targetWidth, height: targetWidth / aspectRatio });
    }, []);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleProgress = () => {
        if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
    };

    const handleSeek = (
        e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>,
    ) => {
        if (!videoRef.current || !duration) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const clientX =
            'touches' in e
                ? (e as React.TouchEvent).touches[0].clientX
                : (e as React.MouseEvent).clientX;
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
                duration,
            );
        }
    };

    const startVideoTour = useCallback(
        (id: string) => {
            const video = TUTORIALS[id];
            if (video) {
                setActiveVideo(video);
                setIsLoading(true);
                setIsFinished(false);
                setShowWelcomeCard(false);
                setCurrentTime(0);
                handlePresetSize('half');
            }
        },
        [handlePresetSize],
    );

    const startResize = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsResizing(true);
        document.addEventListener('mousemove', handleResizeMove);
        document.addEventListener('mouseup', handleResizeEnd);
        document.body.style.cursor = 'nwse-resize';
    };

    const handleResizeMove = (e: MouseEvent) => {
        const newWidth = Math.max(
            300,
            Math.min(
                window.innerWidth * 0.95,
                e.clientX - (playerRef.current?.getBoundingClientRect().left || 0),
            ),
        );
        setPlayerSize({ width: newWidth, height: newWidth / aspectRatio });
    };

    const handleResizeEnd = () => {
        setIsResizing(false);
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
        document.body.style.cursor = 'default';
    };

    const toggleNativeFullscreen = useCallback(async () => {
        if (!containerRef.current) return;
        try {
            if (!isFullscreen) {
                if (containerRef.current.requestFullscreen)
                    await containerRef.current.requestFullscreen();
            } else {
                if (document.exitFullscreen) await document.exitFullscreen();
            }
        } catch (err) {
            console.error(err);
        }
    }, [isFullscreen]);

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
        };
    }, [activeVideo, duration]);

    const handleDecline = () => {
        localStorage.setItem('protrack_welcome_played', 'true');
        setShowWelcomeCard(false);
        window.dispatchEvent(new Event('tutorial-skipped'));
    };

    const togglePlay = () => {
        if (!videoRef.current) return;
        videoRef.current.paused
            ? videoRef.current.play()
            : videoRef.current.pause();
    };

    const setSpeed = (rate: number) => {
        setPlaybackRate(rate);
        if (videoRef.current) videoRef.current.playbackRate = rate;
        setShowSpeedMenu(false);
    };

    useEffect(() => {
        setMounted(true);
        // We removed the automatic trigger here as it's now handled by the registration check
        const handleManualPlay = (e: any) => startVideoTour(e.detail.id);
        window.addEventListener('play-tutorial', handleManualPlay as EventListener);
        return () => {
            window.removeEventListener(
                'play-tutorial',
                handleManualPlay as EventListener,
            );
        };
    }, [startVideoTour]);

    if (!mounted) return null;

    return createPortal(
        <div className='fixed inset-0 pointer-events-none z-10000 flex items-center justify-center p-4'>
            <div
                ref={constraintsRef}
                className='absolute inset-0 pointer-events-none'
            />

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
                            className='relative bg-white rounded-4xl md:rounded-[2.5rem] p-6 md:p-10 shadow-2xl w-full max-w-105 pointer-events-auto text-center border border-gray-100'
                        >
                            <div className='w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-3xl md:rounded-4xl flex items-center justify-center mx-auto mb-6 md:mb-8 shadow-xl shadow-blue-200'>
                                <MessageCircleQuestionMark
                                    className='text-white'
                                    size={36}
                                />
                            </div>
                            <h2 className='text-2xl md:text-3xl font-black text-gray-900 mb-2 md:mb-3 tracking-tight'>
                                Welcome!
                            </h2>
                            <p className='text-gray-500 mb-6 md:mb-10 leading-relaxed text-sm md:text-base'>
                                How would you like to get started?
                            </p>

                            <div className='space-y-3'>
                                <button
                                    onClick={() => startVideoTour('onboarding')}
                                    className='w-full bg-[#1e1e1e] text-white font-bold py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3 hover:bg-black transition-colors'
                                >
                                    <PlayCircle size={20} /> Watch Video Tour
                                </button>
                                {/* <button
                                    onClick={handleInteractiveTour}
                                    className='w-full bg-blue-50 text-blue-600 font-bold py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3 border border-blue-100 hover:bg-blue-100 transition-colors'
                                >
                                    <Footprints size={20} /> Step-by-Step Tour
                                </button> */}
                                <button
                                    onClick={handleDecline}
                                    className='w-full bg-white text-gray-400 font-bold py-4 md:py-5 rounded-xl md:rounded-2xl border border-gray-100 hover:bg-gray-50 transition-colors'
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
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{
                            scale: 1,
                            opacity: 1,
                            width: isFullscreen ? '100vw' : playerSize.width,
                            height: isFullscreen ? '100vh' : 'auto',
                            borderRadius: isFullscreen ? 0 : '2rem',
                        }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        className={`absolute pointer-events-auto bg-zinc-950 shadow-2xl border overflow-hidden ${isResizing ? 'border-blue-500 shadow-blue-500/20' : 'border-white/10'}`}
                        style={{ touchAction: 'none', zIndex: isFullscreen ? 9999 : 10001 }}
                    >
                        <div className='flex items-center justify-between p-3 md:p-4 bg-zinc-900/90 border-b border-white/5 cursor-grab active:cursor-grabbing'>
                            <div className='flex items-center gap-2 md:gap-3'>
                                <GripHorizontal
                                    className='text-zinc-600 hidden md:block'
                                    size={18}
                                />
                                <span className='text-[10px] md:text-[11px] font-black text-zinc-400 uppercase tracking-widest truncate max-w-32'>
                                    {activeVideo.title}
                                </span>
                            </div>
                            <div className='flex items-center gap-1'>
                                <button
                                    onClick={() => handlePresetSize('full')}
                                    className='p-2 hover:bg-white/10 rounded-lg text-zinc-400'
                                    title='Full Width'
                                >
                                    <Maximize size={16} />
                                </button>
                                <button
                                    onClick={() => handlePresetSize('half')}
                                    className='p-2 hover:bg-white/10 rounded-lg text-zinc-400'
                                    title='Half Screen (Default)'
                                >
                                    <Layout size={16} />
                                </button>
                                <button
                                    onClick={() => handlePresetSize('quarter')}
                                    className='p-2 hover:bg-white/10 rounded-lg text-zinc-400'
                                    title='Quarter Screen'
                                >
                                    <Minimize2 size={16} />
                                </button>
                                <button
                                    onClick={toggleNativeFullscreen}
                                    className='p-2 hover:bg-white/10 rounded-lg text-zinc-400'
                                >
                                    <Maximize2 size={16} />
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
                            className='relative aspect-video bg-black group/video flex items-center justify-center'
                        >
                            {isLoading && (
                                <Loader2
                                    className='animate-spin text-blue-500 absolute'
                                    size={32}
                                />
                            )}
                            <video
                                ref={videoRef}
                                src={activeVideo.src}
                                autoPlay
                                playsInline
                                muted={isMuted}
                                onTimeUpdate={handleProgress}
                                onLoadedMetadata={() =>
                                    setDuration(videoRef.current?.duration || 0)
                                }
                                onPlay={() => setIsPaused(false)}
                                onPause={() => setIsPaused(true)}
                                onCanPlay={() => {
                                    setIsLoading(false);
                                    if (videoRef.current)
                                        videoRef.current.playbackRate = playbackRate;
                                }}
                                onEnded={() => setIsFinished(true)}
                                className={`w-full h-full object-contain ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                            />

                            {!isLoading && (
                                <div className='absolute inset-0 opacity-0 group-hover/video:opacity-100 transition-opacity bg-black/40 flex flex-col items-center justify-center pointer-events-auto'>
                                    <div className='flex items-center gap-4 md:gap-8'>
                                        <button
                                            onClick={() => skipTime(-10)}
                                            className='p-2 text-white/70 hover:text-white'
                                        >
                                            <Rewind
                                                size={24}
                                                fill='currentColor'
                                            />
                                        </button>
                                        <button
                                            onClick={togglePlay}
                                            className='p-4 md:p-6 bg-white/20 hover:bg-white/30 text-white rounded-full transition-all backdrop-blur-sm'
                                        >
                                            {isPaused ? (
                                                <Play
                                                    fill='white'
                                                    size={24}
                                                />
                                            ) : (
                                                <Pause
                                                    fill='white'
                                                    size={24}
                                                />
                                            )}
                                        </button>
                                        <button
                                            onClick={() => skipTime(10)}
                                            className='p-2 text-white/70 hover:text-white'
                                        >
                                            <FastForward
                                                size={24}
                                                fill='currentColor'
                                            />
                                        </button>
                                    </div>

                                    <div className='absolute bottom-0 left-0 right-0 p-3 md:p-4 bg-linear-to-t from-black/90 to-transparent'>
                                        <div className='flex items-center gap-2 mb-2'>
                                            <span className='text-[9px] font-mono text-zinc-300'>
                                                {formatTime(currentTime)}
                                            </span>
                                            <div
                                                className='relative h-1.5 flex-1 bg-white/20 rounded-full cursor-pointer'
                                                onClick={handleSeek}
                                            >
                                                <motion.div
                                                    className='absolute h-full bg-blue-500 rounded-full'
                                                    style={{
                                                        width: `${(currentTime / duration) * 100}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className='text-[9px] font-mono text-zinc-300'>
                                                {formatTime(duration)}
                                            </span>
                                        </div>
                                        <div className='flex justify-between items-center relative'>
                                            <div className='flex items-center gap-2 group/volume'>
                                                <button
                                                    onClick={toggleMute}
                                                    className='p-1.5 bg-zinc-900/80 text-white rounded-md border border-white/10 hover:bg-zinc-800'
                                                >
                                                    {isMuted || volume === 0 ? (
                                                        <VolumeX
                                                            size={14}
                                                            className='text-red-400'
                                                        />
                                                    ) : volume < 0.5 ? (
                                                        <Volume1
                                                            size={14}
                                                            className='text-blue-400'
                                                        />
                                                    ) : (
                                                        <Volume2
                                                            size={14}
                                                            className='text-blue-400'
                                                        />
                                                    )}
                                                </button>
                                                <input
                                                    type='range'
                                                    min='0'
                                                    max='1'
                                                    step='0.05'
                                                    value={isMuted ? 0 : volume}
                                                    onChange={handleVolumeChange}
                                                    className='w-0 group-hover/volume:w-20 transition-all duration-300 accent-blue-500 h-1 cursor-pointer opacity-0 group-hover/volume:opacity-100'
                                                />
                                            </div>

                                            <div className='flex items-center gap-2'>
                                                <AnimatePresence>
                                                    {showSpeedMenu && (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: 10 }}
                                                            className='absolute bottom-10 right-0 bg-zinc-900 border border-white/10 rounded-xl overflow-hidden flex flex-col min-w-15'
                                                        >
                                                            {[2, 1.5, 1, 0.5].map((rate) => (
                                                                <button
                                                                    key={rate}
                                                                    onClick={() => setSpeed(rate)}
                                                                    className={`px-3 py-2 text-[10px] font-bold ${playbackRate === rate ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:bg-white/5'}`}
                                                                >
                                                                    {rate}x
                                                                </button>
                                                            ))}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                                <button
                                                    onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                                                    className='flex items-center gap-1.5 px-2 py-1 bg-zinc-900/80 text-white rounded-md border border-white/10'
                                                >
                                                    <Gauge
                                                        size={12}
                                                        className='text-blue-400'
                                                    />
                                                    <span className='text-[9px] font-bold'>
                                                        {playbackRate}x
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!isFullscreen && (
                                <div
                                    className='absolute bottom-0 right-0 w-8 h-8 cursor-nwse-resize z-50 flex items-end justify-end p-1 hover:bg-blue-500/10 transition-colors'
                                    onMouseDown={startResize}
                                >
                                    <div className='w-2.5 h-2.5 border-r-2 border-b-2 border-white/30 rounded-br-xs' />
                                </div>
                            )}
                        </div>

                        <div className='w-full bg-[#0a0a0a] py-4 px-6 border-t border-white/5 text-center'>
                            <p className='text-zinc-400 text-xs md:text-sm font-medium leading-relaxed tracking-wide opacity-90'>
                                A complete walkthrough of your new productivity workspace. Learn
                                how to navigate through projects and track tasks.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>,
        document.body,
    );
}
// 'use client';

// import { useState, useEffect, useRef, useCallback } from 'react';
// import { createPortal } from 'react-dom';
// import { motion, AnimatePresence } from 'framer-motion';
// import {
// 	X,
// 	Loader2,
// 	Play,
// 	Pause,
// 	Maximize2,
// 	Minimize2,
// 	GripHorizontal,
// 	PlayCircle,
// 	MessageCircleQuestionMark,
// 	Gauge,
// 	FastForward,
// 	Rewind,
// 	Volume2,
// 	VolumeX,
// 	Volume1,
// 	Footprints,
// 	Maximize,
// 	Layout,
// } from 'lucide-react';
// import { TUTORIALS, TutorialVideo } from './video-data';
// import { useNextStep } from 'nextstepjs';

// export default function VideoPortal() {
// 	const [activeVideo, setActiveVideo] = useState<TutorialVideo | null>(null);
// 	const [showWelcomeCard, setShowWelcomeCard] = useState(false);
// 	const [isLoading, setIsLoading] = useState(true);
// 	const [isPaused, setIsPaused] = useState(false);
// 	const [isFullscreen, setIsFullscreen] = useState(false);
// 	const [isFinished, setIsFinished] = useState(false);
// 	const [isMuted, setIsMuted] = useState(false);
// 	const [volume, setVolume] = useState(1);
// 	const [mounted, setMounted] = useState(false);
// 	const [playbackRate, setPlaybackRate] = useState(1);
// 	const [showSpeedMenu, setShowSpeedMenu] = useState(false);

// 	// ==============================================
// 	// DYNAMIC SIZING STATE
// 	// ==============================================
// 	const [playerSize, setPlayerSize] = useState({ width: 0, height: 0 });
// 	const [isResizing, setIsResizing] = useState(false);

// 	const [currentTime, setCurrentTime] = useState(0);
// 	const [duration, setDuration] = useState(0);

// 	const videoRef = useRef<HTMLVideoElement>(null);
// 	const playerRef = useRef<HTMLDivElement>(null);
// 	const containerRef = useRef<HTMLDivElement>(null);
// 	const constraintsRef = useRef<HTMLDivElement>(null);
// 	const { startNextStep } = useNextStep();

// 	const aspectRatio = 16 / 9;

// 	const handlePresetSize = useCallback((type: 'full' | 'half' | 'quarter') => {
// 		const screenW = window.innerWidth;
// 		let targetWidth = 0;

// 		if (type === 'full') {
// 			targetWidth = screenW * 0.95;
// 		} else if (type === 'half') {
// 			targetWidth = screenW * 0.5;
// 		} else if (type === 'quarter') {
// 			targetWidth = screenW * 0.25;
// 		}

// 		targetWidth = Math.max(300, Math.min(targetWidth, 1400));
// 		setPlayerSize({ width: targetWidth, height: targetWidth / aspectRatio });
// 	}, []);

// 	const formatTime = (seconds: number) => {
// 		const mins = Math.floor(seconds / 60);
// 		const secs = Math.floor(seconds % 60);
// 		return `${mins}:${secs.toString().padStart(2, '0')}`;
// 	};

// 	const handleProgress = () => {
// 		if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
// 	};

// 	const handleSeek = (
// 		e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>,
// 	) => {
// 		if (!videoRef.current || !duration) return;
// 		const rect = e.currentTarget.getBoundingClientRect();
// 		const clientX =
// 			'touches' in e
// 				? (e as React.TouchEvent).touches[0].clientX
// 				: (e as React.MouseEvent).clientX;
// 		const x = clientX - rect.left;
// 		videoRef.current.currentTime = (x / rect.width) * duration;
// 	};

// 	const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
// 		const newVolume = parseFloat(e.target.value);
// 		setVolume(newVolume);
// 		if (videoRef.current) {
// 			videoRef.current.volume = newVolume;
// 			videoRef.current.muted = newVolume === 0;
// 			setIsMuted(newVolume === 0);
// 		}
// 	};

// 	const toggleMute = () => {
// 		if (videoRef.current) {
// 			const newMuteState = !isMuted;
// 			videoRef.current.muted = newMuteState;
// 			setIsMuted(newMuteState);
// 			if (!newMuteState && volume === 0) {
// 				setVolume(0.5);
// 				videoRef.current.volume = 0.5;
// 			}
// 		}
// 	};

// 	const skipTime = (amount: number) => {
// 		if (videoRef.current) {
// 			videoRef.current.currentTime = Math.min(
// 				Math.max(videoRef.current.currentTime + amount, 0),
// 				duration,
// 			);
// 		}
// 	};

// 	const startVideoTour = useCallback(
// 		(id: string) => {
// 			const video = TUTORIALS[id];
// 			if (video) {
// 				setActiveVideo(video);
// 				setIsLoading(true);
// 				setIsFinished(false);
// 				setShowWelcomeCard(false);
// 				setCurrentTime(0);
// 				handlePresetSize('half');
// 			}
// 		},
// 		[handlePresetSize],
// 	);

// 	const startResize = (e: React.MouseEvent) => {
// 		e.preventDefault();
// 		e.stopPropagation();
// 		setIsResizing(true);
// 		document.addEventListener('mousemove', handleResizeMove);
// 		document.addEventListener('mouseup', handleResizeEnd);
// 		document.body.style.cursor = 'nwse-resize';
// 	};

// 	const handleResizeMove = (e: MouseEvent) => {
// 		const newWidth = Math.max(
// 			300,
// 			Math.min(
// 				window.innerWidth * 0.95,
// 				e.clientX - (playerRef.current?.getBoundingClientRect().left || 0),
// 			),
// 		);
// 		setPlayerSize({ width: newWidth, height: newWidth / aspectRatio });
// 	};

// 	const handleResizeEnd = () => {
// 		setIsResizing(false);
// 		document.removeEventListener('mousemove', handleResizeMove);
// 		document.removeEventListener('mouseup', handleResizeEnd);
// 		document.body.style.cursor = 'default';
// 	};

// 	const toggleNativeFullscreen = useCallback(async () => {
// 		if (!containerRef.current) return;
// 		try {
// 			if (!isFullscreen) {
// 				if (containerRef.current.requestFullscreen)
// 					await containerRef.current.requestFullscreen();
// 			} else {
// 				if (document.exitFullscreen) await document.exitFullscreen();
// 			}
// 		} catch (err) {
// 			console.error(err);
// 		}
// 	}, [isFullscreen]);

// 	const handleInteractiveTour = () => {
// 		localStorage.setItem('protrack_welcome_played', 'true');
// 		setShowWelcomeCard(false);
// 		startNextStep('maintour');
// 	};

// 	useEffect(() => {
// 		const handleKeyDown = (e: KeyboardEvent) => {
// 			if (!activeVideo) return;
// 			if (e.key === 'ArrowRight') skipTime(10);
// 			if (e.key === 'ArrowLeft') skipTime(-10);
// 			if (e.key === ' ') {
// 				e.preventDefault();
// 				togglePlay();
// 			}
// 		};
// 		const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
// 		document.addEventListener('fullscreenchange', handleFsChange);
// 		window.addEventListener('keydown', handleKeyDown);
// 		return () => {
// 			window.removeEventListener('keydown', handleKeyDown);
// 			document.removeEventListener('fullscreenchange', handleFsChange);
// 		};
// 	}, [activeVideo, duration]);

// 	const handleDecline = () => {
// 		localStorage.setItem('protrack_welcome_played', 'true');
// 		setShowWelcomeCard(false);
// 		window.dispatchEvent(new Event('tutorial-skipped'));
// 	};

// 	const togglePlay = () => {
// 		if (!videoRef.current) return;
// 		videoRef.current.paused
// 			? videoRef.current.play()
// 			: videoRef.current.pause();
// 	};

// 	const setSpeed = (rate: number) => {
// 		setPlaybackRate(rate);
// 		if (videoRef.current) videoRef.current.playbackRate = rate;
// 		setShowSpeedMenu(false);
// 	};

// 	useEffect(() => {
// 		setMounted(true);
// 		const handleTriggerInvite = () =>
// 			setTimeout(() => setShowWelcomeCard(true), 1000);
// 		const handleManualPlay = (e: any) => startVideoTour(e.detail.id);
// 		window.addEventListener('show-welcome-invitation', handleTriggerInvite);
// 		window.addEventListener('play-tutorial', handleManualPlay as EventListener);
// 		return () => {
// 			window.removeEventListener(
// 				'show-welcome-invitation',
// 				handleTriggerInvite,
// 			);
// 			window.removeEventListener(
// 				'play-tutorial',
// 				handleManualPlay as EventListener,
// 			);
// 		};
// 	}, [startVideoTour]);

// 	if (!mounted) return null;

// 	return createPortal(
// 		<div className='fixed inset-0 pointer-events-none z-10000 flex items-center justify-center p-4'>
// 			<div
// 				ref={constraintsRef}
// 				className='absolute inset-0 pointer-events-none'
// 			/>

// 			<AnimatePresence>
// 				{showWelcomeCard && !activeVideo && (
// 					<>
// 						<motion.div
// 							initial={{ opacity: 0 }}
// 							animate={{ opacity: 1 }}
// 							exit={{ opacity: 0 }}
// 							className='absolute inset-0 bg-zinc-950/40 backdrop-blur-sm pointer-events-auto'
// 						/>
// 						<motion.div
// 							initial={{ scale: 0.9, opacity: 0, y: 30 }}
// 							animate={{ scale: 1, opacity: 1, y: 0 }}
// 							exit={{ scale: 0.9, opacity: 0, y: 30 }}
// 							className='relative bg-white rounded-4xl md:rounded-[2.5rem] p-6 md:p-10 shadow-2xl w-full max-w-105 pointer-events-auto text-center border border-gray-100'
// 						>
// 							<div className='w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-3xl md:rounded-4xl flex items-center justify-center mx-auto mb-6 md:mb-8 shadow-xl shadow-blue-200'>
// 								<MessageCircleQuestionMark
// 									className='text-white'
// 									size={36}
// 								/>
// 							</div>
// 							<h2 className='text-2xl md:text-3xl font-black text-gray-900 mb-2 md:mb-3 tracking-tight'>
// 								Welcome!
// 							</h2>
// 							<p className='text-gray-500 mb-6 md:mb-10 leading-relaxed text-sm md:text-base'>
// 								How would you like to get started?
// 							</p>

// 							<div className='space-y-3'>
// 								<button
// 									onClick={() => startVideoTour('onboarding')}
// 									className='w-full bg-[#1e1e1e] text-white font-bold py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3 hover:bg-black transition-colors'
// 								>
// 									<PlayCircle size={20} /> Watch Video Tour
// 								</button>
// 								<button
// 									onClick={handleInteractiveTour}
// 									className='w-full bg-blue-50 text-blue-600 font-bold py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3 border border-blue-100 hover:bg-blue-100 transition-colors'
// 								>
// 									<Footprints size={20} /> Step-by-Step Tour
// 								</button>
// 								<button
// 									onClick={handleDecline}
// 									className='w-full bg-white text-gray-400 font-bold py-4 md:py-5 rounded-xl md:rounded-2xl border border-gray-100 hover:bg-gray-50 transition-colors'
// 								>
// 									No, I'll explore
// 								</button>
// 							</div>
// 						</motion.div>
// 					</>
// 				)}
// 			</AnimatePresence>

// 			<AnimatePresence>
// 				{activeVideo && (
// 					<motion.div
// 						ref={playerRef}
// 						drag={!isFullscreen && !isResizing}
// 						dragMomentum={false}
// 						dragConstraints={constraintsRef}
// 						initial={{ scale: 0.8, opacity: 0 }}
// 						animate={{
// 							scale: 1,
// 							opacity: 1,
// 							width: isFullscreen ? '100vw' : playerSize.width,
// 							height: isFullscreen ? '100vh' : 'auto',
// 							borderRadius: isFullscreen ? 0 : '2rem',
// 						}}
// 						exit={{ scale: 0.8, opacity: 0 }}
// 						className={`absolute pointer-events-auto bg-zinc-950 shadow-2xl border overflow-hidden ${isResizing ? 'border-blue-500 shadow-blue-500/20' : 'border-white/10'}`}
// 						style={{ touchAction: 'none', zIndex: isFullscreen ? 9999 : 10001 }}
// 					>
// 						<div className='flex items-center justify-between p-3 md:p-4 bg-zinc-900/90 border-b border-white/5 cursor-grab active:cursor-grabbing'>
// 							<div className='flex items-center gap-2 md:gap-3'>
// 								<GripHorizontal
// 									className='text-zinc-600 hidden md:block'
// 									size={18}
// 								/>
// 								<span className='text-[10px] md:text-[11px] font-black text-zinc-400 uppercase tracking-widest truncate max-w-32'>
// 									{activeVideo.title}
// 								</span>
// 							</div>
// 							<div className='flex items-center gap-1'>
// 								<button
// 									onClick={() => handlePresetSize('full')}
// 									className='p-2 hover:bg-white/10 rounded-lg text-zinc-400'
// 									title='Full Width'
// 								>
// 									<Maximize size={16} />
// 								</button>
// 								<button
// 									onClick={() => handlePresetSize('half')}
// 									className='p-2 hover:bg-white/10 rounded-lg text-zinc-400'
// 									title='Half Screen (Default)'
// 								>
// 									<Layout size={16} />
// 								</button>
// 								<button
// 									onClick={() => handlePresetSize('quarter')}
// 									className='p-2 hover:bg-white/10 rounded-lg text-zinc-400'
// 									title='Quarter Screen'
// 								>
// 									<Minimize2 size={16} />
// 								</button>
// 								<button
// 									onClick={toggleNativeFullscreen}
// 									className='p-2 hover:bg-white/10 rounded-lg text-zinc-400'
// 								>
// 									<Maximize2 size={16} />
// 								</button>
// 								<button
// 									onClick={() => setActiveVideo(null)}
// 									className='p-2 hover:bg-red-500/20 text-zinc-400 transition-colors ml-1'
// 								>
// 									<X size={18} />
// 								</button>
// 							</div>
// 						</div>

// 						<div
// 							ref={containerRef}
// 							className='relative aspect-video bg-black group/video flex items-center justify-center'
// 						>
// 							{isLoading && (
// 								<Loader2
// 									className='animate-spin text-blue-500 absolute'
// 									size={32}
// 								/>
// 							)}
// 							<video
// 								ref={videoRef}
// 								src={activeVideo.src}
// 								autoPlay
// 								playsInline
// 								muted={isMuted}
// 								onTimeUpdate={handleProgress}
// 								onLoadedMetadata={() =>
// 									setDuration(videoRef.current?.duration || 0)
// 								}
// 								onPlay={() => setIsPaused(false)}
// 								onPause={() => setIsPaused(true)}
// 								onCanPlay={() => {
// 									setIsLoading(false);
// 									if (videoRef.current)
// 										videoRef.current.playbackRate = playbackRate;
// 								}}
// 								onEnded={() => setIsFinished(true)}
// 								className={`w-full h-full object-contain ${isLoading ? 'opacity-0' : 'opacity-100'}`}
// 							/>

// 							{!isLoading && (
// 								<div className='absolute inset-0 opacity-0 group-hover/video:opacity-100 transition-opacity bg-black/40 flex flex-col items-center justify-center pointer-events-auto'>
// 									<div className='flex items-center gap-4 md:gap-8'>
// 										<button
// 											onClick={() => skipTime(-10)}
// 											className='p-2 text-white/70 hover:text-white'
// 										>
// 											<Rewind
// 												size={24}
// 												fill='currentColor'
// 											/>
// 										</button>
// 										<button
// 											onClick={togglePlay}
// 											className='p-4 md:p-6 bg-white/20 hover:bg-white/30 text-white rounded-full transition-all backdrop-blur-sm'
// 										>
// 											{isPaused ? (
// 												<Play
// 													fill='white'
// 													size={24}
// 												/>
// 											) : (
// 												<Pause
// 													fill='white'
// 													size={24}
// 												/>
// 											)}
// 										</button>
// 										<button
// 											onClick={() => skipTime(10)}
// 											className='p-2 text-white/70 hover:text-white'
// 										>
// 											<FastForward
// 												size={24}
// 												fill='currentColor'
// 											/>
// 										</button>
// 									</div>

// 									<div className='absolute bottom-0 left-0 right-0 p-3 md:p-4 bg-gradient-to-t from-black/90 to-transparent'>
// 										<div className='flex items-center gap-2 mb-2'>
// 											<span className='text-[9px] font-mono text-zinc-300'>
// 												{formatTime(currentTime)}
// 											</span>
// 											<div
// 												className='relative h-1.5 flex-1 bg-white/20 rounded-full cursor-pointer'
// 												onClick={handleSeek}
// 											>
// 												<motion.div
// 													className='absolute h-full bg-blue-500 rounded-full'
// 													style={{
// 														width: `${(currentTime / duration) * 100}%`,
// 													}}
// 												/>
// 											</div>
// 											<span className='text-[9px] font-mono text-zinc-300'>
// 												{formatTime(duration)}
// 											</span>
// 										</div>
// 										<div className='flex justify-between items-center relative'>
// 											<div className='flex items-center gap-2 group/volume'>
// 												<button
// 													onClick={toggleMute}
// 													className='p-1.5 bg-zinc-900/80 text-white rounded-md border border-white/10 hover:bg-zinc-800'
// 												>
// 													{isMuted || volume === 0 ? (
// 														<VolumeX
// 															size={14}
// 															className='text-red-400'
// 														/>
// 													) : volume < 0.5 ? (
// 														<Volume1
// 															size={14}
// 															className='text-blue-400'
// 														/>
// 													) : (
// 														<Volume2
// 															size={14}
// 															className='text-blue-400'
// 														/>
// 													)}
// 												</button>
// 												<input
// 													type='range'
// 													min='0'
// 													max='1'
// 													step='0.05'
// 													value={isMuted ? 0 : volume}
// 													onChange={handleVolumeChange}
// 													className='w-0 group-hover/volume:w-20 transition-all duration-300 accent-blue-500 h-1 cursor-pointer opacity-0 group-hover/volume:opacity-100'
// 												/>
// 											</div>

// 											<div className='flex items-center gap-2'>
// 												<AnimatePresence>
// 													{showSpeedMenu && (
// 														<motion.div
// 															initial={{ opacity: 0, y: 10 }}
// 															animate={{ opacity: 1, y: 0 }}
// 															exit={{ opacity: 0, y: 10 }}
// 															className='absolute bottom-10 right-0 bg-zinc-900 border border-white/10 rounded-xl overflow-hidden flex flex-col min-w-15'
// 														>
// 															{[2, 1.5, 1, 0.5].map((rate) => (
// 																<button
// 																	key={rate}
// 																	onClick={() => setSpeed(rate)}
// 																	className={`px-3 py-2 text-[10px] font-bold ${playbackRate === rate ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:bg-white/5'}`}
// 																>
// 																	{rate}x
// 																</button>
// 															))}
// 														</motion.div>
// 													)}
// 												</AnimatePresence>
// 												<button
// 													onClick={() => setShowSpeedMenu(!showSpeedMenu)}
// 													className='flex items-center gap-1.5 px-2 py-1 bg-zinc-900/80 text-white rounded-md border border-white/10'
// 												>
// 													<Gauge
// 														size={12}
// 														className='text-blue-400'
// 													/>
// 													<span className='text-[9px] font-bold'>
// 														{playbackRate}x
// 													</span>
// 												</button>
// 											</div>
// 										</div>
// 									</div>
// 								</div>
// 							)}

// 							{!isFullscreen && (
// 								<div
// 									className='absolute bottom-0 right-0 w-8 h-8 cursor-nwse-resize z-50 flex items-end justify-end p-1 hover:bg-blue-500/10 transition-colors'
// 									onMouseDown={startResize}
// 								>
// 									<div className='w-2.5 h-2.5 border-r-2 border-b-2 border-white/30 rounded-br-[2px]' />
// 								</div>
// 							)}
// 						</div>

// 						<div className='w-full bg-[#0a0a0a] py-4 px-6 border-t border-white/5 text-center'>
// 							<p className='text-zinc-400 text-xs md:text-sm font-medium leading-relaxed tracking-wide opacity-90'>
// 								A complete walkthrough of your new productivity workspace. Learn
// 								how to navigate through projects and track tasks.
// 							</p>
// 						</div>
// 					</motion.div>
// 				)}
// 			</AnimatePresence>
// 		</div>,
// 		document.body,
// 	);
// }
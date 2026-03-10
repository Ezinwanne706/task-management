/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable react-hooks/immutability */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
	X,
	Loader2,
	Play,
	Pause,
	Maximize2,
	Minimize2,
	GripHorizontal,
	PlayCircle,
	SquarePlay,
	Gauge,
	FastForward,
	Rewind,
	Volume2,
	VolumeX,
	Volume1,
	MoveDiagonal,
} from 'lucide-react';
import { TUTORIALS, TutorialVideo } from './video-data';

export default function VideoPortal() {
	const [activeVideo, setActiveVideo] = useState<TutorialVideo | null>(null);
	const [showWelcomeCard, setShowWelcomeCard] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [isPaused, setIsPaused] = useState(false);
	const [isMinimized, setIsMinimized] = useState(false);
	const [isFullscreen, setIsFullscreen] = useState(false);
	const [isFinished, setIsFinished] = useState(false);
	const [isMuted, setIsMuted] = useState(false);
	const [volume, setVolume] = useState(1);
	const [mounted, setMounted] = useState(false);
	const [playbackRate, setPlaybackRate] = useState(1);
	const [showSpeedMenu, setShowSpeedMenu] = useState(false);

	// ==============================================
	// RESIZE STATE
	// ==============================================
	const [playerSize, setPlayerSize] = useState({ width: 400, height: 225 });
	const [isResizing, setIsResizing] = useState(false);
	const [resizeHandle, setResizeHandle] = useState<string | null>(null);
	const [hoverHandle, setHoverHandle] = useState<string | null>(null);

	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);

	const videoRef = useRef<HTMLVideoElement>(null);
	const playerRef = useRef<HTMLDivElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const constraintsRef = useRef<HTMLDivElement>(null);

	const resizeStartPos = useRef({ x: 0, y: 0 });
	const resizeStartSize = useRef({ width: 400, height: 225 });
	const resizeStartPosition = useRef({ x: 0, y: 0 });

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

	const toggleFullscreen = useCallback(async () => {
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

	useEffect(() => {
		const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
		document.addEventListener('fullscreenchange', handleFsChange);
		return () =>
			document.removeEventListener('fullscreenchange', handleFsChange);
	}, []);

	// ==============================================
	// RESIZE HANDLERS
	// ==============================================
	const startResize = (e: React.MouseEvent, handle: string) => {
		e.preventDefault();
		e.stopPropagation();

		if (!playerRef.current || isFullscreen) return;

		const rect = playerRef.current.getBoundingClientRect();
		resizeStartPos.current = { x: e.clientX, y: e.clientY };
		resizeStartSize.current = { width: rect.width, height: rect.height };

		const computedStyle = window.getComputedStyle(playerRef.current);
		const left = parseFloat(computedStyle.left) || 0;
		const top = parseFloat(computedStyle.top) || 0;
		resizeStartPosition.current = { x: left, y: top };

		setIsResizing(true);
		setResizeHandle(handle);

		if (playerRef.current) playerRef.current.style.pointerEvents = 'none';

		document.addEventListener('mousemove', handleResizeMove);
		document.addEventListener('mouseup', handleResizeEnd);
		document.body.style.cursor = getResizeCursor(handle);
		document.body.classList.add('select-none');
	};

	const handleResizeMove = (e: MouseEvent) => {
		if (!isResizing || !playerRef.current || !resizeHandle) return;

		const deltaX = e.clientX - resizeStartPos.current.x;
		const deltaY = e.clientY - resizeStartPos.current.y;

		let newWidth = resizeStartSize.current.width;
		let newLeft = resizeStartPosition.current.x;
		let newTop = resizeStartPosition.current.y;

		const aspectRatio = 16 / 9;
		const minWidth = 240;
		const maxWidth = 800;

		switch (resizeHandle) {
			case 'right':
				newWidth = resizeStartSize.current.width + deltaX;
				break;
			case 'left':
				newWidth = resizeStartSize.current.width - deltaX;
				newLeft =
					resizeStartPosition.current.x +
					(resizeStartSize.current.width - newWidth);
				break;
			case 'bottom':
				newWidth = (resizeStartSize.current.height + deltaY) * aspectRatio;
				break;
			case 'top':
				newWidth = (resizeStartSize.current.height - deltaY) * aspectRatio;
				newTop =
					resizeStartPosition.current.y +
					(resizeStartSize.current.height - newWidth / aspectRatio);
				break;
			case 'bottom-right':
			case 'top-left':
				newWidth = resizeStartSize.current.width + deltaX;
				if (resizeHandle === 'top-left') {
					newWidth = resizeStartSize.current.width - deltaX;
					newLeft =
						resizeStartPosition.current.x +
						(resizeStartSize.current.width - newWidth);
					newTop =
						resizeStartPosition.current.y +
						(resizeStartSize.current.height - newWidth / aspectRatio);
				}
				break;
			default:
				break;
		}

		newWidth = Math.min(maxWidth, Math.max(minWidth, newWidth));

		setPlayerSize({
			width: Math.round(newWidth),
			height: Math.round(newWidth / aspectRatio),
		});

		if (playerRef.current) {
			if (resizeHandle.includes('left'))
				playerRef.current.style.left = `${newLeft}px`;
			if (resizeHandle.includes('top'))
				playerRef.current.style.top = `${newTop}px`;
		}
	};

	const handleResizeEnd = () => {
		setIsResizing(false);
		setResizeHandle(null);
		if (playerRef.current) playerRef.current.style.pointerEvents = 'auto';
		document.removeEventListener('mousemove', handleResizeMove);
		document.removeEventListener('mouseup', handleResizeEnd);
		document.body.style.cursor = 'default';
		document.body.classList.remove('select-none');
	};

	const getResizeCursor = (handle: string) => {
		if (handle === 'right' || handle === 'left') return 'ew-resize';
		if (handle === 'top' || handle === 'bottom') return 'ns-resize';
		return handle === 'top-right' || handle === 'bottom-left'
			? 'nesw-resize'
			: 'nwse-resize';
	};

	const startVideoTour = useCallback((id: string) => {
		const video = TUTORIALS[id];
		if (video) {
			setActiveVideo(video);
			setIsMinimized(false);
			setIsFullscreen(false);
			setIsLoading(true);
			setIsFinished(false);
			setShowWelcomeCard(false);
			setCurrentTime(0);
			setPlayerSize({ width: 400, height: 225 });
		}
	}, []);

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
		const handleTriggerInvite = () =>
			setTimeout(() => setShowWelcomeCard(true), 1000);
		const handleManualPlay = (e: any) => startVideoTour(e.detail.id);
		window.addEventListener('show-welcome-invitation', handleTriggerInvite);
		window.addEventListener('play-tutorial', handleManualPlay as EventListener);
		return () => {
			window.removeEventListener(
				'show-welcome-invitation',
				handleTriggerInvite,
			);
			window.removeEventListener(
				'play-tutorial',
				handleManualPlay as EventListener,
			);
		};
	}, [startVideoTour]);

	if (!mounted) return null;

	return createPortal(
		<div className='fixed inset-0 pointer-events-none z-[10000] flex items-center justify-center p-4'>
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
							className='relative bg-white rounded-[2.5rem] p-10 shadow-2xl w-full max-w-[420px] pointer-events-auto text-center border border-gray-100'
						>
							<div className='w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-blue-200'>
								<SquarePlay
									className='text-white'
									size={36}
								/>
							</div>
							<h2 className='text-3xl font-black text-gray-900 mb-3 tracking-tight'>
								Welcome!
							</h2>
							<p className='text-gray-500 mb-10 leading-relaxed'>
								Ready for a quick video tour?
							</p>
							<div className='space-y-3'>
								<button
									onClick={() => startVideoTour('onboarding')}
									className='w-full bg-[#1e1e1e] text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3'
								>
									<PlayCircle size={20} /> Yes, start tour
								</button>
								<button
									onClick={() => setShowWelcomeCard(false)}
									className='w-full bg-white text-gray-400 font-bold py-5 rounded-2xl border border-gray-100'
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
							borderRadius: isFullscreen ? 0 : '1.5rem',
						}}
						exit={{ scale: 0.8, opacity: 0 }}
						className={`pointer-events-auto bg-zinc-950 shadow-2xl border-2 overflow-hidden ${isFullscreen ? 'fixed inset-0 z-[9999]' : 'absolute'} ${isResizing ? 'border-blue-500' : 'border-white/10'}`}
						style={{
							left: isFullscreen ? 0 : isMinimized ? 'auto' : '12%',
							bottom: isFullscreen ? 0 : isMinimized ? '1rem' : 'auto',
						}}
					>
						{/* Header */}
						<div className='flex items-center justify-between p-4 bg-zinc-900/90 border-b border-white/5 cursor-grab active:cursor-grabbing'>
							<div className='flex items-center gap-3'>
								<GripHorizontal
									className='text-zinc-600'
									size={20}
								/>
								<span className='text-[11px] font-black text-zinc-400 uppercase tracking-widest'>
									{activeVideo.title}
								</span>
							</div>
							<div className='flex items-center gap-2'>
								<button
									onClick={() => setIsMinimized(!isMinimized)}
									className='p-2 hover:bg-white/10 rounded-xl text-zinc-400'
								>
									{isMinimized ? (
										<Maximize2 size={16} />
									) : (
										<Minimize2 size={16} />
									)}
								</button>
								<button
									onClick={() => setActiveVideo(null)}
									className='p-2 hover:bg-red-500/20 text-zinc-400'
								>
									<X size={18} />
								</button>
							</div>
						</div>

						{/* Video Area */}
						<div
							ref={containerRef}
							className='relative aspect-video bg-black group/video'
						>
							{isLoading && (
								<Loader2
									className='absolute inset-0 m-auto animate-spin text-blue-500'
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
								onCanPlay={() => setIsLoading(false)}
								className='w-full h-full object-contain'
							/>
						</div>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Resize Handles - Simplified for stability */}
			{isMinimized && !isFullscreen && activeVideo && (
				<div
					className='fixed w-4 h-4 bg-blue-500/50 bottom-4 right-4 z-[10002] cursor-nwse-resize rounded-full pointer-events-auto'
					onMouseDown={(e) => startResize(e, 'bottom-right')}
				/>
			)}
		</div>,
		document.body,
	);
}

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
	RotateCcw,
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
	MoveHorizontal,
	MoveVertical,
} from 'lucide-react';
import { TUTORIALS, TutorialVideo } from './video-data';
import { useNextStep } from 'nextstepjs'; 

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
	// RESIZE STATE (from File 1)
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

	// ==============================================
	// FULLSCREEN LOGIC (from File 1)
	// ==============================================
	const toggleFullscreen = useCallback(async () => {
		if (!containerRef.current) return;
		try {
			if (!isFullscreen) {
				if (containerRef.current.requestFullscreen) {
					await containerRef.current.requestFullscreen();
				}
			} else {
				if (document.exitFullscreen) {
					await document.exitFullscreen();
				}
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
	// RESIZE HANDLERS (from File 1)
	// ==============================================
	const startResize = (e: React.MouseEvent, handle: string) => {
		e.preventDefault();
		e.stopPropagation();

		if (!isMinimized || !playerRef.current || isFullscreen) return;

		const rect = playerRef.current.getBoundingClientRect();
		resizeStartPos.current = { x: e.clientX, y: e.clientY };
		resizeStartSize.current = { width: rect.width, height: rect.height };

		// Get current position for left/top resizing
		const computedStyle = window.getComputedStyle(playerRef.current);
		const left = parseFloat(computedStyle.left) || 0;
		const top = parseFloat(computedStyle.top) || 0;
		resizeStartPosition.current = { x: left, y: top };

		setIsResizing(true);
		setResizeHandle(handle);

		// Disable pointer events on the player during resize
		if (playerRef.current) {
			playerRef.current.style.pointerEvents = 'none';
		}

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
		let newHeight = resizeStartSize.current.height;
		let newLeft = resizeStartPosition.current.x;
		let newTop = resizeStartPosition.current.y;

		const aspectRatio = 16 / 9;
		const minWidth = 240;
		const maxWidth = 800;

		// Calculate new dimensions based on resize handle
		switch (resizeHandle) {
			case 'right':
				newWidth = Math.max(minWidth, resizeStartSize.current.width + deltaX);
				newHeight = newWidth / aspectRatio;
				break;
			case 'left':
				newWidth = Math.max(minWidth, resizeStartSize.current.width - deltaX);
				newHeight = newWidth / aspectRatio;
				newLeft =
					resizeStartPosition.current.x +
					(resizeStartSize.current.width - newWidth);
				break;
			case 'bottom':
				newHeight = Math.max(
					minWidth / aspectRatio,
					resizeStartSize.current.height + deltaY,
				);
				newWidth = newHeight * aspectRatio;
				break;
			case 'top':
				newHeight = Math.max(
					minWidth / aspectRatio,
					resizeStartSize.current.height - deltaY,
				);
				newWidth = newHeight * aspectRatio;
				newTop =
					resizeStartPosition.current.y +
					(resizeStartSize.current.height - newHeight);
				break;
			case 'bottom-right':
				newWidth = Math.max(minWidth, resizeStartSize.current.width + deltaX);
				newHeight = newWidth / aspectRatio;
				break;
			case 'bottom-left':
				newWidth = Math.max(minWidth, resizeStartSize.current.width - deltaX);
				newHeight = newWidth / aspectRatio;
				newLeft =
					resizeStartPosition.current.x +
					(resizeStartSize.current.width - newWidth);
				break;
			case 'top-right':
				newWidth = Math.max(minWidth, resizeStartSize.current.width + deltaX);
				newHeight = newWidth / aspectRatio;
				newTop =
					resizeStartPosition.current.y +
					(resizeStartSize.current.height - newHeight);
				break;
			case 'top-left':
				newWidth = Math.max(minWidth, resizeStartSize.current.width - deltaX);
				newHeight = newWidth / aspectRatio;
				newLeft =
					resizeStartPosition.current.x +
					(resizeStartSize.current.width - newWidth);
				newTop =
					resizeStartPosition.current.y +
					(resizeStartSize.current.height - newHeight);
				break;
			default:
				break;
		}

		// Apply limits
		newWidth = Math.min(maxWidth, Math.max(minWidth, newWidth));
		newHeight = newWidth / aspectRatio;

		setPlayerSize({
			width: Math.round(newWidth),
			height: Math.round(newHeight),
		});

		// Update position if needed
		if (playerRef.current) {
			if (resizeHandle.includes('left')) {
				playerRef.current.style.left = `${newLeft}px`;
			}
			if (resizeHandle.includes('top')) {
				playerRef.current.style.top = `${newTop}px`;
			}
		}
	};

	const handleResizeEnd = () => {
		setIsResizing(false);
		setResizeHandle(null);
		setHoverHandle(null);

		if (playerRef.current) {
			playerRef.current.style.pointerEvents = 'auto';
		}

		document.removeEventListener('mousemove', handleResizeMove);
		document.removeEventListener('mouseup', handleResizeEnd);
		document.body.style.cursor = 'default';
		document.body.classList.remove('select-none');
	};

	const getResizeCursor = (handle: string) => {
		switch (handle) {
			case 'right':
			case 'left':
				return 'ew-resize';
			case 'top':
			case 'bottom':
				return 'ns-resize';
			case 'top-right':
			case 'bottom-left':
				return 'nesw-resize';
			case 'top-left':
			case 'bottom-right':
				return 'nwse-resize';
			default:
				return 'default';
		}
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

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (!activeVideo) return;
			if (e.key === 'ArrowRight') skipTime(10);
			if (e.key === 'ArrowLeft') skipTime(-10);
			if (e.key === ' ') {
				e.preventDefault();
				togglePlay();
			}
			if (e.key.toLowerCase() === 'f') {
				e.preventDefault();
				toggleFullscreen();
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [activeVideo, duration, toggleFullscreen]);

	const handleDecline = () => {
		localStorage.setItem('protrack_welcome_played', 'true');
		setShowWelcomeCard(false);
		window.dispatchEvent(new Event('tutorial-skipped'));
	};

	const closeVideo = () => {
		setActiveVideo(null);
		setIsFullscreen(false);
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
		<>
			{/* Constraints Reference */}
			<div
				ref={constraintsRef}
				className='fixed inset-0 pointer-events-none'
			/>

			<div className='fixed inset-0 pointer-events-none z-[10000] flex items-center justify-center p-4'>
				<AnimatePresence>
					{showWelcomeCard && !activeVideo && (
						<>
							<motion.div
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								exit={{ opacity: 0 }}
								className='absolute inset-0 bg-zinc-950/40 backdrop-blur-sm pointer-events-auto'
								onClick={handleDecline}
							/>
							<motion.div
								initial={{ scale: 0.9, opacity: 0, y: 30 }}
								animate={{ scale: 1, opacity: 1, y: 0 }}
								exit={{ scale: 0.9, opacity: 0, y: 30 }}
								className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 shadow-2xl w-full max-w-[420px] pointer-events-auto text-center border border-gray-100'
							>
								<div className='w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-3xl md:rounded-4xl flex items-center justify-center mx-auto mb-6 md:mb-8 shadow-xl shadow-blue-200'>
									<SquarePlay
										className='text-white'
										size={window.innerWidth < 768 ? 28 : 36}
									/>
								</div>
								<h2 className='text-2xl md:text-3xl font-black text-gray-900 mb-2 md:mb-3 tracking-tight'>
									Welcome!
								</h2>
								<p className='text-gray-500 mb-6 md:mb-10 leading-relaxed text-sm md:text-base'>
									Ready for a quick video tour?
								</p>
								<div className='space-y-3'>
									<button
										onClick={() => startVideoTour('onboarding')}
										className='w-full bg-[#1e1e1e] text-white font-bold py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3'
									>
										<PlayCircle size={20} /> Yes, start tour
									</button>
									<button
										onClick={handleDecline}
										className='w-full bg-white text-gray-400 font-bold py-4 md:py-5 rounded-xl md:rounded-2xl border border-gray-100'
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
							drag={!isFullscreen && !isResizing && !isMinimized}
							dragMomentum={false}
							dragConstraints={constraintsRef}
							dragElastic={0}
							whileDrag={{ scale: 1.02, opacity: 0.95 }}
							initial={{ scale: 0.8, opacity: 0 }}
							animate={{
								scale: 1,
								opacity: 1,
								width: isMinimized
									? playerSize.width
									: isFullscreen
										? '100vw'
										: '100%',
								height: isMinimized
									? playerSize.height
									: isFullscreen
										? '100vh'
										: 'auto',
								maxWidth: isMinimized
									? playerSize.width
									: isFullscreen
										? '100vw'
										: 850,
								borderRadius: isFullscreen ? 0 : '1.5rem',
							}}
							exit={{ scale: 0.8, opacity: 0 }}
							className={`pointer-events-auto bg-zinc-950 shadow-2xl border-2 overflow-hidden ${
								isFullscreen
									? 'fixed inset-0 z-[9999] !w-full !h-full !rounded-none'
									: 'absolute'
							} ${
								isResizing
									? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.5)]'
									: 'border-white/10'
							}`}
							style={{
								left: isFullscreen
									? 0
									: isMinimized
										? 'auto'
										: window.innerWidth < 768
											? 'auto'
											: '12%',
								right: isFullscreen ? 0 : isMinimized ? '1rem' : 'auto',
								bottom: isFullscreen
									? 0
									: isMinimized
										? '1rem'
										: window.innerWidth < 768
											? '2rem'
											: 'auto',
								top: isFullscreen
									? 0
									: isMinimized
										? 'auto'
										: window.innerWidth < 768
											? 'auto'
											: '12%',
								touchAction: 'none',
								transition: isResizing ? 'none' : 'all 0.2s',
							}}
						>
							{/* Header */}
							<div className='flex items-center justify-between p-3 md:p-4 bg-zinc-900/90 border-b border-white/5 cursor-grab active:cursor-grabbing'>
								<div className='flex items-center gap-2 md:gap-3'>
									<GripHorizontal
										className='text-zinc-600 hidden md:block'
										size={20}
									/>
									<span className='text-[10px] md:text-[11px] font-black text-zinc-400 uppercase tracking-widest truncate max-w-[150px]'>
										{isMinimized ? 'Mini Player' : activeVideo.title}
									</span>
								</div>
								<div className='flex items-center gap-1 md:gap-2'>
									<button
										onClick={() => setIsMinimized(!isMinimized)}
										className='p-2 hover:bg-white/10 rounded-xl text-zinc-400'
										title={isMinimized ? 'Expand' : 'Minimize'}
									>
										{isMinimized ? (
											<Maximize2 size={16} />
										) : (
											<Minimize2 size={16} />
										)}
									</button>
									<button
										onClick={toggleFullscreen}
										className='p-2 hover:bg-white/10 rounded-xl text-zinc-400'
										title={
											isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'
										}
									>
										{isFullscreen ? (
											<Minimize2 size={16} />
										) : (
											<Maximize2 size={16} />
										)}
									</button>
									<button
										onClick={closeVideo}
										className='p-2 hover:bg-red-500/20 text-zinc-400 transition-colors'
									>
										<X size={18} />
									</button>
								</div>
							</div>

							{/* Video Area */}
							<div
								ref={containerRef}
								className='relative bg-black'
								style={{
									height: isMinimized
										? `calc(${playerSize.height}px - 56px)`
										: 'auto',
									aspectRatio: isMinimized ? '16/9' : 'auto',
								}}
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
											{!isMinimized && (
												<button
													onClick={() => skipTime(-10)}
													className='p-2 text-white/70 hover:text-white rounded-full'
												>
													<Rewind
														size={24}
														fill='currentColor'
													/>
												</button>
											)}
											<button
												onClick={togglePlay}
												className={`${isMinimized ? 'p-2' : 'p-4 md:p-6'} bg-white/20 hover:bg-white/30 text-white rounded-full backdrop-blur-sm`}
											>
												{isPaused ? (
													<Play
														fill='white'
														size={isMinimized ? 16 : 32}
													/>
												) : (
													<Pause
														fill='white'
														size={isMinimized ? 16 : 32}
													/>
												)}
											</button>
											{!isMinimized && (
												<button
													onClick={() => skipTime(10)}
													className='p-2 text-white/70 hover:text-white rounded-full'
												>
													<FastForward
														size={24}
														fill='currentColor'
													/>
												</button>
											)}
										</div>

										<div className='absolute bottom-0 left-0 right-0 p-3 md:p-4 bg-gradient-to-t from-black/90 to-transparent'>
											<div className='flex items-center gap-2 md:gap-3 mb-2'>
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
											<div className='flex justify-between items-center'>
												<div className='flex items-center gap-2 group/volume'>
													<button
														onClick={toggleMute}
														className='p-1.5 bg-zinc-900/80 text-white rounded-md border border-white/10 hover:bg-zinc-800 transition-colors'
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
														className='w-0 group-hover/volume:w-16 md:group-hover/volume:w-20 transition-all duration-300 accent-blue-500 h-1 cursor-pointer opacity-0 group-hover/volume:opacity-100'
													/>
												</div>
												<div className='flex items-center gap-2'>
													<AnimatePresence>
														{showSpeedMenu && (
															<motion.div
																initial={{ opacity: 0, y: 10 }}
																animate={{ opacity: 1, y: 0 }}
																exit={{ opacity: 0, y: 10 }}
																className='absolute bottom-10 right-0 bg-zinc-900 border border-white/10 rounded-xl overflow-hidden flex flex-col min-w-[60px]'
															>
																{[2, 1.5, 1.25, 1].map((rate) => (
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
														className='flex items-center gap-1 px-2 py-1 bg-zinc-900/80 text-white rounded-md border border-white/10'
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
							</div>

							{/* Description */}
							{!isMinimized && !isFullscreen && (
								<div className='p-3 md:p-5 bg-zinc-900/50 border-t border-white/5'>
									<p className='text-[11px] md:text-[12px] text-zinc-400'>
										{activeVideo.description}
									</p>
								</div>
							)}
						</motion.div>
					)}
				</AnimatePresence>

				{/* ==============================================
            VISUAL RESIZE HANDLES (from File 1)
        ============================================== */}
				{isMinimized && !isFullscreen && activeVideo && playerRef.current && (
					<>
						{/* Top Edge Handle */}
						<div
							className={`fixed z-[10001] flex items-center justify-center transition-all duration-200 ${
								hoverHandle === 'top' || (isResizing && resizeHandle === 'top')
									? 'bg-blue-500/30 border-2 border-blue-500'
									: 'bg-transparent hover:bg-blue-500/20'
							}`}
							style={{
								left: playerRef.current.getBoundingClientRect().left - 4,
								right: playerRef.current.getBoundingClientRect().right + 4,
								top: playerRef.current.getBoundingClientRect().top - 4,
								height: '12px',
								pointerEvents: 'auto',
								cursor: 'ns-resize',
								borderRadius: '4px 4px 0 0',
							}}
							onMouseEnter={() => setHoverHandle('top')}
							onMouseLeave={() => setHoverHandle(null)}
							onMouseDown={(e) => startResize(e, 'top')}
						>
							{(hoverHandle === 'top' ||
								(isResizing && resizeHandle === 'top')) && (
								<div className='w-8 h-1 bg-blue-500 rounded-full'></div>
							)}
						</div>

						{/* Bottom Edge Handle */}
						<div
							className={`fixed z-[10001] flex items-center justify-center transition-all duration-200 ${
								hoverHandle === 'bottom' ||
								(isResizing && resizeHandle === 'bottom')
									? 'bg-blue-500/30 border-2 border-blue-500'
									: 'bg-transparent hover:bg-blue-500/20'
							}`}
							style={{
								left: playerRef.current.getBoundingClientRect().left - 4,
								right: playerRef.current.getBoundingClientRect().right + 4,
								bottom: playerRef.current.getBoundingClientRect().bottom - 4,
								height: '12px',
								pointerEvents: 'auto',
								cursor: 'ns-resize',
								borderRadius: '0 0 4px 4px',
							}}
							onMouseEnter={() => setHoverHandle('bottom')}
							onMouseLeave={() => setHoverHandle(null)}
							onMouseDown={(e) => startResize(e, 'bottom')}
						>
							{(hoverHandle === 'bottom' ||
								(isResizing && resizeHandle === 'bottom')) && (
								<div className='w-8 h-1 bg-blue-500 rounded-full'></div>
							)}
						</div>

						{/* Left Edge Handle */}
						<div
							className={`fixed z-[10001] flex items-center justify-center transition-all duration-200 ${
								hoverHandle === 'left' ||
								(isResizing && resizeHandle === 'left')
									? 'bg-blue-500/30 border-2 border-blue-500'
									: 'bg-transparent hover:bg-blue-500/20'
							}`}
							style={{
								top: playerRef.current.getBoundingClientRect().top - 4,
								bottom: playerRef.current.getBoundingClientRect().bottom + 4,
								left: playerRef.current.getBoundingClientRect().left - 4,
								width: '12px',
								pointerEvents: 'auto',
								cursor: 'ew-resize',
								borderRadius: '4px 0 0 4px',
							}}
							onMouseEnter={() => setHoverHandle('left')}
							onMouseLeave={() => setHoverHandle(null)}
							onMouseDown={(e) => startResize(e, 'left')}
						>
							{(hoverHandle === 'left' ||
								(isResizing && resizeHandle === 'left')) && (
								<div className='w-1 h-8 bg-blue-500 rounded-full rotate-0'></div>
							)}
						</div>

						{/* Right Edge Handle */}
						<div
							className={`fixed z-[10001] flex items-center justify-center transition-all duration-200 ${
								hoverHandle === 'right' ||
								(isResizing && resizeHandle === 'right')
									? 'bg-blue-500/30 border-2 border-blue-500'
									: 'bg-transparent hover:bg-blue-500/20'
							}`}
							style={{
								top: playerRef.current.getBoundingClientRect().top - 4,
								bottom: playerRef.current.getBoundingClientRect().bottom + 4,
								right: playerRef.current.getBoundingClientRect().right - 4,
								width: '12px',
								pointerEvents: 'auto',
								cursor: 'ew-resize',
								borderRadius: '0 4px 4px 0',
							}}
							onMouseEnter={() => setHoverHandle('right')}
							onMouseLeave={() => setHoverHandle(null)}
							onMouseDown={(e) => startResize(e, 'right')}
						>
							{(hoverHandle === 'right' ||
								(isResizing && resizeHandle === 'right')) && (
								<div className='w-1 h-8 bg-blue-500 rounded-full'></div>
							)}
						</div>

						{/* Top-Left Corner Handle */}
						<div
							className={`fixed z-[10001] flex items-center justify-center transition-all duration-200 ${
								hoverHandle === 'top-left' ||
								(isResizing && resizeHandle === 'top-left')
									? 'bg-blue-500/40 border-2 border-blue-500'
									: 'bg-transparent hover:bg-blue-500/30'
							}`}
							style={{
								top: playerRef.current.getBoundingClientRect().top - 8,
								left: playerRef.current.getBoundingClientRect().left - 8,
								width: '24px',
								height: '24px',
								pointerEvents: 'auto',
								cursor: 'nwse-resize',
								borderRadius: '8px 0 8px 0',
							}}
							onMouseEnter={() => setHoverHandle('top-left')}
							onMouseLeave={() => setHoverHandle(null)}
							onMouseDown={(e) => startResize(e, 'top-left')}
						>
							{(hoverHandle === 'top-left' ||
								(isResizing && resizeHandle === 'top-left')) && (
								<MoveDiagonal
									size={14}
									className='text-blue-500'
									style={{ rotate: '-45deg' }}
								/>
							)}
						</div>

						{/* Top-Right Corner Handle */}
						<div
							className={`fixed z-[10001] flex items-center justify-center transition-all duration-200 ${
								hoverHandle === 'top-right' ||
								(isResizing && resizeHandle === 'top-right')
									? 'bg-blue-500/40 border-2 border-blue-500'
									: 'bg-transparent hover:bg-blue-500/30'
							}`}
							style={{
								top: playerRef.current.getBoundingClientRect().top - 8,
								right: playerRef.current.getBoundingClientRect().right - 8,
								width: '24px',
								height: '24px',
								pointerEvents: 'auto',
								cursor: 'nesw-resize',
								borderRadius: '0 8px 0 8px',
							}}
							onMouseEnter={() => setHoverHandle('top-right')}
							onMouseLeave={() => setHoverHandle(null)}
							onMouseDown={(e) => startResize(e, 'top-right')}
						>
							{(hoverHandle === 'top-right' ||
								(isResizing && resizeHandle === 'top-right')) && (
								<MoveDiagonal
									size={14}
									className='text-blue-500'
									style={{ rotate: '45deg' }}
								/>
							)}
						</div>

						{/* Bottom-Left Corner Handle */}
						<div
							className={`fixed z-[10001] flex items-center justify-center transition-all duration-200 ${
								hoverHandle === 'bottom-left' ||
								(isResizing && resizeHandle === 'bottom-left')
									? 'bg-blue-500/40 border-2 border-blue-500'
									: 'bg-transparent hover:bg-blue-500/30'
							}`}
							style={{
								bottom: playerRef.current.getBoundingClientRect().bottom - 8,
								left: playerRef.current.getBoundingClientRect().left - 8,
								width: '24px',
								height: '24px',
								pointerEvents: 'auto',
								cursor: 'nesw-resize',
								borderRadius: '0 8px 0 8px',
							}}
							onMouseEnter={() => setHoverHandle('bottom-left')}
							onMouseLeave={() => setHoverHandle(null)}
							onMouseDown={(e) => startResize(e, 'bottom-left')}
						>
							{(hoverHandle === 'bottom-left' ||
								(isResizing && resizeHandle === 'bottom-left')) && (
								<MoveDiagonal
									size={14}
									className='text-blue-500'
									style={{ rotate: '45deg' }}
								/>
							)}
						</div>

						{/* Bottom-Right Corner Handle */}
						<div
							className={`fixed z-[10001] flex items-center justify-center transition-all duration-200 ${
								hoverHandle === 'bottom-right' ||
								(isResizing && resizeHandle === 'bottom-right')
									? 'bg-blue-500/40 border-2 border-blue-500'
									: 'bg-transparent hover:bg-blue-500/30'
							}`}
							style={{
								bottom: playerRef.current.getBoundingClientRect().bottom - 8,
								right: playerRef.current.getBoundingClientRect().right - 8,
								width: '24px',
								height: '24px',
								pointerEvents: 'auto',
								cursor: 'nwse-resize',
								borderRadius: '8px 0 8px 0',
							}}
							onMouseEnter={() => setHoverHandle('bottom-right')}
							onMouseLeave={() => setHoverHandle(null)}
							onMouseDown={(e) => startResize(e, 'bottom-right')}
						>
							{(hoverHandle === 'bottom-right' ||
								(isResizing && resizeHandle === 'bottom-right')) && (
								<MoveDiagonal
									size={14}
									className='text-blue-500'
									style={{ rotate: '-45deg' }}
								/>
							)}
						</div>
					</>
				)}
			</div>
		</>,
		document.body,
	);
}

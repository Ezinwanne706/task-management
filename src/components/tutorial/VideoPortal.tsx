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
	Play,
	Pause,
	Maximize2,
	Minimize2,
	GripHorizontal,
	PlayCircle,
	SquarePlay,
	Monitor,
	Laptop,
	Tv,
} from 'lucide-react';
import { TUTORIALS, TutorialVideo } from './video-data';
import { useNextStep } from 'nextstepjs';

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
	const getDefaultSize = () => {
		const width = typeof window !== 'undefined' ? window.innerWidth * 0.5 : 800;
		return { width, height: width / ASPECT_RATIO };
	};

	const getMiniSize = () => {
		const width =
			typeof window !== 'undefined' ? window.innerWidth * 0.25 : 400;
		return { width, height: width / ASPECT_RATIO };
	};

	const [playerSize, setPlayerSize] = useState({ width: 800, height: 450 });
	const [isResizing, setIsResizing] = useState(false);
	const [resizeHandle, setResizeHandle] = useState<string | null>(null);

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
	}, []);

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
	}, []);

	// ==============================================
	// RESIZE HANDLERS
	// ==============================================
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

	const handleResizeMove = (e: MouseEvent) => {
		const deltaX = e.clientX - resizeStartPos.current.x;
		const minW = window.innerWidth * 0.15;
		const maxW = window.innerWidth * 0.9;

		let newWidth = resizeStartSize.current.width + deltaX;
		newWidth = Math.min(maxW, Math.max(minW, newWidth));

		setPlayerSize({
			width: newWidth,
			height: newWidth / ASPECT_RATIO,
		});
	};

	const handleResizeEnd = () => {
		setIsResizing(false);
		document.removeEventListener('mousemove', handleResizeMove);
		document.removeEventListener('mouseup', handleResizeEnd);
		document.body.style.cursor = 'default';
	};

	const startVideoTour = useCallback((id: string) => {
		const video = TUTORIALS[id];
		if (video) {
			setActiveVideo(video);
			setIsFullscreen(false);
			setIsLoading(true);
			setShowWelcomeCard(false);
			setPlayerSize(getDefaultSize());
		}
	}, []);

	useEffect(() => {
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
							className='relative bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 shadow-2xl w-full max-w-105 pointer-events-auto text-center border border-gray-100'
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
								<button
									onClick={handleInteractiveTour}
									className='w-full bg-blue-50 text-blue-600 font-bold py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3 border border-blue-100 hover:bg-blue-100 transition-colors'
								>
									<Footprints size={20} /> Step-by-Step Tour
								</button>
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
						animate={{
							width: isFullscreen ? '100vw' : playerSize.width,
							height: isFullscreen ? '100vh' : 'auto',
							borderRadius: isFullscreen ? 0 : '1.5rem',
							x: isFullscreen ? 0 : undefined,
							y: isFullscreen ? 0 : undefined,
						}}
						className={`pointer-events-auto bg-zinc-950 shadow-2xl border-2 overflow-hidden ${isFullscreen ? 'fixed inset-0 z-[9999]' : 'absolute'} ${isResizing ? 'border-blue-500' : 'border-white/10'}`}
						style={{
							left: isFullscreen ? 0 : '10%',
							top: isFullscreen ? 0 : '10%',
						}}
					>
						{/* Header with Preset Size Controls */}
						<div className='flex items-center justify-between p-3 bg-zinc-900/90 border-b border-white/5 cursor-grab active:cursor-grabbing'>
							<div className='flex items-center gap-3'>
								<GripHorizontal
									className='text-zinc-600'
									size={18}
								/>
								<span className='text-[10px] font-bold text-zinc-400 uppercase tracking-widest'>
									{activeVideo.title}
								</span>
							</div>

							<div className='flex items-center gap-1'>
								{/* Preset Size Buttons */}
								{!isFullscreen && (
									<div className='flex bg-black/40 rounded-lg p-1 mr-2 border border-white/5'>
										<button
											onClick={() => setPlayerSize(getMiniSize())}
											className={`p-1.5 rounded-md transition-colors ${playerSize.width < window.innerWidth * 0.3 ? 'bg-blue-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
											title='Half of Default (1/4 Screen)'
										>
											<Laptop size={14} />
										</button>
										<button
											onClick={() => setPlayerSize(getDefaultSize())}
											className={`p-1.5 rounded-md transition-colors ${playerSize.width >= window.innerWidth * 0.3 && playerSize.width < window.innerWidth * 0.7 ? 'bg-blue-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
											title='Default (1/2 Screen)'
										>
											<Monitor size={14} />
										</button>
									</div>
								)}

								<button
									onClick={toggleFullscreen}
									className='p-2 hover:bg-white/10 rounded-xl text-zinc-400'
								>
									{isFullscreen ? (
										<Minimize2 size={16} />
									) : (
										<Maximize2 size={16} />
									)}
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
								onCanPlay={() => setIsLoading(false)}
								className='w-full h-full object-contain'
							/>

							{/* Manual Resize Handle - Bottom Right */}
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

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
	Layout,
	Maximize,
	Volume2,
	VolumeX,
	Volume1,
} from 'lucide-react';
import { TUTORIALS, TutorialVideo } from './video-data';

export default function VideoPortal() {
	const [activeVideo, setActiveVideo] = useState<TutorialVideo | null>(null);
	const [showWelcomeCard, setShowWelcomeCard] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [isPaused, setIsPaused] = useState(false);
	const [isFullscreen, setIsFullscreen] = useState(false);
	const [isMuted, setIsMuted] = useState(false);
	const [volume, setVolume] = useState(0.8);
	const [mounted, setMounted] = useState(false);

	const [playerSize, setPlayerSize] = useState({ width: 0, height: 0 });
	const [isResizing, setIsResizing] = useState(false);

	const videoRef = useRef<HTMLVideoElement>(null);
	const playerRef = useRef<HTMLDivElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const constraintsRef = useRef<HTMLDivElement>(null);

	const resizeStartPos = useRef({ x: 0, y: 0 });
	const resizeStartSize = useRef({ width: 0, height: 0 });
	const aspectRatio = 16 / 9;

	const handlePresetSize = useCallback((type: 'half' | 'quarter') => {
		const screenW = window.innerWidth;
		let targetWidth = type === 'half' ? screenW * 0.5 : screenW * 0.25;
		targetWidth = Math.max(300, Math.min(targetWidth, 1400));
		setPlayerSize({ width: targetWidth, height: targetWidth / aspectRatio });
	}, [aspectRatio]);

	const startVideoTour = useCallback((id: string) => {
		const video = TUTORIALS[id];
		if (video) {
			setActiveVideo(video);
			setIsFullscreen(false);
			setIsLoading(true);
			setShowWelcomeCard(false);
			handlePresetSize('half');
		}
	}, [handlePresetSize]);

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

	const startResize = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		if (isFullscreen) return;
		resizeStartPos.current = { x: e.clientX, y: e.clientY };
		resizeStartSize.current = { width: playerSize.width, height: playerSize.height };
		setIsResizing(true);
		document.addEventListener('mousemove', handleResizeMove);
		document.addEventListener('mouseup', handleResizeEnd);
		document.body.style.cursor = 'nwse-resize';
	};

	const handleResizeMove = (e: MouseEvent) => {
		if (!isResizing) return;
		const deltaX = e.clientX - resizeStartPos.current.x;
		const newWidth = Math.max(300, Math.min(window.innerWidth * 0.95, resizeStartSize.current.width + deltaX));
		setPlayerSize({ width: newWidth, height: newWidth / aspectRatio });
	};

	const handleResizeEnd = () => {
		setIsResizing(false);
		document.removeEventListener('mousemove', handleResizeMove);
		document.removeEventListener('mouseup', handleResizeEnd);
		document.body.style.cursor = 'default';
	};

	const toggleFullscreen = useCallback(async () => {
		if (!containerRef.current) return;
		try {
			if (!isFullscreen) {
				if (containerRef.current.requestFullscreen) await containerRef.current.requestFullscreen();
			} else {
				if (document.exitFullscreen) await document.exitFullscreen();
			}
		} catch (err) { console.error(err); }
	}, [isFullscreen]);

	useEffect(() => {
		setMounted(true);
		const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
		document.addEventListener('fullscreenchange', handleFsChange);
		const handleTriggerInvite = () => setTimeout(() => setShowWelcomeCard(true), 1000);
		const handleManualPlay = (e: any) => startVideoTour(e.detail.id);
		window.addEventListener('show-welcome-invitation', handleTriggerInvite);
		window.addEventListener('play-tutorial', handleManualPlay as EventListener);
		return () => {
			document.removeEventListener('fullscreenchange', handleFsChange);
			window.removeEventListener('show-welcome-invitation', handleTriggerInvite);
			window.removeEventListener('play-tutorial', handleManualPlay as EventListener);
		};
	}, [startVideoTour]);

	if (!mounted) return null;

	return createPortal(
		<div className="fixed inset-0 pointer-events-none z-[10000] flex items-center justify-center p-4">
			<div ref={constraintsRef} className="absolute inset-0 pointer-events-none" />

			<AnimatePresence>
				{showWelcomeCard && !activeVideo && (
					<>
						<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm pointer-events-auto" />
						<motion.div initial={{ scale: 0.9, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 30 }} className="relative bg-white rounded-[2.5rem] p-10 shadow-2xl w-full max-w-[420px] pointer-events-auto text-center border border-gray-100">
							<div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-blue-200"><SquarePlay className="text-white" size={36} /></div>
							<h2 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">Welcome!</h2>
							<p className="text-gray-500 mb-10 leading-relaxed">Ready for a quick video tour?</p>
							<div className="space-y-3">
								<button onClick={() => startVideoTour('onboarding')} className="w-full bg-[#1e1e1e] text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3"><PlayCircle size={20} /> Yes, start tour</button>
								<button onClick={() => setShowWelcomeCard(false)} className="w-full bg-white text-gray-400 font-bold py-5 rounded-2xl border border-gray-100">No, I'll explore</button>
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
							scale: 1, opacity: 1,
							width: isFullscreen ? '100vw' : playerSize.width,
							height: isFullscreen ? '100vh' : 'auto',
							borderRadius: isFullscreen ? 0 : '1.5rem',
						}}
						exit={{ scale: 0.8, opacity: 0 }}
						className={`pointer-events-auto bg-zinc-950 shadow-2xl border-2 overflow-hidden ${isFullscreen ? 'fixed inset-0 z-[9999]' : 'absolute'} ${isResizing ? 'border-blue-500 shadow-blue-500/20' : 'border-white/10'}`}
						style={{ left: isFullscreen ? 0 : undefined, top: isFullscreen ? 0 : undefined, touchAction: 'none' }}
					>
						{/* Header */}
						<div className="flex items-center justify-between p-3 bg-zinc-900/90 border-b border-white/5 cursor-grab active:cursor-grabbing">
							<div className="flex items-center gap-3">
								<GripHorizontal className="text-zinc-600" size={18} />
								<span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest truncate max-w-[120px]">{activeVideo.title}</span>
							</div>
							<div className="flex items-center gap-1">
								<button onClick={() => handlePresetSize('half')} className="p-2 hover:bg-white/10 rounded-lg text-zinc-400" title="Half Screen"><Layout size={16} /></button>
								<button onClick={() => handlePresetSize('quarter')} className="p-2 hover:bg-white/10 rounded-lg text-zinc-400" title="Quarter Screen"><Minimize2 size={16} /></button>
								<button onClick={toggleFullscreen} className="p-2 hover:bg-white/10 rounded-lg text-zinc-400">{isFullscreen ? <Maximize2 size={16} /> : <Maximize size={16} />}</button>
								<button onClick={() => setActiveVideo(null)} className="p-2 hover:bg-red-500/20 text-zinc-400 ml-1"><X size={18} /></button>
							</div>
						</div>

						{/* Video Area */}
						<div ref={containerRef} className="relative aspect-video bg-black group/video">
							{isLoading && <Loader2 className="absolute inset-0 m-auto animate-spin text-blue-500" size={32} />}
							<video 
								ref={videoRef} 
								src={activeVideo.src} 
								autoPlay 
								playsInline 
								muted={isMuted} 
								onCanPlay={() => {
									setIsLoading(false);
									if(videoRef.current) videoRef.current.volume = volume;
								}}
								className="w-full h-full object-contain" 
							/>
							
							{/* Overlay Volume Controls (Visible on hover) */}
							<div className="absolute bottom-4 left-4 flex items-center gap-3 opacity-0 group-hover/video:opacity-100 transition-opacity bg-black/40 backdrop-blur-md p-2 rounded-xl border border-white/10 pointer-events-auto">
								<button onClick={toggleMute} className="text-white hover:text-blue-400 transition-colors">
									{isMuted || volume === 0 ? <VolumeX size={18} /> : volume < 0.5 ? <Volume1 size={18} /> : <Volume2 size={18} />}
								</button>
								<input 
									type="range" min="0" max="1" step="0.01" 
									value={isMuted ? 0 : volume} 
									onChange={handleVolumeChange}
									className="w-20 h-1 accent-blue-500 bg-white/20 rounded-lg cursor-pointer"
								/>
							</div>

							{/* Resize Handle */}
							{!isFullscreen && (
								<div className="absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize z-20 flex items-end justify-end p-1" onMouseDown={startResize}>
									<div className="w-2 h-2 border-r-2 border-b-2 border-white/30" />
								</div>
							)}
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>,
		document.body
	);
}
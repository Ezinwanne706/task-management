"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Loader2,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  GripHorizontal,
  PlayCircle,
  MessageCircleQuestionMark,
  Gauge,
  FastForward,
  Rewind,
  Volume2,
  VolumeX,
  Volume1,
  Layout,
} from "lucide-react";
import { TUTORIALS, TutorialVideo } from "./video-data";
import { useNextStep } from "nextstepjs";
import { useUser } from "@/context/UserContext";

export default function VideoPortal() {
  const { realUser } = useUser();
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

  const handlePresetSize = useCallback(
    (type: "full" | "half" | "quarter") => {
      const screenW = window.innerWidth;
      let targetWidth = 0;

      if (type === "full") {
        targetWidth = screenW * 0.95;
      } else if (type === "half") {
        targetWidth = screenW * 0.5;
      } else if (type === "quarter") {
        targetWidth = screenW * 0.25;
      }

      targetWidth = Math.max(300, Math.min(targetWidth, 1400));
      setPlayerSize({ width: targetWidth, height: targetWidth / aspectRatio });
    },
    [aspectRatio],
  );

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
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
      "touches" in e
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

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
    } else {
      videoRef.current.pause();
    }
  };

  const setSpeed = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
    setShowSpeedMenu(false);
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
        handlePresetSize("half");
      }
    },
    [handlePresetSize],
  );

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    document.addEventListener("mousemove", handleResizeMove);
    document.addEventListener("mouseup", handleResizeEnd);
    document.body.style.cursor = "nwse-resize";
  };

  const handleResizeMove = (e: MouseEvent) => {
    if (!playerRef.current) return;
    const newWidth = Math.max(
      300,
      Math.min(
        window.innerWidth * 0.95,
        e.clientX - (playerRef.current.getBoundingClientRect().left || 0),
      ),
    );
    setPlayerSize({ width: newWidth, height: newWidth / aspectRatio });
  };

  const handleResizeEnd = () => {
    setIsResizing(false);
    document.removeEventListener("mousemove", handleResizeMove);
    document.removeEventListener("mouseup", handleResizeEnd);
    document.body.style.cursor = "default";
  };

  const toggleNativeFullscreen = useCallback(async () => {
    if (!containerRef.current) return;
    try {
      if (!isFullscreen) {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error(err);
    }
  }, [isFullscreen]);

  const handleInteractiveTour = () => {
    localStorage.setItem("protrack_welcome_played", "true");
    setShowWelcomeCard(false);
    startNextStep("maintour");
  };

  const handleDecline = () => {
    localStorage.setItem("protrack_welcome_played", "true");
    setShowWelcomeCard(false);
    window.dispatchEvent(new Event("tutorial-skipped"));
  };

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
        localStorage.setItem(`tutorial_shown_${userId}`, "true");
      }
    };

    checkRegistrationWindow();
    const interval = setInterval(checkRegistrationWindow, 60000);
    return () => clearInterval(interval);
  }, [realUser?.userId, realUser?.dateRegistered]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeVideo) return;
      if (e.key === "ArrowRight") skipTime(10);
      if (e.key === "ArrowLeft") skipTime(-10);
      if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      }
    };

    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);

    document.addEventListener("fullscreenchange", handleFsChange);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("fullscreenchange", handleFsChange);
    };
  }, [activeVideo, duration]);

  useEffect(() => {
    setMounted(true);
    const handleManualPlay = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string }>).detail;
      if (detail?.id) startVideoTour(detail.id);
    };
    window.addEventListener("play-tutorial", handleManualPlay as EventListener);

    return () => {
      window.removeEventListener(
        "play-tutorial",
        handleManualPlay as EventListener,
      );
    };
  }, [startVideoTour]);

  if (!mounted) return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div
        ref={constraintsRef}
        className="pointer-events-none absolute inset-0"
      />

      <AnimatePresence>
        {showWelcomeCard && !activeVideo && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-auto absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="pointer-events-auto relative w-full max-w-[420px] rounded-4xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 text-center shadow-2xl md:rounded-[2.5rem] md:p-10"
            >
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--pt-accent)] shadow-lg md:mb-8 md:h-20 md:w-20 md:rounded-4xl">
                <MessageCircleQuestionMark
                  className="text-white"
                  size={36}
                />
              </div>
              <h2 className="mb-2 text-2xl font-black tracking-tight text-[var(--pt-text)] md:mb-3 md:text-3xl">
                Welcome!
              </h2>
              <p className="mb-6 text-sm leading-relaxed text-[var(--pt-muted)] md:mb-10 md:text-base">
                How would you like to get started?
              </p>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => startVideoTour("onboarding")}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[var(--pt-btn-primary)] py-4 font-bold text-[var(--pt-btn-primary-text)] transition-colors hover:bg-[var(--pt-btn-primary-hover)] md:rounded-2xl md:py-5"
                >
                  <PlayCircle size={20} /> Watch Video Tour
                </button>

                {/* Optional: wire interactive tour if you use it */}
                <button
                  type="button"
                  onClick={handleInteractiveTour}
                  className="flex w-full items-center justify-center gap-3 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] py-4 font-bold text-[var(--pt-text)] transition-colors hover:opacity-90 md:rounded-2xl md:py-5"
                >
                  Interactive guide
                </button>

                <button
                  type="button"
                  onClick={handleDecline}
                  className="w-full rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-4 font-bold text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] md:rounded-2xl md:py-5"
                >
                  No, I&apos;ll explore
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
              width: isFullscreen ? "100vw" : playerSize.width || 640,
              height: isFullscreen ? "100vh" : "auto",
              borderRadius: isFullscreen ? 0 : "2rem",
            }}
            exit={{ scale: 0.8, opacity: 0 }}
            className={`absolute pointer-events-auto overflow-hidden border bg-[var(--pt-surface)] shadow-2xl ${
              isResizing
                ? "border-[var(--pt-accent)] shadow-[var(--pt-accent)]/20"
                : "border-[var(--pt-border)]"
            }`}
            style={{
              touchAction: "none",
              zIndex: isFullscreen ? 9999 : 10001,
            }}
          >
            <div className="flex cursor-grab items-center justify-between border-b border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-3 active:cursor-grabbing md:p-4">
              <div className="flex items-center gap-2 md:gap-3">
                <GripHorizontal
                  className="hidden text-[var(--pt-muted)] md:block"
                  size={18}
                />
                <span className="max-w-32 truncate text-[10px] font-black tracking-widest text-[var(--pt-muted)] uppercase md:text-[11px]">
                  {activeVideo.title}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handlePresetSize("full")}
                  className="rounded-lg p-2 text-[var(--pt-muted)] hover:bg-[var(--pt-surface)] hover:text-[var(--pt-text)]"
                  title="Full Width"
                >
                  <Maximize2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSize("half")}
                  className="rounded-lg p-2 text-[var(--pt-muted)] hover:bg-[var(--pt-surface)] hover:text-[var(--pt-text)]"
                  title="Half Screen (Default)"
                >
                  <Layout size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSize("quarter")}
                  className="rounded-lg p-2 text-[var(--pt-muted)] hover:bg-[var(--pt-surface)] hover:text-[var(--pt-text)]"
                  title="Quarter Screen"
                >
                  <Minimize2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={toggleNativeFullscreen}
                  className="rounded-lg p-2 text-[var(--pt-muted)] hover:bg-[var(--pt-surface)] hover:text-[var(--pt-text)]"
                >
                  <Maximize2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="ml-1 rounded-lg p-2 text-[var(--pt-muted)] transition-colors hover:bg-red-500/20 hover:text-red-500"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div
              ref={containerRef}
              className="group/video relative flex aspect-video items-center justify-center bg-black"
            >
              {isLoading && (
                <Loader2
                  className="absolute animate-spin text-[var(--pt-accent)]"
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
                onLoadedMetadata={() => {
                  if (videoRef.current) {
                    setDuration(videoRef.current.duration || 0);
                  }
                }}
                onPlay={() => setIsPaused(false)}
                onPause={() => setIsPaused(true)}
                onCanPlay={() => {
                  setIsLoading(false);
                  if (videoRef.current) {
                    videoRef.current.playbackRate = playbackRate;
                  }
                }}
                onEnded={() => setIsFinished(true)}
                className={`h-full w-full object-contain ${
                  isLoading ? "opacity-0" : "opacity-100"
                }`}
              />

              {!isLoading && (
                <div className="pointer-events-auto absolute inset-0 flex flex-col items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover/video:opacity-100">
                  <div className="flex items-center gap-4 md:gap-8">
                    <button
                      type="button"
                      onClick={() => skipTime(-10)}
                      className="p-2 text-white/70 hover:text-white"
                    >
                      <Rewind size={24} />
                    </button>
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="rounded-full bg-white/20 p-4 text-white backdrop-blur-sm transition-all hover:bg-white/30 md:p-6"
                    >
                      {isPaused ? <Play size={24} /> : <Pause size={24} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => skipTime(10)}
                      className="p-2 text-white/70 hover:text-white"
                    >
                      <FastForward size={24} />
                    </button>
                  </div>

                  <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/90 to-transparent p-3 md:p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="font-mono text-[9px] text-zinc-300">
                        {formatTime(currentTime)}
                      </span>
                      <div
                        className="relative h-1.5 flex-1 cursor-pointer rounded-full bg-white/20"
                        onClick={handleSeek}
                      >
                        <motion.div
                          className="absolute h-full rounded-full bg-[var(--pt-accent)]"
                          style={{
                            width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                          }}
                        />
                      </div>
                      <span className="font-mono text-[9px] text-zinc-300">
                        {formatTime(duration)}
                      </span>
                    </div>
                    <div className="relative flex items-center justify-between">
                      <div className="group/volume flex items-center gap-2">
                        <button
                          type="button"
                          onClick={toggleMute}
                          className="rounded-md border border-white/10 bg-black/80 p-1.5 text-white hover:bg-black/60"
                        >
                          {isMuted || volume === 0 ? (
                            <VolumeX size={14} className="text-red-400" />
                          ) : volume < 0.5 ? (
                            <Volume1
                              size={14}
                              className="text-[var(--pt-accent)]"
                            />
                          ) : (
                            <Volume2
                              size={14}
                              className="text-[var(--pt-accent)]"
                            />
                          )}
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={isMuted ? 0 : volume}
                          onChange={handleVolumeChange}
                          className="h-1 w-0 cursor-pointer opacity-0 accent-[var(--pt-accent)] transition-all duration-300 group-hover/volume:w-20 group-hover/volume:opacity-100"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <AnimatePresence>
                          {showSpeedMenu && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="absolute right-0 bottom-10 flex min-w-[60px] flex-col overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)]"
                            >
                              {[2, 1.5, 1, 0.5].map((rate) => (
                                <button
                                  type="button"
                                  key={rate}
                                  onClick={() => setSpeed(rate)}
                                  className={`px-3 py-2 text-[10px] font-bold ${
                                    playbackRate === rate
                                      ? "bg-[var(--pt-accent)] text-white"
                                      : "text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)]"
                                  }`}
                                >
                                  {rate}x
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <button
                          type="button"
                          onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                          className="flex items-center gap-1.5 rounded-md border border-white/10 bg-black/80 px-2 py-1 text-white"
                        >
                          <Gauge
                            size={12}
                            className="text-[var(--pt-accent)]"
                          />
                          <span className="text-[9px] font-bold">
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
                  className="absolute right-0 bottom-0 z-50 flex h-8 w-8 cursor-nwse-resize items-end justify-end p-1 transition-colors hover:bg-[var(--pt-accent)]/10"
                  onMouseDown={startResize}
                >
                  <div className="h-2.5 w-2.5 rounded-br-xs border-r-2 border-b-2 border-white/30" />
                </div>
              )}
            </div>

            <div className="w-full border-t border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-6 py-4 text-center">
              <p className="text-xs leading-relaxed font-medium tracking-wide text-[var(--pt-muted)] opacity-90 md:text-sm">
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

"use client";

import { motion } from "framer-motion";
import React, { useEffect, useState, useRef } from "react";
import { Play, SkipBack, SkipForward, Pause, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

// Declare YouTube API types on window
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

// Lyrics for Zindagi Kuch Toh Bata (Reprise)
// Synchronized to absolute timestamps of the YouTube track
const lyricsData = [
  { time: 61, text: "..." },
  { time: 64, text: "Ek din mohabbat odh kar" },
  { time: 69, text: "Ek din gali ke mod par" },
  { time: 74, text: "Teri hatheli par likhun" },
  { time: 79, text: "Mera naam tere naam par" },
  { time: 84, text: "Phir tu taqalluf chhod kar" },
  { time: 89, text: "Phir tu jhuka kar ke nazar" },
  { time: 94, text: "Rakhna mere kaandhe pe sir" },
  { time: 99, text: "Zindagi kuch toh bata..." },
  { time: 104, text: "Tere mere darmiyaan..." },
  { time: 109, text: "Kya tera hai pata..." },
  { time: 114, text: "..." },
];

const MusicPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false); // Controls User Intent & Arm Position
  const [isSpinning, setIsSpinning] = useState(false); // Controls Record Spin (synced to actual audio)
  const [currentTime, setCurrentTime] = useState(61);
  const [duration, setDuration] = useState(0);
  const [activeLyricIndex, setActiveLyricIndex] = useState(0);
  
  const playerRef = useRef<any>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize YouTube Player
  useEffect(() => {
    const initPlayer = () => {
      if (playerRef.current) return; // Already initialized

      playerRef.current = new window.YT.Player("youtube-player-hidden", {
        height: "1", // Non-zero dimensions to ensure playback works
        width: "1",
        videoId: "-0vjLZtDkq0", // Zindagi Kuch Toh Bata (Reprise)
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          start: 61, // Start at 1:01 as requested
          playsinline: 1, // Vital for iOS
          origin: typeof window !== 'undefined' ? window.location.origin : undefined,
        },
        events: {
          onReady: (event: any) => {
            setDuration(event.target.getDuration());
            event.target.setVolume(100);
          },
          onStateChange: (event: any) => {
            // State 1 = Playing
            if (event.data === 1) {
              setIsSpinning(true);
              startTimer();
            } else {
              // Paused, Buffering, or Ended
              setIsSpinning(false);
              stopTimer();
            }
            // State 0 = Ended
            if (event.data === 0) {
              setIsPlaying(false);
              setIsSpinning(false);
              stopTimer();
            }
          },
        },
      });
    };

    if (!window.YT) {
      if (!document.getElementById("youtube-iframe-api")) {
        const tag = document.createElement("script");
        tag.id = "youtube-iframe-api";
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName("script")[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }
      window.onYouTubeIframeAPIReady = initPlayer;
    } else {
      initPlayer();
    }

    return () => {
      stopTimer();
      // We don't destroy the player on unmount to prevent re-initialization issues with Strict Mode,
      // but in a real app you might want to cleanup.
    };
  }, []);

  const startTimer = () => {
    stopTimer();
    timerRef.current = setInterval(() => {
      if (playerRef.current && playerRef.current.getCurrentTime) {
        const time = playerRef.current.getCurrentTime();
        setCurrentTime(time);
        updateActiveLyric(time);
      }
    }, 500);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const updateActiveLyric = (time: number) => {
    const index = lyricsData.findIndex((lyric, i) => {
      const nextLyric = lyricsData[i + 1];
      return lyric.time <= time && (!nextLyric || nextLyric.time > time);
    });
    
    if (index !== -1 && index !== activeLyricIndex) {
      setActiveLyricIndex(index);
    }
  };

  // Format time helper (mm:ss)
  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // Toggle User Intent
  const togglePlay = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);

    if (nextState) {
      // User clicked Play: Must trigger immediately for browser policies (especially mobile)
      if (playerRef.current && playerRef.current.playVideo) {
        playerRef.current.playVideo();
      }
    } else {
      // User clicked Pause
      if (playerRef.current && playerRef.current.pauseVideo) {
        playerRef.current.pauseVideo();
      }
    }
  };

  // Handle Seek (Click on progress bar)
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressBarRef.current && playerRef.current) {
      const rect = progressBarRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const width = rect.width;
      const percentage = x / width;
      const newTime = percentage * duration;
      
      playerRef.current.seekTo(newTime, true);
      setCurrentTime(newTime);
      updateActiveLyric(newTime);
    }
  };

  return (
    <section className="min-h-screen w-full bg-black text-white flex items-center justify-center relative overflow-hidden py-20">
      {/* Hidden YouTube Player Container - Must have size for some browsers */}
      <div id="youtube-player-hidden" className="absolute top-0 left-0 opacity-0 pointer-events-none -z-50" />

      {/* Ambient Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-900/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center relative z-10">
        {/* Left Side: Lyrics & Info */}
        <div className="flex flex-col justify-center items-start space-y-12 order-2 lg:order-1 h-[500px]">
          
          {/* Scrollable Lyrics Container */}
          <div className="relative w-full h-[320px] overflow-hidden mask-linear-fade">
            {lyricsData.map((lyric, index) => {
              const distance = index - activeLyricIndex;
              // Optimization: Only render lyrics close to the active one
              if (Math.abs(distance) > 2) return null;

              const isActive = distance === 0;

              return (
                <motion.div
                  key={index}
                  className="absolute w-full left-0 origin-left"
                  initial={false}
                  animate={{
                    y: distance * 110, // Vertical spacing
                    opacity: isActive ? 1 : 0.2,
                    scale: isActive ? 1 : 0.8,
                    filter: isActive ? "blur(0px)" : "blur(3px)",
                    x: isActive ? 0 : 20, // Subtle indentation for non-active lines
                  }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  style={{
                    top: "50%",
                    translateY: "-50%",
                  }}
                >
                  <div className={cn(
                    "font-bold tracking-tighter leading-none transition-all duration-300",
                    isActive ? "text-5xl md:text-6xl lg:text-7xl text-white" : "text-3xl md:text-4xl text-white/50"
                  )}>
                    <span className="relative z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">
                      {lyric.text}
                    </span>
                    {isActive && (
                      <div className="absolute inset-0 blur-xl text-white opacity-40 animate-pulse select-none pointer-events-none">
                        {lyric.text}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Track Info & Controls */}
          <div className="w-full max-w-md pt-8 border-t border-white/10 mt-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl md:text-2xl font-medium tracking-wide text-white">Zindagi Kuch Toh Bata (Reprise)</h3>
                <p className="text-white/50 uppercase tracking-widest text-sm mt-1">Jubin Nautiyal</p>
              </div>
              
              <div className="hidden sm:flex flex-col items-end opacity-40">
                <a 
                  href="https://music.youtube.com/watch?v=-0vjLZtDkq0&si=pxWzIdKtqdtYzLXv&t=61"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[10px] hover:text-white transition-colors"
                >
                   <span>YT MUSIC</span>
                   <ExternalLink size={10} />
                </a>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center gap-6 text-white/80 select-none">
               <button className="hover:text-white transition-colors active:scale-95">
                 <SkipBack size={28} strokeWidth={1.5} />
               </button>
               <button 
                onClick={togglePlay}
                className="w-16 h-16 flex items-center justify-center rounded-full bg-white/10 border border-white/20 hover:bg-white/20 hover:scale-105 active:scale-95 transition-all backdrop-blur-md"
              >
                 {isPlaying ? <Pause size={32} fill="white" /> : <Play size={32} fill="white" className="ml-1" />}
               </button>
               <button className="hover:text-white transition-colors active:scale-95">
                 <SkipForward size={28} strokeWidth={1.5} />
               </button>
               
               {/* Progress Bar */}
               <div 
                 ref={progressBarRef}
                 className="flex-1 h-8 flex items-center cursor-pointer group"
                 onClick={handleSeek}
               >
                 <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden relative">
                   <motion.div 
                     className="h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)] relative"
                     style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                   >
                    {/* Scrubber Handle */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 shadow-lg transition-opacity" />
                   </motion.div>
                 </div>
               </div>
               
               <span className="text-xs font-mono text-white/50 w-12 text-right">
                {formatTime(currentTime)}
               </span>
            </div>
          </div>
        </div>

        {/* Right Side: CD Player Visual */}
        <div className="relative w-full aspect-square max-w-[500px] mx-auto order-1 lg:order-2">
          {/* Glass Case Container */}
          <div className="absolute inset-0 rounded-[40px] border-[2px] border-white/20 bg-white/5 backdrop-blur-md shadow-[0_0_40px_rgba(0,0,0,0.5),inset_0_0_20px_rgba(255,255,255,0.05)] z-20 overflow-hidden">
            
            {/* Case Details */}
            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-white/10 to-transparent pointer-events-none" />
            
            {/* Screws */}
            <div className="absolute top-6 left-6 w-3 h-3 rounded-full border border-white/30 bg-white/10 flex items-center justify-center"><div className="w-1.5 h-px bg-white/20 rotate-45" /></div>
            <div className="absolute top-6 right-6 w-3 h-3 rounded-full border border-white/30 bg-white/10 flex items-center justify-center"><div className="w-1.5 h-px bg-white/20 rotate-45" /></div>
            <div className="absolute bottom-6 left-6 w-3 h-3 rounded-full border border-white/30 bg-white/10 flex items-center justify-center"><div className="w-1.5 h-px bg-white/20 rotate-45" /></div>
            <div className="absolute bottom-6 right-6 w-3 h-3 rounded-full border border-white/30 bg-white/10 flex items-center justify-center"><div className="w-1.5 h-px bg-white/20 rotate-45" /></div>

            {/* Inner Mechanical Ring */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] rounded-full border border-white/10 opacity-50" />
            
            {/* Tonearm Pivot Base */}
            <div className="absolute top-[15%] right-[8%] w-16 h-16 rounded-full bg-gradient-to-br from-neutral-800 to-black border border-white/10 shadow-lg z-20 flex items-center justify-center">
               <div className="w-8 h-8 rounded-full bg-neutral-700 border border-white/5 shadow-inner" />
            </div>
          </div>

          {/* Rotating CD */}
          <motion.div 
            className="absolute inset-[10%] z-10"
            animate={{ rotate: isSpinning ? 360 : 0 }}
            transition={isSpinning ? { duration: 4, repeat: Infinity, ease: "linear" } : { duration: 0.5 }}
            style={{ willChange: "transform" }}
          >
             {/* CD Texture */}
             <div className="w-full h-full rounded-full overflow-hidden relative shadow-2xl">
               {/* Base Image (Family Photo as Album Art) */}
               <img 
                 src="https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0029.jpg" 
                 alt="Album Art" 
                 className="w-full h-full object-cover scale-110 grayscale contrast-125"
               />
               
               {/* Iridescent Overlay */}
               <div className="absolute inset-0 bg-[conic-gradient(transparent_0deg,rgba(255,255,255,0.2)_45deg,transparent_90deg,rgba(255,255,255,0.2)_135deg,transparent_180deg,rgba(255,255,255,0.2)_225deg,transparent_270deg,rgba(255,255,255,0.2)_315deg,transparent_360deg)] opacity-30 mix-blend-overlay" />
               
               {/* Center Hole */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[20%] h-[20%] bg-black rounded-full border-[3px] border-white/20 flex items-center justify-center">
                 <div className="w-[90%] h-[90%] bg-black rounded-full border border-white/10" />
               </div>
               
               {/* CD Inner Ring Details */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[35%] h-[35%] rounded-full border border-white/20 opacity-40" />
             </div>
          </motion.div>

          {/* Red Reader Arm (Tonearm) Assembly */}
          <motion.div 
            className="absolute top-[18%] right-[11%] w-[55%] h-[12px] z-30 origin-[90%_50%] pointer-events-none"
            initial={{ rotate: 90 }} // 90deg is parked (vertical)
            animate={{ rotate: isPlaying ? 30 : 90 }} // 30deg is playing
            transition={{ type: "spring", stiffness: 60, damping: 12 }}
          >
             {/* The Arm Rod */}
             <div className="w-full h-[4px] bg-neutral-300 rounded-full shadow-[0_2px_5px_rgba(0,0,0,0.5)] absolute top-1/2 -translate-y-1/2 bg-gradient-to-r from-neutral-400 via-neutral-200 to-neutral-400" />
             
             {/* Counterweight (near pivot) */}
             <div className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 bg-neutral-800 rounded-sm border border-white/10" />
             
             {/* Headstruck / Needle Holder (Red part) */}
             <div className="absolute left-0 top-1/2 -translate-y-1/2 w-16 h-5 bg-red-600 rounded-md shadow-[0_2px_8px_rgba(220,38,38,0.5)] flex items-center">
                {/* Needle Tip */}
                <div className="absolute -bottom-1 left-2 w-1 h-2 bg-white rounded-full" />
                <div className="w-full h-1 bg-red-500 rounded-full opacity-50" />
             </div>
          </motion.div>
          
          {/* Reflection Highlights on Glass */}
          <div className="absolute inset-0 z-40 pointer-events-none rounded-[40px] overflow-hidden">
             <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-gradient-to-br from-white/5 via-transparent to-transparent rotate-45" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default MusicPlayer;

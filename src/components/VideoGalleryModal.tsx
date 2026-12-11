import React, { useEffect, useState } from 'react';
import { Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CinematicBakeryVideo } from './CinematicBakeryVideo';
import { bakeryAudio } from '../utils/bakeryAudio';
import type { BakeryVideo } from '../types';

interface VideoGalleryModalProps {
  video: BakeryVideo | null;
  onClose: () => void;
}

export const VideoGalleryModal: React.FC<VideoGalleryModalProps> = ({ video, onClose }) => {
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setPlaying(true);
    setMuted(true);
    setSpeed(1);
    setProgress(0);
    return () => {
      bakeryAudio.stop();
    };
  }, [video]);

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    bakeryAudio.toggle(!nextMuted);
  };

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#1A0D06]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl overflow-hidden bg-[#2A180D] border border-[#D49B2A]/30 shadow-2xl text-[#FFFBF5]"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#FFFBF5]/10">
              <div>
                <p className="text-xs text-[#F2B84B]">{video.category} · {video.chef}</p>
                <h3 className="font-display text-lg sm:text-xl font-semibold">{video.title}</h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[#F7EFE5]/80 hover:bg-[#FFFBF5]/10 hover:text-white"
                aria-label="Close Video Player"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              <CinematicBakeryVideo
                scenes={video.scenes}
                playing={playing}
                muted={muted}
                playbackRate={speed}
                onProgress={(p) => setProgress(p)}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="px-5 py-4 bg-[#1D0F07] space-y-3">
              {/* Progress Bar */}
              <div className="w-full h-1.5 rounded-full bg-[#FFFBF5]/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#D49B2A] to-[#E89EB0] transition-all duration-100"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D49B2A] text-[#2A180D] text-xs font-semibold hover:brightness-105"
                  >
                    {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{playing ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    onClick={toggleSound}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#FFFBF5]/20 text-xs hover:border-[#F2B84B]"
                  >
                    {muted ? <VolumeX className="w-3.5 h-3.5 text-[#E89EB0]" /> : <Volume2 className="w-3.5 h-3.5 text-[#F2B84B]" />}
                    <span>{muted ? 'Unmute Audio' : 'Mute'}</span>
                  </button>

                  <span className="text-xs font-mono tabular-nums text-[#F7EFE5]/70">
                    Duration {video.duration}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {[0.75, 1, 1.5].map((r) => (
                    <button
                      key={r}
                      onClick={() => setSpeed(r)}
                      className={`px-2.5 py-1 rounded text-xs font-mono ${
                        speed === r ? 'bg-[#F2B84B] text-[#2A180D] font-semibold' : 'bg-[#FFFBF5]/10 text-[#F7EFE5]/80'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#F7EFE5]/80 leading-relaxed">
                {video.description}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

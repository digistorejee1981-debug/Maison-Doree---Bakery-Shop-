import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, ArrowRight, PlayCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { CinematicBakeryVideo } from './CinematicBakeryVideo';
import { FlourParticleCanvas } from './FlourParticleCanvas';
import { BakeryIllustrationSVG, WaveDivider } from './BakeryIllustrations';
import { bakeryAudio } from '../utils/bakeryAudio';

interface HeroSectionProps {
  onShopNow: () => void;
  onExploreBakery: () => void;
}

const HERO_CHAPTERS = [
  'Parisian Atelier Kitchen',
  '27-Layer Croissant Lamination',
  '70% Belgian Mirror Glaze',
  'Madagascar Vanilla Cupcakes',
  '36-Hour Stone-Hearth Sourdough',
  'Bespoke Floral Wedding Tiers',
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onShopNow, onExploreBakery }) => {
  const [muted, setMuted] = useState(true);
  const [sceneIdx, setSceneIdx] = useState(0);

  useEffect(() => {
    return () => {
      bakeryAudio.stop();
    };
  }, []);

  const handleToggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    bakeryAudio.toggle(!nextMuted);
  };

  return (
    <section
      id="home"
      className="relative min-h-[88vh] flex flex-col justify-between overflow-hidden bg-[#2A180D] text-[#FFFBF5]"
    >
      {/* Full-Width Autoplay Bakery Promotional Video */}
      <div className="absolute inset-0">
        <CinematicBakeryVideo
          playing={true}
          muted={muted}
          onProgress={(_p, idx) => setSceneIdx(idx)}
          className="w-full h-full object-cover"
        />
        {/* Measured Scrim for 4.5:1+ Text Contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1D0F07]/88 via-[#2A180D]/62 to-[#2A180D]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2A180D]/90 via-transparent to-[#1D0F07]/45" />
      </div>

      {/* Falling Flour & Golden Sparkle Particle Canvas */}
      <FlourParticleCanvas density={48} className="absolute inset-0 pointer-events-none z-10" />

      {/* Floating Artisanal Bakery Illustrations */}
      <div className="hidden xl:block absolute top-24 right-20 z-10 pointer-events-none opacity-85 animate-float-slow">
        <BakeryIllustrationSVG type="cupcake" className="w-24 h-24 drop-shadow-2xl" />
      </div>
      <div className="hidden lg:block absolute bottom-32 right-36 z-10 pointer-events-none opacity-80 animate-float-reverse">
        <BakeryIllustrationSVG type="croissant" className="w-24 h-24 drop-shadow-2xl" />
      </div>
      <div className="hidden xl:block absolute bottom-44 right-14 z-10 pointer-events-none opacity-75 animate-float-slow">
        <BakeryIllustrationSVG type="wedding-cake" className="w-20 h-20 drop-shadow-2xl" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-14 flex-1 flex flex-col justify-center">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-xs sm:text-sm tracking-[0.2em] uppercase text-[#F2B84B] font-medium mb-4"
          >
            Artisanal Patisserie · Baked Fresh Every Morning
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl sm:text-6xl lg:text-[64px] font-bold leading-[1.08] tracking-tight text-balance gradient-headline"
          >
            Freshly Baked Happiness!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-5 text-lg sm:text-xl text-[#F7EFE5]/90 font-light max-w-xl leading-relaxed"
          >
            Delicious Moments, Baked With Love. Experience Belgian chocolate gateaux, Normandy butter croissants, and stone-hearth sourdough crafted by hand.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              onClick={onShopNow}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#D49B2A] via-[#E5AD3C] to-[#F2B84B] text-[#2A180D] font-semibold text-sm shadow-lg shadow-[#D49B2A]/25 hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onExploreBakery}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl glass-cocoa border border-[#FFFBF5]/25 text-[#FFFBF5] font-medium text-sm hover:bg-[#3B2314]/85 transition-all whitespace-nowrap shrink-0"
            >
              <PlayCircle className="w-4 h-4 text-[#F9D5DF]" />
              <span>Explore Our Bakery</span>
            </button>
          </motion.div>

          {/* Video Chapter & Sound Control Bar */}
          <div className="mt-10 flex flex-wrap items-center gap-4 text-xs text-[#F7EFE5]/80">
            <button
              onClick={handleToggleSound}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1D0F07]/70 border border-[#FFFBF5]/20 text-[#FFFBF5] hover:border-[#F2B84B] transition-colors whitespace-nowrap shrink-0"
              aria-label={muted ? 'Unmute bakery ambient audio' : 'Mute bakery ambient audio'}
            >
              {muted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#E89EB0]" />
                  <span>Sound Off · Click for Atelier Audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#F2B84B]" />
                  <span>Atelier Sound On</span>
                </>
              )}
            </button>

            <span className="text-[#F7EFE5]/70">
              Now Showing: <strong className="font-medium text-[#F2B84B]">{HERO_CHAPTERS[sceneIdx % HERO_CHAPTERS.length]}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Animated Cream Wave Transition */}
      <div className="relative z-20 -mb-1">
        <WaveDivider topColor="transparent" bottomColor="#FFFBF5" />
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import type { Product } from '../types';

export const BakeryIllustrationSVG: React.FC<{
  type: Product['illustrationKey'];
  className?: string;
}> = ({ type, className = 'w-28 h-28' }) => {
  switch (type) {
    case 'donut':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <circle cx="60" cy="64" r="40" fill="#D99B52" />
          <path
            d="M22 58C24 36 42 22 60 22C79 22 96 36 98 58C92 66 84 58 76 64C68 70 54 62 46 66C36 70 28 65 22 58Z"
            fill="#F4A7B9"
          />
          <circle cx="60" cy="60" r="14" fill="#FFFBF5" stroke="#C4823B" strokeWidth="2.5" />
          <rect x="42" y="34" width="9" height="3.5" rx="1.75" transform="rotate(-25 42 34)" fill="#FFFBF5" />
          <rect x="70" y="32" width="9" height="3.5" rx="1.75" transform="rotate(20 70 32)" fill="#D49B2A" />
          <rect x="80" y="48" width="8" height="3.5" rx="1.75" transform="rotate(-40 80 48)" fill="#FFFBF5" />
          <rect x="33" y="49" width="8" height="3.5" rx="1.75" transform="rotate(35 33 49)" fill="#3B2314" />
        </svg>
      );
    case 'cookie':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <circle cx="56" cy="64" r="35" fill="#C98744" />
          <circle cx="72" cy="54" r="31" fill="#DDA05E" stroke="#B67432" strokeWidth="2" />
          <circle cx="62" cy="44" r="5" fill="#3B2314" />
          <circle cx="80" cy="46" r="4.5" fill="#3B2314" />
          <circle cx="72" cy="62" r="5.5" fill="#3B2314" />
          <circle cx="56" cy="60" r="4" fill="#3B2314" />
          <circle cx="84" cy="64" r="4" fill="#3B2314" />
          <circle cx="66" cy="74" r="3.5" fill="#3B2314" />
          <path d="M67 36L69 38M76 54L78 56" stroke="#FFFBF5" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'muffin':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M34 62L41 98H79L86 62H34Z" fill="#E6C6A8" stroke="#8E5B38" strokeWidth="2" />
          <path d="M48 62L51 98M60 62V98M72 62L69 98" stroke="#C99E7A" strokeWidth="1.8" />
          <path
            d="M27 62C27 42 40 28 60 28C80 28 93 42 93 62C84 68 74 63 60 66C46 63 36 68 27 62Z"
            fill="#D49B2A"
          />
          <circle cx="48" cy="46" r="5" fill="#3B2B5C" />
          <circle cx="68" cy="40" r="4.5" fill="#3B2B5C" />
          <circle cx="74" cy="54" r="5" fill="#3B2B5C" />
          <circle cx="56" cy="56" r="4" fill="#3B2B5C" />
        </svg>
      );
    case 'truffle':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <ellipse cx="60" cy="90" rx="38" ry="8" fill="#E6D7C7" />
          <circle cx="46" cy="70" r="19" fill="#3B2314" />
          <circle cx="75" cy="72" r="18" fill="#4E2F1B" />
          <circle cx="60" cy="50" r="19" fill="#2A180D" />
          <path d="M47 44C52 38 66 38 72 45" stroke="#D49B2A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M35 66C40 61 50 61 56 66" stroke="#F4A7B9" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="66" cy="46" r="2.2" fill="#F2B84B" />
        </svg>
      );
    case 'cupcake':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M36 66L42 100H78L84 66H36Z" fill="#5C341E" />
          <path d="M47 66L50 100M60 66V100M73 66L70 100" stroke="#3B2314" strokeWidth="2" />
          <path d="M31 64C31 53 43 47 60 47C77 47 89 53 89 64C82 69 72 67 60 68C48 67 38 69 31 64Z" fill="#F4A7B9" />
          <path d="M38 50C38 40 48 34 60 34C72 34 82 40 82 50" fill="#F9C5D1" />
          <path d="M46 37C46 28 54 22 62 21C62 27 72 30 72 37" fill="#FFFBF5" />
          <circle cx="60" cy="20" r="5" fill="#D49B2A" />
        </svg>
      );
    case 'croissant':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path
            d="M22 72C26 48 44 36 60 36C76 36 94 48 98 72C91 79 81 78 75 72C70 67 50 67 45 72C39 78 29 79 22 72Z"
            fill="#D49B2A"
            stroke="#9C6915"
            strokeWidth="2"
          />
          <path d="M44 40L48 68M60 36V67M76 40L72 68" stroke="#9C6915" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'sourdough':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <ellipse cx="60" cy="72" rx="40" ry="24" fill="#B87A3D" />
          <path d="M24 70C26 49 42 40 60 40C78 40 94 49 96 70" fill="#CF9152" />
          <path d="M42 54C52 46 68 46 78 54" stroke="#FFFBF5" strokeWidth="3" strokeLinecap="round" />
          <path d="M48 64C56 59 64 59 72 64" stroke="#7E4C1E" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'wedding-cake':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <rect x="26" y="74" width="68" height="24" rx="4" fill="#FFFBF5" stroke="#D8C4B0" strokeWidth="2" />
          <rect x="35" y="50" width="50" height="24" rx="4" fill="#F9E5EA" stroke="#E89EB0" strokeWidth="1.8" />
          <rect x="44" y="28" width="32" height="22" rx="4" fill="#FFFBF5" stroke="#D8C4B0" strokeWidth="1.8" />
          <circle cx="60" cy="22" r="5" fill="#E89EB0" />
          <circle cx="53" cy="24" r="3.5" fill="#D49B2A" />
          <circle cx="67" cy="24" r="3.5" fill="#D49B2A" />
        </svg>
      );
    case 'dessert':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M26 74H94L84 94H36L26 74Z" fill="#D49B2A" />
          <rect x="32" y="58" width="56" height="16" rx="3" fill="#FFFBF5" stroke="#E6D7C7" strokeWidth="2" />
          <rect x="30" y="46" width="60" height="12" rx="3" fill="#C98744" />
          <circle cx="48" cy="40" r="6" fill="#C93B5B" />
          <circle cx="60" cy="38" r="6.5" fill="#C93B5B" />
          <circle cx="72" cy="40" r="6" fill="#C93B5B" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <ellipse cx="60" cy="95" rx="40" ry="7" fill="#E6D7C7" />
          <rect x="28" y="48" width="64" height="44" rx="6" fill="#3B2314" />
          <path d="M28 54C36 62 44 52 52 60C60 68 68 54 76 62C84 68 92 56 92 56V48H28V54Z" fill="#5C341E" />
          <circle cx="52" cy="42" r="6" fill="#D49B2A" />
          <circle cx="65" cy="41" r="6" fill="#4E2F1B" />
          <circle cx="76" cy="43" r="5" fill="#E89EB0" />
        </svg>
      );
  }
};

export const ProductMedia: React.FC<{
  imageUrl?: string;
  illustrationKey: Product['illustrationKey'];
  alt: string;
  className?: string;
}> = ({ imageUrl, illustrationKey, alt, className = 'w-full h-full object-cover' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={className}
      />
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#FBF4EB] via-[#F5E7D6] to-[#F9E5EA]/70 p-6">
      <BakeryIllustrationSVG type={illustrationKey} className="w-32 h-32 drop-shadow-md transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3" />
    </div>
  );
};

export const WaveDivider: React.FC<{
  topColor?: string;
  bottomColor?: string;
  flip?: boolean;
}> = ({ topColor = '#FFFBF5', bottomColor = '#3B2314', flip = false }) => {
  return (
    <div
      className={`relative w-full overflow-hidden leading-none select-none ${flip ? 'rotate-180' : ''}`}
      style={{ backgroundColor: topColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 96"
        className="w-[106%] -ml-[3%] h-12 sm:h-16 md:h-20 animate-wave-slide"
        preserveAspectRatio="none"
      >
        <path
          d="M0,48 C220,96 420,4 720,46 C1020,88 1220,8 1440,48 L1440,96 L0,96 Z"
          fill={bottomColor}
          fillOpacity="0.32"
        />
        <path
          d="M0,62 C260,12 520,96 780,52 C1040,8 1260,82 1440,56 L1440,96 L0,96 Z"
          fill={bottomColor}
        />
      </svg>
    </div>
  );
};

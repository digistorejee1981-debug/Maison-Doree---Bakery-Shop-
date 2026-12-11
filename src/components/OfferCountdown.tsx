import React, { useEffect, useState } from 'react';

export const OfferCountdown: React.FC<{ expiresAt: string }> = ({ expiresAt }) => {
  const [remaining, setRemaining] = useState(() => Math.max(0, new Date(expiresAt).getTime() - Date.now()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining(Math.max(0, new Date(expiresAt).getTime() - Date.now()));
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const totalSec = Math.floor(remaining / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="flex items-center gap-2 font-mono tabular-nums text-xs text-[#F2B84B]">
      <span>{pad(days)}d</span>
      <span aria-hidden="true">:</span>
      <span>{pad(hours)}h</span>
      <span aria-hidden="true">:</span>
      <span>{pad(minutes)}m</span>
      <span aria-hidden="true">:</span>
      <span>{pad(seconds)}s</span>
    </div>
  );
};

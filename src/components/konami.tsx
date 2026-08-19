'use client';

import { useEffect, useState } from 'react';

const KONAMI_CODE = [
  'ArrowUp', 'ArrowUp',
  'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight',
  'ArrowLeft', 'ArrowRight',
  'b', 'a'
];

export function Konami() {
  const [activated, setActivated] = useState(false);
  
  useEffect(() => {
    let index = 0;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activated) return;
      
      if (e.key === KONAMI_CODE[index]) {
        index++;
        if (index === KONAMI_CODE.length) {
          setActivated(true);
          
          // Add matrix class to body
          document.body.classList.add('matrix-bg');
          
          // Remove after 3 seconds
          setTimeout(() => {
            setActivated(false);
            document.body.classList.remove('matrix-bg');
          }, 3000);
          
          index = 0; // reset
        }
      } else {
        index = 0; // reset on wrong key
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activated]);

  if (!activated) return null;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center bg-emerald-950/20">
      <div className="bg-zinc-950 border border-emerald-500/50 px-6 py-4 rounded-md shadow-[0_0_20px_rgba(16,185,129,0.3)] animate-fade-in">
        <p className="font-mono text-emerald-400 font-bold text-lg tracking-widest uppercase">
          Stealth mode activated
        </p>
      </div>
    </div>
  );
}

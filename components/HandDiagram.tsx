'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';

export function HandDiagram({ hand, finger, crossing = false }: {
  hand: 'RH' | 'LH';
  finger: number | null;
  crossing?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!crossing || !finger) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    let cancelled = false;
    const source = new window.Image();
    source.onload = () => {
      if (cancelled) return;
      canvas.width = source.naturalWidth;
      canvas.height = source.naturalHeight;
      context.drawImage(source, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const [r, g, b] = pixels.data.subarray(i, i + 3);
        // Select the gold finger fill, preserving pink skin, outlines and green digits.
        if (r > g && g > 70 && g > b * 1.3 && r > b * 1.3) {
          pixels.data[i] = 185;
          pixels.data[i + 1] = 28;
          pixels.data[i + 2] = 28;
        }
      }
      context.putImageData(pixels, 0, 0);
    };
    source.src = `/hand/${hand}_${finger}.png`;
    return () => { cancelled = true; };
  }, [hand, finger, crossing]);

  if (!finger) return null;
  if (crossing) return (
    <canvas
      key={`${hand}_${finger}`}
      ref={canvasRef}
      role="img"
      aria-label={`Mano ${hand === 'RH' ? 'destra' : 'sinistra'}, dito ${finger}, incrocio`}
      style={{ width: 86, height: 94 }}
    />
  );

  return (
    <Image
      src={`/hand/${hand}_${finger}.png`}
      alt={`Mano ${hand === 'RH' ? 'destra' : 'sinistra'}, dito ${finger}`}
      width={86}
      height={94}
      unoptimized
    />
  );
}

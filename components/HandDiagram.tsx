'use client';
import Image from 'next/image';

export function HandDiagram({ hand, finger }: { hand: 'RH' | 'LH'; finger: number | null }) {
  if (!finger) return null;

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

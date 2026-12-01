import { Instrument_Serif } from 'next/font/google';

// Only used by the share picture. With preload off, the browser fetches the font files when the picture is
// drawn (document.fonts.load), not on page load. next/font needs literal options.
export const shareSerif = Instrument_Serif({ subsets: ['latin'], display: 'swap', preload: false, weight: '400', style: ['normal', 'italic'] });

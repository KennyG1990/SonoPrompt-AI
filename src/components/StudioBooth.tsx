
import { motion, AnimatePresence } from 'motion/react';
import { Mic } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';

export default function StudioBooth() {
  const {
    isBoothMode, setIsBoothMode, generatedLyrics, songTitle,
    isMetronomeActive, setIsMetronomeActive, boothBpm, setBoothBpm, handleTapTempo,
    metronomeVolume, setMetronomeVolume, boothDroneActive, setBoothDroneActive,
    isAutoScrollActive, setIsAutoScrollActive
  } = useAppState();

  return (
    <AnimatePresence>
      
    </AnimatePresence>
  );
}

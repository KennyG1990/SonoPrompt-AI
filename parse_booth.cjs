const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const boothStart = content.indexOf('{isBoothMode && generatedLyrics && (');
const boothEnd = content.indexOf('</AnimatePresence>');

if (boothStart !== -1 && boothEnd !== -1) {
  let boothCode = content.slice(boothStart, boothEnd);
  
  // Create StudioBooth component
  const componentCode = `
import { motion, AnimatePresence } from 'motion/react';
import { Mic } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';

export default function StudioBooth() {
  const {
    isBoothMode, setIsBoothMode, generatedLyrics, songTitle,
    isMetronomeActive, setIsMetronomeActive, boothBpm, setBoothBpm, handleTapTempo,
    metronomeVolume, setMetronomeVolume, boothDroneActive, setBoothDroneActive,
    boothDronePitch, setBoothDronePitch, isAutoScrollActive, setIsAutoScrollActive,
    autoScrollSpeed, setAutoScrollSpeed, isRecording, setIsRecording,
    recordingTime, audioLevel
  } = useAppState();

  return (
    <AnimatePresence>
      ${boothCode}
    </AnimatePresence>
  );
}
`;
  
  fs.writeFileSync('src/components/StudioBooth.tsx', componentCode);
  
  // Replace in App.tsx
  const importStr = "import StudioBooth from './components/StudioBooth';\n";
  if (!content.includes('StudioBooth')) {
    content = content.replace("import Header from './components/Header';", importStr + "import Header from './components/Header';");
  }
  
  const closingAnimate = '</AnimatePresence>';
  content = content.slice(0, boothStart - '<AnimatePresence>\n      '.length) + '<StudioBooth />\n    ' + content.slice(boothEnd + closingAnimate.length);
  
  fs.writeFileSync('src/App.tsx', content);
}

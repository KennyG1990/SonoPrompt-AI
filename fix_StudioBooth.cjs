const fs = require('fs');
let code = fs.readFileSync('src/components/StudioBooth.tsx', 'utf8');

code = code.replace("import { useAppState } from '../hooks/useAppState';", "import { useAppState } from '../hooks/useAppState';\nimport { useStudioBooth } from '../hooks/useStudioBooth';");

// Original hook usage:
//   const {
//    isBoothMode, setIsBoothMode, generatedLyrics, songTitle,
//    isMetronomeActive, setIsMetronomeActive, boothBpm, setBoothBpm, handleTapTempo,
//    metronomeVolume, setMetronomeVolume, boothDroneActive, setBoothDroneActive,
//    isAutoScrollActive, setIsAutoScrollActive
//  } = useAppState();

const oldDestructuring = `  const {
    isBoothMode, setIsBoothMode, generatedLyrics, songTitle,
    isMetronomeActive, setIsMetronomeActive, boothBpm, setBoothBpm, handleTapTempo,
    metronomeVolume, setMetronomeVolume, boothDroneActive, setBoothDroneActive,
    isAutoScrollActive, setIsAutoScrollActive
  } = useAppState();`;

const newDestructuring = `  const { isBoothMode, setIsBoothMode, generatedLyrics, songTitle } = useAppState();
  const {
    isMetronomeActive, setIsMetronomeActive, boothBpm, setBoothBpm, handleTapTempo,
    metronomeVolume, setMetronomeVolume, boothDroneActive, setBoothDroneActive,
    isAutoScrollActive, setIsAutoScrollActive, boothScrollSpeed, setBoothScrollSpeed,
    pitchWarmupFrequency, setPitchWarmupFrequency
  } = useStudioBooth();`;

code = code.replace(oldDestructuring, newDestructuring);
fs.writeFileSync('src/components/StudioBooth.tsx', code);

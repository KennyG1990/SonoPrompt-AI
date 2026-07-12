const fs = require('fs');
let content = fs.readFileSync('src/components/StudioBooth.tsx', 'utf8');

// Replace the entire const { ... } = useAppState();
const oldDestructureStart = content.indexOf('const {');
const oldDestructureEnd = content.indexOf('} = useAppState();') + '} = useAppState();'.length;

const replacement = `const {
    isBoothMode, setIsBoothMode, generatedLyrics, songTitle,
    isMetronomeActive, setIsMetronomeActive, boothBpm, setBoothBpm, handleTapTempo,
    metronomeVolume, setMetronomeVolume, boothDroneActive, setBoothDroneActive,
    isAutoScrollActive, setIsAutoScrollActive
  } = useAppState();`;

content = content.slice(0, oldDestructureStart) + replacement + content.slice(oldDestructureEnd);
fs.writeFileSync('src/components/StudioBooth.tsx', content);

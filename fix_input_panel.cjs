const fs = require('fs');
let content = fs.readFileSync('src/components/InputPanel.tsx', 'utf8');

// Add missing lucide icons
content = content.replace("GitCompare, LayoutDashboard } from 'lucide-react';", "GitCompare, LayoutDashboard, Plus, Check, X, Settings2 } from 'lucide-react';");

// Add missing component imports
const additionalImports = `
import StyleJoystick from './StyleJoystick';
import StudioKnob from './StudioKnob';
import { STYLE_LANES, CRAFT_LAYERS, HEAT_MODIFIERS } from '../services/geminiService';
`;
content = content.replace("import ErrorBoundary from './ErrorBoundary';", "import ErrorBoundary from './ErrorBoundary';" + additionalImports);

// Fix destructured variables
const replaceDestructure = `
    handleDeployToStudio, handleReset,
    songTitle, setSongTitle,
    customStructure, setCustomStructure,
    isUsingJoystick, setIsUsingJoystick, setIsUsingLayers,
    selectedLaneId, setSelectedLaneId,
    selectedCraftId, setSelectedCraftId,
    selectedHeatId, setSelectedHeatId,
    setJoystickBlendDescription, setLyricistPersonality, setActiveProfileId,
    joystickBlendDescription, profiles, handleProfileSelect, activeProfileId,
    isSavingProfile, setIsSavingProfile, lyricistPersonality,
    newProfileName, setNewProfileName, handleSaveNewProfile, handlePersonalityChange,
    injectVocalTags, setInjectVocalTags, handleDetectLyricalDNA, isDetectingLyrics,
    setExtractedProfile
  } = state;
`;
content = content.replace(/\s+handleDeployToStudio,\s+handleReset,[\s\S]*?=\s*state;/m, replaceDestructure);

fs.writeFileSync('src/components/InputPanel.tsx', content);

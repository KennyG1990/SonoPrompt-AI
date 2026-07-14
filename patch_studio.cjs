const fs = require('fs');
let code = fs.readFileSync('src/components/Studio.tsx', 'utf8');

code = code.replace(
  "const [abstractionMode, setAbstractionMode] = useState<'abstract' | 'grounded'>('abstract');",
  "const [abstractionMode, setAbstractionMode] = useState<'abstract' | 'grounded'>('abstract');\n  const [abstractionLevel, setAbstractionLevel] = useState(10);"
);

code = code.replace(
  "const result = await analyzeAndGenerateStudioTrack(songInput, abstractionMode, aiConfig);",
  "const result = await analyzeAndGenerateStudioTrack(songInput, abstractionMode, abstractionLevel, aiConfig);"
);

// Add slider to the studio UI
const sliderUI = `
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-xs text-zinc-400 font-medium whitespace-nowrap">Level: {abstractionLevel}%</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={abstractionLevel}
                      onChange={(e) => setAbstractionLevel(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>`;

// Insert the slider after the select mode
code = code.replace(
  '<option value="grounded">Grounded AI (Concrete)</option>\n                  </select>',
  '<option value="grounded">Grounded AI (Concrete)</option>\n                  </select>\n' + sliderUI
);

fs.writeFileSync('src/components/Studio.tsx', code);

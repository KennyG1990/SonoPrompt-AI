const fs = require('fs');
let code = fs.readFileSync('src/components/AnalyzeResultView.tsx', 'utf8');

code = code.replace(
  "abstractionMode: 'abstract' | 'grounded';\n  setAbstractionMode: (val: 'abstract' | 'grounded') => void;",
  "abstractionMode: 'abstract' | 'grounded';\n  setAbstractionMode: (val: 'abstract' | 'grounded') => void;\n  abstractionLevel: number;\n  setAbstractionLevel: (val: number) => void;"
);

code = code.replace(
  "abstractionMode,\n  setAbstractionMode,\n}: AnalyzeResultViewProps)",
  "abstractionMode,\n  setAbstractionMode,\n  abstractionLevel,\n  setAbstractionLevel,\n}: AnalyzeResultViewProps)"
);

// We should use a regular input type=range for the slider
// Let's add it near the Mode select knob. But StudioKnob is a custom component, we can use an input type=range there or make a custom slider.
// Actually, I can just add a standard input slider in the same rack.
const sliderUI = `
                <div className="flex flex-col gap-1.5 p-2 rounded-xl bg-zinc-900 border border-zinc-800">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-wider">
                    Abstraction ({abstractionLevel}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={abstractionLevel}
                    onChange={(e) => setAbstractionLevel(parseInt(e.target.value))}
                    className="w-full accent-rose-500"
                  />
                </div>
`;

// It's in the grid-cols-4 now. Maybe make it grid-cols-5.
code = code.replace(
  'className="grid grid-cols-4 gap-2 bg-zinc-950/20 p-2 border border-zinc-900 rounded-2xl"',
  'className="grid grid-cols-5 gap-2 bg-zinc-950/20 p-2 border border-zinc-900 rounded-2xl"'
);

code = code.replace(
  'color="rose"\n                />\n              </div>',
  'color="rose"\n                />' + sliderUI + '\n              </div>'
);

fs.writeFileSync('src/components/AnalyzeResultView.tsx', code);

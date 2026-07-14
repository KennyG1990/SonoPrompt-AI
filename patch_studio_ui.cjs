const fs = require('fs');
let code = fs.readFileSync('src/components/Studio.tsx', 'utf8');

const targetBtn = `<button
                  onClick={handleAutoGenerate}`;

const newUI = `<div className="flex items-center gap-2">
                  <select 
                    value={abstractionMode}
                    onChange={(e) => setAbstractionMode(e.target.value as 'abstract' | 'grounded')}
                    className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-medium text-zinc-300 outline-none focus:border-indigo-500/50"
                  >
                    <option value="abstract">Abstract AI (Metaphorical)</option>
                    <option value="grounded">Grounded AI (Concrete)</option>
                  </select>
                  <button
                    onClick={handleAutoGenerate}`;

code = code.replace(targetBtn, newUI);

const closingBtn = `Analyze & Generate
                </button>`;

const newClosingBtn = `Analyze & Generate
                </button>
                </div>`;

code = code.replace(closingBtn, newClosingBtn);

fs.writeFileSync('src/components/Studio.tsx', code);

const fs = require('fs');
let code = fs.readFileSync('src/components/AnalyzeResultView.tsx', 'utf8');

code = code.replace(
  'className="grid grid-cols-3 gap-2',
  'className="grid grid-cols-4 gap-2'
);

const newKnob = `                <StudioKnob
                  label="Mode"
                  value={abstractionMode}
                  onChange={(val) => setAbstractionMode(val as 'abstract' | 'grounded')}
                  options={[
                    { value: 'abstract', label: 'Abstract' },
                    { value: 'grounded', label: 'Grounded' }
                  ]}
                  color="rose"
                />
              </div>`;

code = code.replace(
  'color="emerald"\n                />\n              </div>',
  `color="emerald"\n                />\n${newKnob}`
);

fs.writeFileSync('src/components/AnalyzeResultView.tsx', code);

const fs = require('fs');
let code = fs.readFileSync('src/services/generation.ts', 'utf8');

code = code.replace(
  "Instead, use the abstract patterns provided.",
  "Instead, write a grounded, concrete story based on the provided DE-IDENTIFIED DNA."
);

code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);
code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);
code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);
code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);
code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);
code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);

code = code.replace(
  "The THEME and EMOTION of these new lyrics MUST be based entirely on the abstracted patterns above.",
  "The THEME and EMOTION of these new lyrics MUST be based entirely on the de-identified DNA above. Use highly concrete, tangible nouns and physical actions. Avoid abstract poetry."
);

fs.writeFileSync('src/services/generation.ts', code);

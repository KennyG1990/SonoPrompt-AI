const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const renderInputSelector = \([\s\S]*? \};/m;
const renderStr = content.match(regex);

if (renderStr) {
  content = content.replace(renderStr[0], '');
}

content = content.replace(
  /\{renderInputSelector\(\s*"Song \(Upload or Link\)", analyzeSong, analyzeInputType, setAnalyzeInputType, analyzeLink, setAnalyzeLink,\s*getRootPropsAnalyze, getInputPropsAnalyze, isDragActiveAnalyze, \(\) => setAnalyzeSong\(null\)\s*\)\}/,
  `<InputSelector
                  label="Song (Upload or Link)"
                  song={analyzeSong}
                  inputType={analyzeInputType}
                  setInputType={setAnalyzeInputType}
                  linkValue={analyzeLink}
                  setLinkValue={setAnalyzeLink}
                  getRootProps={getRootPropsAnalyze}
                  getInputProps={getInputPropsAnalyze}
                  isDragActive={isDragActiveAnalyze}
                  onRemoveFile={() => setAnalyzeSong(null)}
                />`
);

fs.writeFileSync('src/App.tsx', content);

const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(/Readable\.fromWeb\(pipedStreamRes\.body\)\.pipe\(res\);/, 'Readable.fromWeb(pipedStreamRes.body as any).pipe(res);');

fs.writeFileSync('server.ts', content);

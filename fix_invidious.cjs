const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(/      \/\/ Attempt 6: Invidious Proxying\n      const { data: info, instance } = await getInvidiousInfo\(videoId\);[\s\S]*?throw new Error\('Failed to fetch audio stream from all possible sources. \\\\nLogs:\\\\n' \+ downloadErrors.join\('\\\\n'\)\);/, `      // Attempt 6: Invidious Proxying
      try {
        const { data: info, instance } = await getInvidiousInfo(videoId);
        
        const audioStreams = info.adaptiveFormats?.filter((f: any) => f.type.startsWith('audio/')) || [];
        if (!audioStreams.length) {
          throw new Error('No audio streams found for this video');
        }

        // Prefer m4a (audio/mp4) as it's highly compatible, then webm
        let bestAudio = audioStreams.find((s: any) => s.type.includes('audio/mp4'));
        if (!bestAudio) {
          bestAudio = audioStreams[0];
        }

        // Try local proxying via Invidious instance (bypasses our datacenter IP block)
        const streamUrl = \`\${instance}/latest_version?id=\${videoId}&itag=\${bestAudio.itag}&local=true\`;
        
        const streamRes = await fetch(streamUrl);
        if (streamRes.ok && streamRes.body) {
          const title = (info.title || 'audio').replace(/[^\\w\\s-]/gi, '_');
          const extension = bestAudio.type.includes('mp4') ? 'm4a' : 'webm';
          res.header('Content-Disposition', \`attachment; filename="\${title}.\${extension}"\`);
          res.header('Content-Type', bestAudio.type.split(';')[0]);
          
          if (typeof Readable.fromWeb === 'function') {
            Readable.fromWeb(streamRes.body as any).pipe(res);
          } else {
            const arrayBuffer = await streamRes.arrayBuffer();
            res.send(Buffer.from(arrayBuffer));
          }
          return;
        }

        // Fallback: Direct Fetch (Likely to fail with 403 in many regions, but worth a try as last resort)
        const directUrl = bestAudio.url.startsWith('http') ? bestAudio.url : \`\${instance}\${bestAudio.url}\`;
        const directRes = await fetch(directUrl);
        if (directRes.ok && directRes.body) {
          if (typeof Readable.fromWeb === 'function') {
            Readable.fromWeb(directRes.body as any).pipe(res);
          } else {
            const arrayBuffer = await directRes.arrayBuffer();
            res.send(Buffer.from(arrayBuffer));
          }
          return;
        }
      } catch (err: any) {
        console.warn('Invidious fallback failed', err.message);
        downloadErrors.push('Invidious Error: ' + err.message);
      }

      throw new Error('Failed to fetch audio stream from all possible sources. \\nLogs:\\n' + downloadErrors.join('\\n'));`);

fs.writeFileSync('server.ts', content);


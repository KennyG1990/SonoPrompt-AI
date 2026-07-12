const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

// We can replace the try blocks in the download function.
content = content.replace(/try {\n\s*const pipedInfo = await getPipedAudio\(videoId\);[\s\S]*?} catch \(err\) {\n\s*console\.warn\('Piped fallback triggered'\);\n\s*}/, `try {
        const pipedInfo = await getPipedAudio(videoId);
        if (pipedInfo && pipedInfo.url) {
          const pipedStreamRes = await fetch(pipedInfo.url, { 
             headers: { 
               'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
               'Range': 'bytes=0-' 
             }
          });
          if (pipedStreamRes.ok && pipedStreamRes.body) {
            const ext = pipedInfo.mimeType.includes('mpeg') ? 'mp3' : (pipedInfo.mimeType.includes('opus') ? 'webm' : 'm4a');
            res.header('Content-Type', pipedInfo.mimeType || 'audio/mpeg');
            res.header('Content-Disposition', \`attachment; filename="\${safeTitle}.\${ext}"\`);
            
            if (typeof Readable.fromWeb === 'function') {
              Readable.fromWeb(pipedStreamRes.body).pipe(res);
            } else {
              const arrayBuffer = await pipedStreamRes.arrayBuffer();
              res.send(Buffer.from(arrayBuffer));
            }
            return;
          } else {
            downloadErrors.push(\`Piped fallback HTTP \${pipedStreamRes.status}\`);
          }
        } else {
            downloadErrors.push('Piped Audio returned no valid URL');
        }
      } catch (err: any) {
        console.warn('Piped fallback triggered', err.message);
        downloadErrors.push('Piped Audio Error: ' + err.message);
      }`);

content = content.replace(/let title = videoId;/g, 'const downloadErrors: string[] = [];\n      let title = videoId;');

content = content.replace(/} catch \(err\) {\n\s*\/\/ Quietly fallback\n\s*}/g, `} catch (err: any) {
        downloadErrors.push('Attempt failed: ' + (err.message || 'Unknown error'));
      }`);

content = content.replace(/} catch \(err: any\) {\n\s*if \(err.message\?\.includes\('Sign in'\) \|\| err.message\?\.includes\('LOGIN_REQUIRED'\)\) {[\s\S]*?console\.warn\('@distube\/ytdl-core fallback engaged\.'\);\n\s*}\n\s*}/, `} catch (err: any) {
        if (err.message?.includes('Sign in') || err.message?.includes('LOGIN_REQUIRED')) {
           downloadErrors.push('ytdl-core: Login Required (Datacenter IP Blocked)');
        } else {
           console.warn('@distube/ytdl-core fallback engaged.', err.message);
           downloadErrors.push('ytdl-core Error: ' + err.message);
        }
      }`);

content = content.replace(/} catch \(err\) {\n\s*console\.warn\('play-dl failed, falling back to Invidious', err\);\n\s*}/, `} catch (err: any) {
        console.warn('play-dl failed, falling back to Invidious', err.message);
        downloadErrors.push('play-dl Error: ' + err.message);
      }`);

content = content.replace(/throw new Error\('Failed to fetch audio stream from all possible Sources'\);/, `throw new Error('Failed to fetch audio stream from all possible sources. \\nLogs:\\n' + downloadErrors.join('\\n'));`);

fs.writeFileSync('server.ts', content);


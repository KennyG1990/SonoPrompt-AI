function extractJson(text: string): string {
  if (!text) return "";
  
  const blocks = Array.from(text.matchAll(/```(?:json)?\s*([\s\S]*?)\s*```/ig));
  if (blocks.length > 0) {
    for (const block of blocks.reverse()) {
      const content = block[1].trim();
      if (content.startsWith('{') && content.endsWith('}')) return content;
    }
    return blocks[blocks.length - 1][1].trim();
  }
  
  let start = text.indexOf('{');
  let end = text.lastIndexOf('}');
  
  if (start !== -1 && end !== -1 && end > start) {
    const candidates = [];
    let searchStart = 0;
    while ((searchStart = text.indexOf('{', searchStart)) !== -1) {
      let searchEnd = text.lastIndexOf('}');
      while (searchEnd > searchStart) {
        candidates.push(text.substring(searchStart, searchEnd + 1));
        searchEnd = text.lastIndexOf('}', searchEnd - 1);
      }
      searchStart++;
    }
    
    for (const candidate of candidates) {
      try {
        JSON.parse(candidate);
        return candidate;
      } catch (e) {
        // continue
      }
    }
    return text.substring(start, end + 1);
  }
  return text;
}

const input = `[
  { "label": "Verse 1", "text": "Hello" }
]`;

console.log(extractJson(input));

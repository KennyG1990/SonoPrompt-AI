const fs = require('fs');
const text = fs.readFileSync('vicinity_EF.txt', 'utf8');

// Find all matches for "us =" or "function us" or similar in vicinity_EF.txt
const matches = [];
let idx = 0;
while ((idx = text.indexOf('us', idx)) !== -1) {
  // Let's print the match context if it looks like a variable/function definition
  const sub = text.slice(Math.max(0, idx - 50), Math.min(text.length, idx + 150));
  if (sub.includes('=') || sub.includes('function')) {
    matches.push({ index: idx, context: sub });
  }
  idx += 2;
}

console.log(`Found ${matches.length} matches for 'us' with assignment/function context:`);
matches.forEach((m, i) => {
  console.log(`\nMatch ${i + 1} at index ${m.index}:`);
  console.log(m.context);
});

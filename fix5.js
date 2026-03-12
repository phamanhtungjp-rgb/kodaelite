const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

// The tricky part was that useState might span multiple lines or have different spacing
// Let's use Regex for reliable replacement

data = data.replace(
  /useState<\s*\{\s*name:\s*string;\s*persona:\s*string;\s*welcomeMsg:\s*string;\s*autoReply:\s*boolean;\s*channels:\s*Record<string,\s*boolean>\s*\}\s*>/,
  "useState<{ name: string; persona: string; welcomeMsg: string; autoReply: boolean; channels: Record<string, boolean>; telegramToken?: string }>"
);

fs.writeFileSync(file, data);
console.log("Fixed via fix5.js");

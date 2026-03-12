const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

// Replace the interface definition using a regex that accounts for newlines and spaces
data = data.replace(
  /useState<\s*\{\s*name:\s*string;\s*persona:\s*string;\s*welcomeMsg:\s*string;\s*autoReply:\s*boolean;\s*channels:\s*Record<string,\s*boolean>\s*\}\s*>\s*\(\{/m,
  "useState<{ name: string; persona: string; welcomeMsg: string; autoReply: boolean; channels: Record<string, boolean>; telegramToken?: string }>({"
);

fs.writeFileSync(file, data);
console.log("Fixed via fix7.js");

const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

// Fix: the client code does (b.channels || []).forEach(...)
// but channels from API can be an object {} or an array []
// Replace the channel parsing block
const target = `          const chMap: Record<string, boolean> = { telegram: false, zalo: false, webchat: false };
          (b.channels || []).forEach((c: string) => { chMap[c] = true; });`;

const replacement = `          const chMap: Record<string, boolean> = { telegram: false, zalo: false, webchat: false };
          const ch = b.channels || [];
          if (Array.isArray(ch)) { ch.forEach((c: string) => { chMap[c] = true; }); }
          else if (typeof ch === "object") { Object.keys(ch).forEach(k => { if (ch[k]) chMap[k] = true; }); }`;

if (!data.includes(target)) {
  console.error("Target not found! Trying simpler match...");
  // Try to find just the forEach line
  data = data.replace(
    '(b.channels || []).forEach((c: string) => { chMap[c] = true; });',
    'const ch = b.channels || []; if (Array.isArray(ch)) { ch.forEach((c: string) => { chMap[c] = true; }); } else if (typeof ch === "object") { Object.keys(ch).forEach(k => { if ((ch as any)[k]) chMap[k] = true; }); }'
  );
} else {
  data = data.replace(target, replacement);
}

fs.writeFileSync(file, data);
console.log("=== Client channel parsing fixed ===");

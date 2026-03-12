const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

data = data.replace(
  'const [form, setForm] = useState<{ name: string; persona: string; welcomeMsg: string; autoReply: boolean; channels: Record<string, boolean> }>({',
  'const [form, setForm] = useState<{ name: string; persona: string; welcomeMsg: string; autoReply: boolean; channels: Record<string, boolean>; telegramToken?: string }>({'
);

data = data.replace(
  'setForm({ name: b.name, persona: b.persona || "", welcomeMsg: b.welcomeMsg || "", autoReply: b.autoReply !== false, channels: chMap });',
  'setForm({ name: b.name, persona: b.persona || "", welcomeMsg: b.welcomeMsg || "", autoReply: b.autoReply !== false, channels: chMap, telegramToken: b.telegramToken || "" });'
);

data = data.replace(
  'body: JSON.stringify({ name: form.name, persona: form.persona, welcomeMsg: form.welcomeMsg, channels: JSON.stringify(channels), autoReply: form.autoReply })',
  'body: JSON.stringify({ name: form.name, persona: form.persona, welcomeMsg: form.welcomeMsg, channels: JSON.stringify(channels), autoReply: form.autoReply, telegramToken: form.telegramToken })'
);

fs.writeFileSync(file, data);
console.log("Fixed via fix4.js");

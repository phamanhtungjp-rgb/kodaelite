const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

const target1 = 'const [form, setForm] = useState({ name: "", persona: "", welcomeMsg: "", autoReply: true, channels: { telegram: false, zalo: false, webchat: false } as Record<string, boolean> });';
const replace1 = 'const [form, setForm] = useState({ name: "", persona: "", welcomeMsg: "", autoReply: true, channels: { telegram: false, zalo: false, webchat: false } as Record<string, boolean>, telegramToken: "" });';

data = data.replace(target1, replace1);

// We also need to fix where we tried to extract telegram token
const target2 = 'telegramToken: b.telegramToken || "" });';
const replace2 = 'telegramToken: (b as any).telegramToken || "" });';
data = data.replace(target2, replace2);

fs.writeFileSync(file, data);
console.log("Fixed via fix9.js");

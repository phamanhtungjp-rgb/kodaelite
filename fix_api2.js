const fs = require('fs');
const file = '/opt/kodabot/src/app/api/bot/route.ts';
let data = fs.readFileSync(file, 'utf8');

const targetStr = 'telegramToken: b.telegramToken,';
const newStr = 'telegramToken: (b as any).telegramToken,';

data = data.replace(targetStr, newStr);
fs.writeFileSync(file, data);
console.log("Fixed via fix_api2.js");

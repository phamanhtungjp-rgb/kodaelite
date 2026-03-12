const fs = require('fs');
const file = '/opt/kodabot/src/app/api/bot/route.ts';
let data = fs.readFileSync(file, 'utf8');

const targetStr = 'welcomeMsg: b.welcomeMsg, channels: JSON.parse(b.channels),';
const newStr = 'welcomeMsg: b.welcomeMsg, channels: (function(){ try { return JSON.parse(b.channels || "{}"); } catch(e) { return {}; } })(),';

// The earlier replacement might mean the target string looks different now, let's fix that.
// First replacement was: welcomeMsg: b.welcomeMsg, channels: JSON.parse(b.channels), \n telegramToken...
// We can just use string replace carefully

data = data.replace(
  'welcomeMsg: b.welcomeMsg, channels: JSON.parse(b.channels),',
  'welcomeMsg: b.welcomeMsg, channels: (function(){ try { return typeof b.channels === "string" ? JSON.parse(b.channels) : (b.channels || {}); } catch(e) { return {}; } })(),'
);

fs.writeFileSync(file, data);
console.log("Fixed via fix_api3.js");

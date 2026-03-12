const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

const s = data.indexOf('const [form, setForm] = useState<{');
if (s !== -1) {
  const e = data.indexOf('}>({', s);
  if (e !== -1) {
    const origType = data.substring(s, e + 1);
    const splitIndex = origType.lastIndexOf('>');
    const newType = origType.substring(0, splitIndex) + '; telegramToken?: string }>';
    data = data.substring(0, s) + newType + data.substring(e + 1);
    fs.writeFileSync(file, data);
    console.log("Fixed via fix8.js");
  } else {
    console.log("Could not find end of type definition.");
  }
} else {
  console.log("Could not find useState declaration.");
}

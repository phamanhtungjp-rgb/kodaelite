const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

let parts = data.split('const [form, setForm] = useState<{');
if (parts.length > 1) {
  let innerParts = parts[1].split('}>({');
  let typeDef = innerParts[0]; 
  
  if (!typeDef.includes('telegramToken')) {
     let newTypeDef = typeDef.trim() + '; telegramToken?: string ';
     data = parts[0] + 'const [form, setForm] = useState<{' + newTypeDef + '}>({' + innerParts.slice(1).join('}>({');
     fs.writeFileSync(file, data);
     console.log("Successfully injected telegramToken into type definition.");
  } else {
     console.log("telegramToken already exists in type definition.");
  }
} else {
  console.log("Could not find useState hook type definition.");
}


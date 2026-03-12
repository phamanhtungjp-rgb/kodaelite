const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

// Replace typeof window checks with empty string (will be filled client-side via state)
// First, add an origin state after the embedCode state
data = data.replace(
  'const [embedCode, setEmbedCode] = useState("");',
  'const [embedCode, setEmbedCode] = useState("");\n  const [origin, setOrigin] = useState("");'
);

// Add useEffect to set origin on client
data = data.replace(
  'useEffect(() => {',
  'useEffect(() => { setOrigin(window.location.origin); }, []);\n  useEffect(() => {'
);

// Replace all typeof window checks in JSX with origin state
data = data.replaceAll(
  "${typeof window !== 'undefined' ? window.location.origin : ''}",
  "${origin}"
);

fs.writeFileSync(file, data);
console.log("=== Hydration fix applied ===");

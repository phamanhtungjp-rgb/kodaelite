const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

// Move Section and Label BEFORE the component function
// Find the current inline definitions and remove them
const sectionDef = `  const Section = ({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) => (
    <div style={{ marginBottom: "20px", padding: "20px", borderRadius: "12px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <h3 style={{ margin: "0 0 14px", fontSize: "0.78rem", color: "#888", letterSpacing: "0.05em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "8px" }}>{icon} {title}</h3>
      {children}
    </div>
  );
  const Label = ({ text }: { text: string }) => <label style={{ fontSize: "0.7rem", color: "#777", marginBottom: "6px", display: "block" }}>{text}</label>;`;

data = data.replace(sectionDef, '');

// Now add them BEFORE the export default function
const exportTarget = 'export default function ConfigPage() {';

const outsideComponents = `const Section = ({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) => (
  <div style={{ marginBottom: "20px", padding: "20px", borderRadius: "12px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
    <h3 style={{ margin: "0 0 14px", fontSize: "0.78rem", color: "#888", letterSpacing: "0.05em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "8px" }}>{icon} {title}</h3>
    {children}
  </div>
);
const Label = ({ text }: { text: string }) => <label style={{ fontSize: "0.7rem", color: "#777", marginBottom: "6px", display: "block" }}>{text}</label>;

const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#E0E0E0", fontSize: "0.82rem", outline: "none", fontFamily: "inherit", boxSizing: "border-box" as const };

export default function ConfigPage() {`;

data = data.replace(exportTarget, outsideComponents);

// Also remove the inline inputStyle since we moved it outside
const inlineInputStyle = `  const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#E0E0E0", fontSize: "0.82rem", outline: "none", fontFamily: "inherit", boxSizing: "border-box" as const };`;
data = data.replace(inlineInputStyle, '');

fs.writeFileSync(file, data);
console.log("=== Focus fix applied ===");

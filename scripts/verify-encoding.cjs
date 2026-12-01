/* Verify encoding of dashboard.html */
const fs = require("fs");
const path = require("path");

const filePath = path.join(process.cwd(), "public", "dashboard.html");
const content = fs.readFileSync(filePath, "utf8");

// Check for the specific encoding issue - the "³" character that appears with UTF-8 read as Latin-1
// The problematic byte pattern would be around 0xB3 (179 decimal) which in Latin-1 gives "³"
// In UTF-8, the character "í" is encoded as 0xC3 0xAD, so if read as Latin-1 the 0xC3 becomes "³"

const bytes = Buffer.from(content, "utf8");
let hasIssue = false;

for (let i = 0; i < bytes.length - 1; i++) {
  // Look for the pattern 0xC3 0xAD which is "í" in UTF-8
  // If 0xC3 appears alone or with wrong following byte, it could be an encoding issue
  if (bytes[i] === 0xC3 && bytes[i + 1] !== 0xAD) {
    // Check if this 0xC3 is part of a valid UTF-8 sequence
    // 0xC3 should be followed by a byte in range 0x80-0xBF
    if (bytes[i + 1] < 0x80 || bytes[i + 1] > 0xBF) {
      console.log("Potential encoding issue at offset " + i + ": byte 0xC3 followed by 0x" + bytes[i + 1].toString(16));
      hasIssue = true;
    }
  }
}

// Also check specifically for the "³" character issue - looking for 0xB3 standalone
for (let i = 0; i < bytes.length; i++) {
  if (bytes[i] === 0xB3) {
    console.log("Found 0xB3 (latin-1 superscript ³) at offset " + i);
    hasIssue = true;
  }
}

if (!hasIssue) {
  console.log("Encoding looks OK - no obvious UTF-8/Latin-1 issues found");
} else {
  console.log("Encoding issues detected - may need fixing");
}

// Show a snippet around "Configuraci" to see the actual bytes
const configIdx = content.indexOf("Configuraci");
if (configIdx >= 0) {
  const snippet = content.substring(configIdx, configIdx + 20);
  const configBytes = Buffer.from(snippet, "utf8");
  console.log("\nSnippet around Configuraci: " + JSON.stringify(snippet));
  console.log("Bytes: [" + configBytes.map(b => "0x" + b.toString(16)).join(", ") + "]");
}
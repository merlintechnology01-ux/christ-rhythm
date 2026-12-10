// Run with Node.js: node scripts/validate-and-preview.js
// Validates the combined JSON file without publishing anything.
const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "..", "data", "all_songs.json");
const songs = JSON.parse(fs.readFileSync(file, "utf8"));
const expected = { ta: 500, hi: 500, ml: 500, te: 500 };
const counts = {};

for (const song of songs) {
  if (!song.id || !song.language_code) throw new Error("A record is missing id/language_code");
  counts[song.language_code] = (counts[song.language_code] || 0) + 1;
}

for (const [code, count] of Object.entries(expected)) {
  if (counts[code] !== count) throw new Error(`${code}: expected ${count}, got ${counts[code] || 0}`);
}

console.log("Valid template:", songs.length, "records");
console.log(counts);
console.log("Blank titles/lyrics are intentional. Add authorized content before import.");

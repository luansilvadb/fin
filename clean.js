const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach((file) => {
    let filepath = path.join(dir, file);
    if (fs.statSync(filepath).isDirectory()) {
      walk(filepath, callback);
    } else if (filepath.endsWith('.vue')) {
      callback(filepath);
    }
  });
}

const tokensToRemove = [
  'bg-dark-gradient',
  'bg-dark',
  'text-white',
  'bg-grey-10',
  'bg-grey-9',
  'dark',
  'shadow-24',
  'shadow-4',
  'shadow-8',
  'shadow-10',
  'shadow-2',
];

walk(path.join(__dirname, 'src'), (filepath) => {
  let content = fs.readFileSync(filepath, 'utf8');
  let original = content;

  tokensToRemove.forEach((token) => {
    // Matches the token as a whole word, optionally followed by space
    const regex = new RegExp(`\\b${token}\\b\\s*`, 'g');
    content = content.replace(regex, '');
  });

  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Cleaned: ${filepath}`);
  }
});

const fs = require('fs');
const path = require('path');

// Read the generated JS file
const jsContent = fs.readFileSync(path.join(__dirname, '../dist/ui.js'), 'utf8');

// Read the CSS file
const cssContent = fs.readFileSync(path.join(__dirname, '../src/ui/styles.css'), 'utf8');

// Create the HTML file with embedded JS and CSS
const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
${cssContent}
  </style>
</head>
<body>
  <div id="app"></div>
  <script>
${jsContent}
  </script>
</body>
</html>`;

// Write the final HTML file
fs.writeFileSync(path.join(__dirname, '../dist/ui.html'), htmlContent);
console.log('✅ UI built successfully!');

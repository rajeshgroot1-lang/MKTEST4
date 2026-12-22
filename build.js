const fs = require('fs');
const path = require('path');

const sourceDirectory = __dirname;
const outputDirectory = path.join(sourceDirectory, 'dist');
const imagesDirectory = path.join(sourceDirectory, 'images');
const includedExtensions = new Set(['.html', '.css', '.js', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico']);
const excludedDirectories = new Set(['.git', 'node_modules', 'dist']);

const imagesDirectoryExists = fs.existsSync(imagesDirectory) && fs.statSync(imagesDirectory).isDirectory();
const sourceImages = imagesDirectoryExists
  ? fs.readdirSync(imagesDirectory).filter((entry) => includedExtensions.has(path.extname(entry).toLowerCase()))
  : [];

if (!imagesDirectoryExists) {
  console.warn('WARNING: images/ directory is missing from the deployed project source.');
  console.warn('Upload or commit the images/ folder to the repository and redeploy.');
} else if (sourceImages.length === 0) {
  console.warn('WARNING: images/ directory contains no supported image assets.');
}

fs.rmSync(outputDirectory, { recursive: true, force: true });
fs.mkdirSync(outputDirectory, { recursive: true });

for (const entry of fs.readdirSync(sourceDirectory, { withFileTypes: true })) {
  if (entry.isDirectory()) {
    if (!excludedDirectories.has(entry.name)) {
      copyDirectory(path.join(sourceDirectory, entry.name), path.join(outputDirectory, entry.name));
    }
  } else if (includedExtensions.has(path.extname(entry.name).toLowerCase())) {
    fs.copyFileSync(path.join(sourceDirectory, entry.name), path.join(outputDirectory, entry.name));
  }
}

function copyDirectory(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      if (!excludedDirectories.has(entry.name)) copyDirectory(sourcePath, destinationPath);
    } else if (includedExtensions.has(path.extname(entry.name).toLowerCase())) {
      fs.copyFileSync(sourcePath, destinationPath);
    }
  }
}

console.log(`Static site built in dist/ (${sourceImages.length} images found in source).`);

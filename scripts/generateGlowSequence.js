const fs = require('fs');
const path = require('path');

const FRAMES_DIR = path.join(__dirname, '../public/frames');
const NUM_FRAMES = 60;

// Create directory if it doesn't exist
if (!fs.existsSync(FRAMES_DIR)) {
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
}

// Function to generate an SVG frame
function generateSVGFrame(frameIndex) {
  // We'll create a smooth animation of an abstract glowing shape
  // shifting and rotating over 60 frames
  const progress = frameIndex / NUM_FRAMES;
  const angle = progress * Math.PI * 2;
  
  // Calculate dynamic properties
  const cx = 400 + Math.sin(angle) * 100;
  const cy = 300 + Math.cos(angle * 2) * 50;
  const rx = 150 + Math.sin(angle * 3) * 50;
  const ry = 150 + Math.cos(angle) * 50;
  const rotation = progress * 360;

  // Modern minimalist gradient
  const svg = `
    <svg width="800" height="600" viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.8" />
          <stop offset="50%" stop-color="#8a2be2" stop-opacity="0.3" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="#000000" />
      <g transform="rotate(${rotation} 400 300)">
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#glow)" />
      </g>
    </svg>
  `;
  return svg.trim();
}

console.log('Generating image sequence frames...');
for (let i = 1; i <= NUM_FRAMES; i++) {
  const svgContent = generateSVGFrame(i);
  // Using .svg extension directly. It is perfectly fine for Canvas or Img tag!
  const filePath = path.join(FRAMES_DIR, `frame_${i.toString().padStart(4, '0')}.svg`);
  fs.writeFileSync(filePath, svgContent);
}

console.log(`Successfully generated ${NUM_FRAMES} frames in public/frames`);

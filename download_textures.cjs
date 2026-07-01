const https = require('https');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/26.1.2/assets/minecraft/textures/block/';
const TARGET_DIR = path.join(__dirname, 'public', 'textures');

const textures = [
  'grass_block_top.png',
  'grass_block_side.png',
  'dirt.png',
  'stone.png',
  'oak_log.png',
  'oak_log_top.png',
  'oak_leaves.png',
  'glass.png',
  'gold_block.png',
  'sand.png',
  'snow.png',
  'cactus_side.png',
  'cactus_top.png',
  'water_still.png'
];

if (!fs.existsSync(TARGET_DIR)) {
  fs.mkdirSync(TARGET_DIR, { recursive: true });
}

function downloadFile(fileUrl, outputPath) {
  return new Promise((resolve, reject) => {
    https.get(fileUrl, (res) => {
      if (res.statusCode === 200) {
        const fileStream = fs.createWriteStream(outputPath);
        res.pipe(fileStream);
        fileStream.on('finish', () => {
          fileStream.close();
          resolve();
        });
      } else {
        reject(new Error(`Failed to download ${fileUrl}: ${res.statusCode}`));
      }
    }).on('error', (err) => {
      reject(err);
    });
  });
}

async function run() {
  for (const t of textures) {
    try {
      console.log(`Downloading ${t}...`);
      await downloadFile(`${BASE_URL}${t}`, path.join(TARGET_DIR, t));
    } catch (e) {
      console.error(e.message);
    }
  }
  console.log('Done!');
}

run();

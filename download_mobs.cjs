const https = require('https');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/26.1.2/assets/minecraft/textures/entity/';
const TARGET_DIR = path.join(__dirname, 'public', 'textures', 'entity');

const textureFiles = [
  'pig/pig.png',
  'creeper/creeper.png',
  'zombie/zombie.png'
];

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
  for (const f of textureFiles) {
    const outputFilePath = path.join(TARGET_DIR, f);
    const dir = path.dirname(outputFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    try {
      console.log(`Downloading ${f}...`);
      await downloadFile(`${BASE_URL}${f}`, outputFilePath);
    } catch (e) {
      console.error(e.message);
    }
  }
  console.log('Done!');
}

run();


const fs = require('fs');
const jsQR = require('jsqr');
const data = new Uint8ClampedArray(fs.readFileSync('scripts/qr.raw'));
const code = jsQR(data, 900, 900);
if (!code) { console.log('DECODE: FAILED'); process.exit(1); }
console.log('DECODE: OK');
console.log('payload:', code.data);

const qrcode = require('qrcode-terminal');
const url = 'exp://192.168.0.4:8081';
console.log('\n  Scan with Expo Go on your phone:\n');
qrcode.generate(url, { small: false });
console.log('\n  URL: ' + url);
console.log('  (Phone must be on the same Wi-Fi as this PC)\n');

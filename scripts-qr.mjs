import QRCode from 'qrcode';
await QRCode.toFile('/tmp/qr-vd.png', 'https://visualdrive.co.uk', {
  width: 1000,
  margin: 1,
  color: { dark: '#1e3a8a', light: '#00000000' },
  errorCorrectionLevel: 'H'
});
await QRCode.toFile('/tmp/qr-vd-white.png', 'https://visualdrive.co.uk', {
  width: 1000,
  margin: 1,
  color: { dark: '#FFFFFF', light: '#00000000' },
  errorCorrectionLevel: 'H'
});
console.log('done');

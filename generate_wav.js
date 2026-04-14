// 生成 1kHz 正弦波 WAV 文件
const fs = require('fs');
const path = require('path');

const sampleRate = 44100;
const duration = 0.3; // 0.3秒
const frequency = 1000; // 1kHz
const numChannels = 1;
const bitsPerSample = 16;
const numSamples = Math.floor(sampleRate * duration);

const dataSize = numSamples * numChannels * (bitsPerSample / 8);
const fileSize = 44 + dataSize;

// WAV header
const buffer = Buffer.alloc(fileSize);
let offset = 0;

// RIFF header
buffer.write('RIFF', offset); offset += 4;
buffer.writeUInt32LE(fileSize - 8, offset); offset += 4;
buffer.write('WAVE', offset); offset += 4;

// fmt chunk
buffer.write('fmt ', offset); offset += 4;
buffer.writeUInt32LE(16, offset); offset += 4; // chunk size
buffer.writeUInt16LE(1, offset); offset += 2;  // PCM
buffer.writeUInt16LE(numChannels, offset); offset += 2;
buffer.writeUInt32LE(sampleRate, offset); offset += 4;
buffer.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), offset); offset += 4; // byte rate
buffer.writeUInt16LE(numChannels * (bitsPerSample / 8), offset); offset += 2; // block align
buffer.writeUInt16LE(bitsPerSample, offset); offset += 2;

// data chunk
buffer.write('data', offset); offset += 4;
buffer.writeUInt32LE(dataSize, offset); offset += 4;

// Generate sine wave with fade in/out (避免click噪声)
const fadeLen = Math.floor(sampleRate * 0.01); // 10ms fade
for (let i = 0; i < numSamples; i++) {
  let amplitude = 0.6;
  // Fade in
  if (i < fadeLen) amplitude *= i / fadeLen;
  // Fade out
  if (i > numSamples - fadeLen) amplitude *= (numSamples - i) / fadeLen;

  const sample = Math.sin(2 * Math.PI * frequency * i / sampleRate) * amplitude;
  const intSample = Math.max(-32768, Math.min(32767, Math.round(sample * 32767)));
  buffer.writeInt16LE(intSample, offset);
  offset += 2;
}

const outputPath = 'e:\\oldsystem\\health-miniapp\\static\\audio\\ping.wav';
fs.writeFileSync(outputPath, buffer);
console.log('WAV file generated:', outputPath);
console.log('File size:', fs.statSync(outputPath).size, 'bytes');

const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('ts', 'tsx', 'js', 'jsx', 'json', 'native.ts', 'native.tsx');

module.exports = config;

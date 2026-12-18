// Live Mapbox tests run in plain Node (real fetch) instead of the jest-expo preset,
// which replaces fetch with Expo's native implementation.
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/live/**/*.test.ts'],
  transform: { '\\.[jt]sx?$': ['babel-jest', { presets: [require.resolve('babel-preset-expo', { paths: [require.resolve('expo/package.json')] })] }] },
};

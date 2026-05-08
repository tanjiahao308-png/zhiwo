module.exports = {
  preset: 'react-native',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@zhiwo/shared$': '<rootDir>/../../packages/shared/src',
    '^@zhiwo/shared/(.*)$': '<rootDir>/../../packages/shared/src/$1'
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js']
};

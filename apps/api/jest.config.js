/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  moduleNameMapper: {
    '^@zhiwo/shared$': '<rootDir>/../../packages/shared/src',
    '^@zhiwo/shared/(.*)$': '<rootDir>/../../packages/shared/src/$1'
  }
};

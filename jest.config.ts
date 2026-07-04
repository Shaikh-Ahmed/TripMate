const config = {
  projects: [
    {
      displayName: "node",
      testEnvironment: "node",
      testMatch: ["<rootDir>/src/__tests__/*.test.ts"],
      transform: { "^.+\\.ts$": ["ts-jest", {}] },
    },
    {
      displayName: "jsdom",
      testEnvironment: "jsdom",
      testMatch: ["<rootDir>/src/__tests__/*.test.tsx"],
      setupFilesAfterEnv: ["@testing-library/jest-dom"],
      transform: { "^.+\\.tsx?$": ["ts-jest", { tsconfig: { jsx: "react-jsx" } }] },
    },
  ],
};
export default config;

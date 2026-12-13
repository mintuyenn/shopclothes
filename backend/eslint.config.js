export default [
  {
    ignores: ["node_modules/**"],
  },
  {
    files: ["src/**/*.js", "tests/**/*.js"],
    rules: {
      "no-constant-binary-expression": "error",
      "no-dupe-keys": "error",
      "no-unreachable": "error",
    },
  },
];

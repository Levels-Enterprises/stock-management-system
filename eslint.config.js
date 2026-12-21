import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["node_modules/"] },
  js.configs.recommended,
  {
    files: ["site/js/**/*.js"],
    languageOptions: { sourceType: "module", globals: globals.browser },
    rules: {
      "no-restricted-properties": ["error",
        { property: "innerHTML", message: "Build elements with h() from dom.js." },
        { property: "outerHTML", message: "Build elements with h() from dom.js." }],
      "no-restricted-syntax": ["error", { selector: "CallExpression[callee.property.name='insertAdjacentHTML']", message: "Build elements with h() from dom.js." }],
      "no-eval": "error",
      "no-implied-eval": "error",
      "eqeqeq": "error",
    },
  },
  {
    files: ["tests/**/*.js", "eslint.config.js"],
    languageOptions: { sourceType: "module", globals: globals.node },
  },
];

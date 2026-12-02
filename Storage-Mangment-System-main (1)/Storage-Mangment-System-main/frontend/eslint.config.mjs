import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

const PHYSICAL_RTL_REGEX =
  "(^|\\s)(?:[a-z0-9-]+:)*(ml|mr|pl|pr|left|right|text-left|text-right|rounded-l|rounded-r|border-l|border-r)(-|\\s|$)";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "**/.vite/**",
      "**/coverage/**",
      "**/playwright-report/**",
      "**/test-results/**",
      "**/public/mockServiceWorker.js",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2023,
      globals: {
        ...globals.browser,
        ...globals.es2023,
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
    },
  },
  // ADR-0005: Core @erp/sdk must stay 100% pure TypeScript with zero UI/React/CSS imports.
  {
    files: ["packages/erp-sdk/src/**/*.{ts,tsx}"],
    ignores: ["packages/erp-sdk/src/react/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "react",
              message: "Core @erp/sdk must not import React (ADR-0005). Use @erp/sdk/react for React Query bindings.",
            },
            {
              name: "react-dom",
              message: "Core @erp/sdk must not import react-dom (ADR-0005).",
            },
            {
              name: "@tanstack/react-query",
              message: "Place TanStack Query bindings under packages/erp-sdk/src/react/ only (ADR-0005).",
            },
            {
              name: "lucide-react",
              message: "Core @erp/sdk must not import UI icon libraries (ADR-0005).",
            },
          ],
          patterns: [
            {
              group: ["*.css", "**/*.css", "@erp/qasr-pwa*"],
              message: "Core @erp/sdk must not import CSS or app UI modules (ADR-0005).",
            },
          ],
        },
      ],
    },
  },
  // React hooks & refresh rules for qasr-pwa and @erp/sdk/react
  {
    files: ["apps/qasr-pwa/src/**/*.{ts,tsx}", "packages/erp-sdk/src/react/**/*.{ts,tsx}"],
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    },
  },
  // ADR-0007: Feature modules must compose locked src/ui/ patterns using logical RTL utilities only.
  {
    files: ["apps/qasr-pwa/src/features/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXOpeningElement[name.name='button']",
          message: "Raw <button> is forbidden in features/ (ADR-0007). Import <Button> from @/ui/primitives.",
        },
        {
          selector: "JSXOpeningElement[name.name='input']",
          message: "Raw <input> is forbidden in features/ (ADR-0007). Import <Input> from @/ui/primitives or <FormField> from @/ui/patterns.",
        },
        {
          selector: "JSXOpeningElement[name.name='table']",
          message: "Raw <table> is forbidden in features/ (ADR-0007). Use <ErpDataTable> from @/ui/patterns.",
        },
        {
          selector: "JSXAttribute[name.name='className'] Literal[value=/animate-pulse/]",
          message: "Ad-hoc animate-pulse skeletons are forbidden in features/ (ADR-0007). Use <DataView />.",
        },
        {
          selector: "JSXAttribute[name.name='className'] TemplateElement[value.raw=/animate-pulse/]",
          message: "Ad-hoc animate-pulse skeletons are forbidden in features/ (ADR-0007). Use <DataView />.",
        },
        {
          selector: `JSXAttribute[name.name='className'] Literal[value=/${PHYSICAL_RTL_REGEX}/]`,
          message: "Physical left/right classes are forbidden in features/. Use logical RTL Tailwind utilities (ms-, me-, ps-, pe-, start-, end-, text-start, text-end).",
        },
        {
          selector: `JSXAttribute[name.name='className'] TemplateElement[value.raw=/${PHYSICAL_RTL_REGEX}/]`,
          message: "Physical left/right classes are forbidden in features/. Use logical RTL Tailwind utilities (ms-, me-, ps-, pe-, start-, end-, text-start, text-end).",
        },
      ],
    },
  },
  // Enforce logical RTL classes across ui/patterns and ui/erp as well (raw HTML primitives allowed only in ui/primitives/).
  {
    files: [
      "apps/qasr-pwa/src/ui/patterns/**/*.{ts,tsx}",
      "apps/qasr-pwa/src/ui/erp/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: `JSXAttribute[name.name='className'] Literal[value=/${PHYSICAL_RTL_REGEX}/]`,
          message: "Physical left/right classes are forbidden in ui/patterns/ and ui/erp/. Use logical RTL Tailwind utilities (ms-, me-, ps-, pe-, start-, end-, text-start, text-end).",
        },
        {
          selector: `JSXAttribute[name.name='className'] TemplateElement[value.raw=/${PHYSICAL_RTL_REGEX}/]`,
          message: "Physical left/right classes are forbidden in ui/patterns/ and ui/erp/. Use logical RTL Tailwind utilities (ms-, me-, ps-, pe-, start-, end-, text-start, text-end).",
        },
      ],
    },
  },
);

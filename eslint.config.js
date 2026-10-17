import js from "@eslint/js";
import globals from "globals";
import json from "@eslint/json";
import markdown from "@eslint/markdown";
import { defineConfig } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier";

export default defineConfig([
  // Block 1: Ignora os arquivos globalmente
  {
    ignores: ["package-lock.json", "node_modules/", "dist/"],
  },

  // Block 2: Configuração dos arquivos JavaScript
  {
    files: ["**/*.{js,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.node },
    rules: {
      // A regra PRECISA estar obrigatoriamente aqui dentro de rules!
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },

  // Block 3: Configuração de arquivos JSON
  {
    files: ["**/*.json"],
    plugins: { json },
    language: "json/json",
    extends: ["json/recommended"],
  },

  // Block 4: Configuração de arquivos Markdown
  {
    files: ["**/*.md"],
    plugins: { markdown },
    language: "markdown/gfm",
    extends: ["markdown/recommended"],
  },

  // Desativa regras conflitantes visuais
  eslintConfigPrettier,
]);

import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

export default [
  ...tseslint.configs.recommended,
  prettier,
  {
    ignores: [
      ".next/",
      "node_modules/",
      "src/generated/",
      "prisma/",
      "out/",
    ],
  },
];

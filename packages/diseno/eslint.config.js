import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['storybook-static', 'coverage']),
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: { allowDefaultProject: ['eslint.config.js'] } } },
    rules: { '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }] },
  },
  // En una prueba, si el elemento no está, el "!" la hace fallar: es lo que se busca.
  { files: ['**/*.test.tsx'], rules: { '@typescript-eslint/no-non-null-assertion': 'off' } },
);

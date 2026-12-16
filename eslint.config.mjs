import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/** Forbids imports of the given folders, so the layers keep their direction. */
const forbidImports = (files, groups, message) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns: [{ group: groups, message }] }] },
});

export default tseslint.config(
  { ignores: ['out/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // webview layers: game (logic) <- render (canvas) <- ui (page). Dependencies only go leftwards.
  forbidImports(
    ['webview/game/**/*.ts'],
    ['**/render/**', '**/ui/**'],
    'The game logic must not depend on rendering or UI code.',
  ),
  forbidImports(['webview/render/**/*.ts'], ['**/ui/**'], 'Rendering must not depend on UI code.'),
);

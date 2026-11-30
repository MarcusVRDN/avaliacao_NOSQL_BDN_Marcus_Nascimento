const tseslint = require('typescript-eslint');
const globals = require('globals');
module.exports = tseslint.config({ ignores: ['dist/**','node_modules/**'] }, ...tseslint.configs.recommended, { files: ['**/*.ts'], languageOptions: { globals: { ...globals.node } }, rules: { '@typescript-eslint/no-explicit-any': 'warn' } });

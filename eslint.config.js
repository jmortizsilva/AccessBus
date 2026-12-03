// Configuración de ESLint en formato plano (el que usa ESLint 9).
// Se apoya en las reglas de Expo y deja el formato en manos de Prettier.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierRecomendado = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig,
  prettierRecomendado,
  {
    ignores: ['dist/*', 'node_modules/*', '.expo/*', 'ios/*', '.build-simulador/*'],
  },
  {
    // Las pruebas de los config plugins: están en `pruebas/`, que la configuración de Expo no
    // reconoce como carpeta de pruebas, y leen ficheros con `__dirname` porque corren en Node.
    files: ['plugins/pruebas/**/*.js'],
    languageOptions: {
      globals: {
        __dirname: 'readonly',
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
        jest: 'readonly',
      },
    },
  },
]);

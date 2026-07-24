module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  // Only relevant under Jest — Vite has its own transform and never reads
  // this file — but needed here since import.meta.env is invalid syntax
  // once compiled to CommonJS. See the plugin file for details.
  plugins: ['./babel-plugin-transform-import-meta-env.cjs'],
};

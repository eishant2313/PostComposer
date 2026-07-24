/**
 * Vite code uses `import.meta.env.X` for env vars, which is valid ESM-only
 * syntax. Jest runs everything through babel-jest, which compiles to
 * CommonJS — and `import.meta` is a hard parse-time error outside a real
 * ES module. Vite itself never touches this file (it has its own
 * esbuild-based transform that understands import.meta natively), so this
 * plugin only ever runs under Jest.
 *
 * Rewrites the `import.meta` MetaProperty node into `({ env: process.env })`
 * wherever it appears, so `import.meta.env.MODE` becomes, after the swap,
 * `({ env: process.env }).env.MODE` — which evaluates to `process.env.MODE`.
 */
module.exports = function transformImportMetaEnv() {
  return {
    visitor: {
      MetaProperty(path) {
        // MetaProperty also covers `new.target` — only rewrite `import.meta`.
        if (path.node.meta.name === 'import' && path.node.property.name === 'meta') {
          path.replaceWithSourceString('({ env: process.env })');
        }
      },
    },
  };
};

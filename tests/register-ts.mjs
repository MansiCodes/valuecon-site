// Lets `node --test` load the app's TypeScript directly: Node strips the types,
// this hook resolves Vite-style extensionless imports ("./pages" -> "./pages.ts").
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (/^\.{1,2}\//.test(specifier) && !/\.[cm]?[jt]sx?$/.test(specifier)) {
      for (const ext of [".ts", "/index.ts"]) {
        try {
          return nextResolve(specifier + ext, context);
        } catch {
          /* try next */
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

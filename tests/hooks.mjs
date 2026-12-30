// Los imports de src/ no llevan extensión (los resuelve Vite). Para que Node
// pueda cargar esos mismos archivos en las pruebas, este gancho añade `.ts`
// cuando el archivo existe. No hace falta ninguna dependencia nueva.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (error) {
    if (specifier.startsWith('.') && context.parentURL) {
      const url = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true };
    }
    throw error;
  }
}

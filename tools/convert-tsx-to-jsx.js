const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const IGNORED_DIRS = new Set(['node_modules', '.git', '.next', 'dist', '.vercel']);

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile()) {
      if (full.endsWith('.d.ts')) {
        deleteDeclaration(full);
      } else if (full.endsWith('.tsx') || full.endsWith('.ts')) {
        convert(full);
      }
    }
  }
}

function convert(file) {
  try {
    const source = fs.readFileSync(file, 'utf8');
    const result = ts.transpileModule(source, {
      compilerOptions: {
        jsx: ts.JsxEmit.Preserve,
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        allowSyntheticDefaultImports: true,
        esModuleInterop: true,
        isolatedModules: true,
        importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove,
        noEmitHelpers: true,
      },
      fileName: file,
    });

    const out = file.replace(/\.tsx?$/, (match) => (match === '.tsx' ? '.jsx' : '.js'));
    fs.writeFileSync(out, result.outputText, 'utf8');
    if (out !== file) {
      fs.unlinkSync(file);
    }
    console.log('Converted', file, '->', out);
  } catch (err) {
    console.error('Failed to convert', file, err.message);
  }
}

function deleteDeclaration(file) {
  try {
    fs.unlinkSync(file);
    console.log('Deleted declaration file', file);
  } catch (err) {
    console.error('Failed to delete', file, err.message);
  }
}

console.log('Starting conversion from TypeScript to JavaScript in', root);
walk(root);
console.log('Conversion complete.');

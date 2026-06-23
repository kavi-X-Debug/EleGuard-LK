const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const ts = require(path.join(root, 'node_modules', 'typescript'));

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === '.next') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full);
    else if (ent.isFile() && (full.endsWith('.tsx') || full.endsWith('.ts'))) {
      convert(full);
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
        target: ts.ScriptTarget.Latest,
        allowSyntheticDefaultImports: true,
        esModuleInterop: true,
        isolatedModules: true,
      },
      fileName: file,
    });

    const out = file.endsWith('.tsx') ? file.replace(/\.tsx$/, '.jsx') : file.replace(/\.ts$/, '.js');
    fs.writeFileSync(out, result.outputText, 'utf8');
    fs.unlinkSync(file);
    console.log('Converted', file, '->', out);
  } catch (err) {
    console.error('Failed to convert', file, err.message);
  }
}

console.log('Starting conversion from .tsx to .jsx in', root);
console.log('Starting conversion from TypeScript to JavaScript in', root);
walk(root);
console.log('Conversion complete.');

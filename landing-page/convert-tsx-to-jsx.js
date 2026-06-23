const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const landingPageDir = __dirname;

// Recursively find all .tsx files
function findTsxFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    if (file === 'node_modules' || file === '.next' || file === 'out' || file.startsWith('.')) return;
    
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findTsxFiles(filePath, fileList);
    } else if (file.endsWith('.tsx')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Convert TypeScript to JavaScript using ts.transpileModule
function convertTsxToJsx(tsxContent) {
  const result = ts.transpileModule(tsxContent, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2020,
    }
  });
  
  return result.outputText;
}

// Update imports from .tsx to .jsx
function updateImports(jsxContent) {
  return jsxContent
    .replace(/from ['"]([^'"]+)\.tsx['"]/g, "from '$1.jsx'")
    .replace(/import ['"]([^'"]+)\.tsx['"]/g, "import '$1.jsx'");
}

// Main conversion process
function convertAllFiles() {
  const tsxFiles = findTsxFiles(landingPageDir);
  
  console.log(`Found ${tsxFiles.length} .tsx files to convert`);
  
  let successCount = 0;
  let errorCount = 0;
  
  tsxFiles.forEach(tsxFile => {
    try {
      const tsxContent = fs.readFileSync(tsxFile, 'utf-8');
      
      // Convert TypeScript to JavaScript
      let jsxContent = convertTsxToJsx(tsxContent);
      
      // Update imports
      jsxContent = updateImports(jsxContent);
      
      // Create new .jsx file
      const jsxFile = tsxFile.replace(/\.tsx$/, '.jsx');
      fs.writeFileSync(jsxFile, jsxContent, 'utf-8');
      
      // Delete original .tsx file
      fs.unlinkSync(tsxFile);
      
      console.log(`✓ Converted: ${path.relative(landingPageDir, tsxFile)} → ${path.basename(jsxFile)}`);
      successCount++;
    } catch (error) {
      console.error(`✗ Error converting ${tsxFile}:`, error.message);
      errorCount++;
    }
  });
  
  console.log(`\nConversion complete: ${successCount} successful, ${errorCount} errors`);
  
  // Update all imports in .jsx and .ts/.js files to reference .jsx instead of .tsx
  console.log('\nUpdating imports in all files...');
  updateAllImports();
}

function updateAllImports() {
  function findAllSourceFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
      if (file === 'node_modules' || file === '.next' || file === 'out' || file.startsWith('.')) return;
      
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        findAllSourceFiles(filePath, fileList);
      } else if (file.endsWith('.jsx') || file.endsWith('.js') || file.endsWith('.ts')) {
        fileList.push(filePath);
      }
    });
    
    return fileList;
  }
  
  const sourceFiles = findAllSourceFiles(landingPageDir);
  let updateCount = 0;
  
  sourceFiles.forEach(file => {
    try {
      let content = fs.readFileSync(file, 'utf-8');
      const originalContent = content;
      
      // Update all .tsx imports to .jsx
      content = content.replace(/from ['"]([^'"]*\.tsx)['"]/g, "from '$1'.replace('.tsx', '.jsx')");
      content = content.replace(/from ['"]([^'"]+)\.tsx['"]/g, "from '$1.jsx'");
      content = content.replace(/import ['"]([^'"]+)\.tsx['"]/g, "import '$1.jsx'");
      
      if (content !== originalContent) {
        fs.writeFileSync(file, content, 'utf-8');
        console.log(`✓ Updated imports in: ${path.relative(landingPageDir, file)}`);
        updateCount++;
      }
    } catch (error) {
      console.error(`✗ Error updating ${file}:`, error.message);
    }
  });
  
  console.log(`\nUpdated imports in ${updateCount} files`);
}

// Run conversion
convertAllFiles();

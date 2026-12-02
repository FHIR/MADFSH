const fs = require('node:fs');

// Remove when fhir-package-loader supports tar 8: https://github.com/FHIR/fhir-package-loader/issues/70
const file = require.resolve('fhir-package-loader/dist/cache/DiskBasedPackageCache.js');
const source = fs.readFileSync(file, 'utf8');
const original = 'yield (0, promises_1.pipeline)(data, tar.x({ cwd: tempDirectory }));';
const patched = 'yield tar.x({ cwd: tempDirectory, input: data });';

if (source.includes(original)) {
  fs.writeFileSync(file, source.replace(original, patched));
} else if (!source.includes(patched)) {
  throw new Error('FHIR package loader extraction code changed. Review the tar 8 patch.');
}

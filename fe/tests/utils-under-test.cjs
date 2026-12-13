const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../public/pages/js/utils.js'), 'utf8');
const sandboxModule = { exports: {} };
vm.runInNewContext(source, { module: sandboxModule, window: {} });
module.exports = sandboxModule.exports;

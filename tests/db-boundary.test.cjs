const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('calendar clients contain no direct database connections', () => {
  const root = path.resolve(__dirname, '..');
  function check(dir) {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, item.name);
      if (item.isDirectory() && !['bin', 'obj', 'build', '.gradle'].includes(item.name)) {
        check(file);
      } else if (item.isFile() && /\.(js|html|kt|java|cs|xml)$/i.test(item.name)) {
        const source = fs.readFileSync(file, 'utf8');
        assert.ok(!/(?:mongodb(?:\+srv)?|postgres(?:ql)?):\/\/|DUAL_MONGODB_URI|OPEN_RUNO_DB_URL/i.test(source),
          'Direct database configuration in ' + path.relative(root, file));
      }
    }
  }
  for (const dir of ['web', 'android/src', 'windows']) check(path.join(root, dir));
});

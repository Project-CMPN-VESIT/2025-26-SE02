const fs = require('fs');
let content = fs.readFileSync('src/controllers/admin.controller.ts', 'utf8');

content = content.replace(/catch \(error\) \{\s*res\.status\(500\)\.json/g, (match, offset, string) => {
  const before = string.substring(0, offset);
  const matchFn = before.match(/export const (\w+) =/g);
  if (matchFn && matchFn.length > 0) {
    const fnName = matchFn[matchFn.length - 1].replace('export const ', '').replace(' =', '');
    return `catch (error) {\n    console.error('[Admin] ${fnName} error:', error);\n    res.status(500).json`;
  }
  return match;
});

fs.writeFileSync('src/controllers/admin.controller.ts', content);

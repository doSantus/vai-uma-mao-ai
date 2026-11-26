const { parseSync, traverse } = require('@babel/core');
const { readFileSync } = require('node:fs');
const files = require('./app-files.cjs');

let errors = 0;
for (const file of files) {
  function report(node, rule) {
    console.error(file + ':' + node.loc.start.line + ' ' + rule);
    errors++;
  }
  const ast = parseSync(readFileSync(file, 'utf8'), {
    filename: file, configFile: false, babelrc: false, parserOpts: { plugins: ['jsx'] },
  });
  traverse(ast, {
    DebuggerStatement({ node }) { report(node, 'Remova o debugger.'); },
    AssignmentExpression({ node, scope }) {
      if (node.left.type === 'Identifier' && !scope.hasBinding(node.left.name))
        report(node, 'Atribuição a variável não declarada: ' + node.left.name);
    },
    StringLiteral({ node }) { checkLiteral(node, node.value); },
    TemplateElement({ node }) { checkLiteral(node, node.value.raw); },
    CallExpression({ node }) {
      if (node.callee.object?.name === 'console') report(node, 'Remova o log da aplicação.');
    },
  });
  function checkLiteral(node, value) {
    if (/^http:\/\//i.test(value)) report(node, 'A comunicação externa exige HTTPS.');
    if (/sb_secret_[\w-]{12,}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/.test(value))
      report(node, 'Possível credencial privada no código.');
  }
}
console.log(files.length + ' arquivos analisados, ' + errors + ' ocorrências.');
process.exitCode = errors ? 1 : 0;

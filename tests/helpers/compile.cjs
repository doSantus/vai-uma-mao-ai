const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { transformFileSync } = require('@babel/core');

function transform(file) {
  return transformFileSync(file, {
    babelrc: false, configFile: false, retainLines: true,
    plugins: ['@babel/plugin-transform-react-jsx', '@babel/plugin-transform-modules-commonjs'],
  }).code;
}

function compile(file, parameters = ['module', 'exports', 'require']) {
  const directory = process.env.APP_COVERAGE_DIR;
  const filename = directory ? path.join(directory, path.relative(process.cwd(), path.resolve(file))) : path.resolve(file);
  const code = directory ? fs.readFileSync(filename, 'utf8') : transform(file);
  return vm.compileFunction(code, parameters, { filename });
}

module.exports = { compile, transform };

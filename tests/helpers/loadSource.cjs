const { compile } = require('./compile.cjs');
const path=require('node:path');
const cache=new Map();
module.exports=function loadSource(file) {
  const filename=path.resolve(file);
  if(cache.has(filename))return cache.get(filename).exports;
  const loaded={exports:{}};cache.set(filename,loaded);
  compile(filename)(loaded,loaded.exports,(specifier)=>specifier.startsWith('.')
    ?module.exports(path.resolve(path.dirname(filename),specifier.endsWith('.js')?specifier:`${specifier}.js`)):require(specifier));
  return loaded.exports;
};

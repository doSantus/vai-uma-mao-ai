const esbuild = require('esbuild');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const preview = path.join(__dirname, 'preview');
(async () => {
  const result = await esbuild.build({ entryPoints: [path.join(preview, 'App.jsx')], bundle: true, write: false, loader: { '.js': 'jsx' },
    define: { 'process.env.NODE_ENV': '"development"', __DEV__: 'true' },
    plugins: [{ name: 'preview-only-boundaries', setup(build) {
      build.onResolve({ filter: /context\/DataContext$/ }, () => ({ path: path.join(preview, 'data.jsx') }));
      build.onResolve({ filter: /^react-native$/ }, () => ({ path: require.resolve('react-native-web') }));
      build.onResolve({ filter: /^(@react-navigation\/(native|bottom-tabs)|react-native-safe-area-context|@expo\/vector-icons|expo-location)$/ }, args => ({ path: args.path, namespace: 'preview' }));
      build.onLoad({ filter: /.*/, namespace: 'preview' }, args => ({ contents: {
        '@react-navigation/native': `import {useEffect} from 'react'; export const useIsFocused=()=>true; export const useFocusEffect=fn=>useEffect(fn,[fn]);`,
        '@react-navigation/bottom-tabs': `import {createContext} from 'react'; export const BottomTabBarHeightContext=createContext(72);`,
        'react-native-safe-area-context': `export {View as SafeAreaView} from 'react-native-web'; export const useSafeAreaInsets=()=>({top:0,bottom:0,left:0,right:0});`,
        '@expo/vector-icons': `import React from 'react'; import map from '${path.join(root, 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json').replace(/\\/g, '/')}'; export const Ionicons=({name,size=24,color})=><span aria-hidden="true" style={{fontFamily:'Ionicons',fontSize:size,color,lineHeight:1,display:'inline-block',flexShrink:0}}>{String.fromCodePoint(map[name]||map['help-outline'])}</span>;`,
        'expo-location': `export const requestForegroundPermissionsAsync=async()=>({granted:false,canAskAgain:true}); export const hasServicesEnabledAsync=async()=>false; export const Accuracy={Balanced:3}; export const getCurrentPositionAsync=async()=>{throw new Error('Preview only')}; export const reverseGeocodeAsync=async()=>[];`,
      }[args.path], loader: 'jsx', resolveDir: root }));
    }}],
  });
  const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prévia local · Vai uma mão aí</title><style>@font-face{font-family:Ionicons;src:url('/icons.ttf')}*{box-sizing:border-box}body{margin:0;background:#E8F2EC;font-family:Arial,sans-serif}#root{height:100vh}button,select{font:inherit} .toolbar{padding:12px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#103F34;color:white}.phone{margin:20px auto;background:#F6F7F3;height:844px;max-height:calc(100vh - 110px);display:flex;flex-direction:column;border:1px solid #DCE4DC;border-radius:24px;overflow:hidden}.app{flex:1;min-height:0;display:flex}.app>div{flex:1}.tabs{display:flex;background:white;padding:8px;gap:8px}.tabs button{flex:1;min-height:52px;border:0;border-radius:16px;background:#E8F2EC;color:#176B55;font-weight:600}</style><div id="root"></div><script src="/app.js"></script></html>`;
  http.createServer((req,res)=>{
    if(req.url==='/app.js'){res.setHeader('Content-Type','application/javascript');res.end(result.outputFiles[0].contents);}
    else if(req.url==='/icons.ttf'){res.setHeader('Content-Type','font/ttf');fs.createReadStream(path.join(root,'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf')).pipe(res);}
    else {res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);}
  }).listen(4173,'127.0.0.1',()=>console.log('Prévia isolada: http://127.0.0.1:4173 (dados fictícios; sem Supabase)'));
})().catch(e=>{console.error(e);process.exitCode=1;});

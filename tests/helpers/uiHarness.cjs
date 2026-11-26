const React = require('react');
const { compile } = require('./compile.cjs');
const path = require('node:path');
module.exports = function createUIHarness(data = {}) {
  const cache = new Map();
  const alerts = [], urls = [];
  const rn = Object.fromEntries(['View','Text','TextInput','TouchableOpacity','ActivityIndicator','ScrollView','KeyboardAvoidingView'].map(name => [name,name]));
  Object.assign(rn, {
    StyleSheet: { create: value => value }, Platform: { OS: 'android' },
    useWindowDimensions: () => ({ width: 390, height: 844 }),
    Keyboard: { dismiss() {} }, AccessibilityInfo: { announceForAccessibility() {} },
    Alert: { alert: (...args) => alerts.push(args) }, Linking: { openURL: async url => urls.push(url) },
    FlatList: ({ ListHeaderComponent, ListEmptyComponent, ListFooterComponent, data = [], renderItem }) => React.createElement('List',null,ListHeaderComponent,
      data.length ? data.map((item,index)=>React.createElement(React.Fragment,{key:item.id},renderItem({item,index}))) : ListEmptyComponent,ListFooterComponent),
  });
  const mocks = {
    react: React, 'react-native': rn,
    '@expo/vector-icons': { Ionicons: 'Icon' },
    '@react-navigation/bottom-tabs': { BottomTabBarHeightContext: React.createContext(72) },
    '@react-navigation/native': { useIsFocused: () => true, useFocusEffect: fn => React.useEffect(fn,[fn]) },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    'expo-location': { requestForegroundPermissionsAsync: async () => ({ granted: false,canAskAgain: true }) },
  };
  function load(file) {
    const filename=path.resolve(file);
    if(filename.endsWith(path.normalize('context/DataContext.js')))return {useData:()=>data};
    if(cache.has(filename))return cache.get(filename).exports;
    const module={exports:{}};cache.set(filename,module);
    compile(filename)(module,module.exports,name=>mocks[name] || (name.startsWith('.') ? load(require.resolve(path.resolve(path.dirname(filename),name))) : require(name)));
    return module.exports;
  }
  return { load: file => load(file).default, alerts, urls };
};


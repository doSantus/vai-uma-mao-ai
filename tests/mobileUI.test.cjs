const {test}=require('node:test');
const assert=require('node:assert/strict');
const React=require('react');
const {create,act}=require('react-test-renderer');
const harness=require('./helpers/uiHarness.cjs');
global.IS_REACT_ACT_ENVIRONMENT=true;
test('recuperação exige confirmação antes de atualizar a senha', async () => {
  const saved = [];
  const { load } = harness({ updatePassword: async password => saved.push(password) });
  const tree = await mount(load('src/screens/ResetPasswordScreen.js'));
  await enter(tree, 'Nova senha', 'senha-de-teste');
  await press(tree, 'Salvar nova senha');
  assert.deepEqual(saved, []);
  await enter(tree, 'Repita a senha', 'senha-de-teste');
  await press(tree, 'Salvar nova senha');
  assert.deepEqual(saved, ['senha-de-teste']);
  await close(tree);
});

test('onboarding abre o formulário após criar o rascunho', async () => {
  const actions = [];
  const { load } = harness({ beginProvider: async () => actions.push('rascunho') });
  const navigation = { navigate: screen => actions.push(screen) };
  const tree = await mount(load('src/screens/OnboardingScreen.js'), { navigation });
  await press(tree, 'Quero divulgar meus serviços');
  assert.deepEqual(actions, ['rascunho', 'ProviderForm']);
  await close(tree);
});

test('favoritos vazios atualizam ao abrir e permitem voltar à busca', async () => {
  const actions = [];
  const { load } = harness({ favorites: [], refreshData: async () => actions.push('atualizar') });
  const tree = await mount(load('src/screens/FavoritesScreen.js'), { navigation: { navigate: screen => actions.push(screen) } });
  await press(tree, 'Encontrar profissionais');
  assert.deepEqual(actions, ['atualizar', 'Busca']);
  await close(tree);
});

test('busca recupera o filtro da conta e consulta prestadores com esse filtro', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const queries = [];
  const { load } = harness({
    session: { id: 'conta-teste' }, categories: [], favoriteIds: [],
    preferences: { read: async id => { assert.equal(id, 'conta-teste'); return { city: 'Goiânia' }; }, write: async () => {} },
    searchProviders: async (filters, offset) => { queries.push([filters.city, offset]); return []; },
  });
  const tree = await mount(load('src/screens/SearchScreen.js'), { navigation: {} });
  await act(async () => t.mock.timers.tick(350));
  assert.deepEqual(queries, [['Goiânia', 0]]);
  await close(tree);
});
const mount=async(Component,props={})=>{let tree;await act(async()=>{tree=create(React.createElement(Component,props));});return tree;};
const input=(tree,label)=>tree.root.findAllByType('TextInput').find(n=>n.props.accessibilityLabel===label);
const button=(tree,label)=>tree.root.findAllByType('TouchableOpacity').find(n=>n.props.accessibilityLabel===label);
const press=async(tree,label)=>{const node=button(tree,label);assert.ok(node,`Botão ${label}`);await act(async()=>{await node.props.onPress();});};
const enter=async(tree,label,value)=>act(async()=>input(tree,label).props.onChangeText(value));
const close=async tree=>act(async()=>tree.unmount());

test('senha pode ser revelada sem perder texto e continua respeitando bloqueio',async()=>{
 const {load}=harness();const Input=load('src/components/Input.js');const tree=await mount(Input,{label:'Senha',value:'exemplo123',secureTextEntry:true});
 assert.equal(input(tree,'Senha').props.secureTextEntry,true);
 await press(tree,'Mostrar senha');assert.equal(input(tree,'Senha').props.secureTextEntry,false);assert.equal(input(tree,'Senha').props.value,'exemplo123');
 await act(async()=>tree.update(React.createElement(Input,{label:'Senha',value:'exemplo123',secureTextEntry:true,editable:false})));
 assert.equal(button(tree,'Ocultar senha').props.disabled,true);await close(tree);
});
test('profissão restaura valor, preserva digitação ao editar seleção e limpa externamente',async()=>{
 const {load}=harness();const Category=load('src/components/CategoryAutocomplete.js');let setCategory;
 function Wrapper(){const [category,set]=React.useState('Eletricista');setCategory=set;return React.createElement(Category,{categories:['Eletricista','Pintor'],selectedCategory:category,onSelectCategory:set});}
 const tree=await mount(Wrapper);assert.equal(input(tree,'Profissão').props.value,'Eletricista');
 await enter(tree,'Profissão','P');assert.equal(input(tree,'Profissão').props.value,'P');
 await act(async()=>input(tree,'Profissão').props.onFocus({}));await press(tree,'Selecionar Pintor');assert.equal(input(tree,'Profissão').props.value,'Pintor');
 await act(async()=>setCategory(null));assert.equal(input(tree,'Profissão').props.value,'');await close(tree);
});
test('filtro recolhido expande e mantém acesso à localização e edição manual',async()=>{
 let calls=0;const {load}=harness();const Filter=load('src/components/FilterBar.js');const tree=await mount(Filter,{categories:[],city:'',state:'',onUseLocation:()=>calls++,onCityChange:()=>{},onStateChange:()=>{}});
 assert.equal(input(tree,'Cidade'),undefined);await press(tree,'Filtros de cidade e estado');assert.ok(input(tree,'Cidade'));
 const location=tree.root.findAllByType('TouchableOpacity').find(n=>n.props.accessibilityHint?.startsWith('Pede acesso'));
 await act(async()=>location.props.onPress());assert.equal(calls,1);await close(tree);
});
test('login envia credenciais e cadastro mantém confirmação de senha e código',async()=>{
 const calls=[];const data={signIn:async value=>calls.push(['login',value]),signUp:async value=>calls.push(['signup',value]),verifyEmail:async(...args)=>calls.push(['verify',...args]),googleAvailable:false};
 const {load}=harness(data);const tree=await mount(load('src/screens/LoginScreen.js'));
 await enter(tree,'E-mail','teste@example.com');await enter(tree,'Senha','exemplo123');
 // O último botão Entrar é o envio; o primeiro é a aba.
 await act(async()=>tree.root.findAllByType('TouchableOpacity').filter(n=>n.props.accessibilityLabel==='Entrar').at(-1).props.onPress());
 assert.equal(calls[0][0],'login');await press(tree,'Criar conta');
 await enter(tree,'Nome completo','Pessoa Teste');await enter(tree,'Senha','exemplo123');await enter(tree,'Confirmar senha','diferente');
 const submit=()=>tree.root.findAllByType('TouchableOpacity').filter(n=>n.props.accessibilityLabel==='Criar conta').at(-1).props.onPress();
 await act(async()=>submit());assert.equal(calls.length,1);
 await enter(tree,'Confirmar senha','exemplo123');await act(async()=>submit());assert.equal(calls[1][0],'signup');
 await enter(tree,'Código de confirmação','123456');await press(tree,'Confirmar código');assert.deepEqual(calls[2],['verify','teste@example.com','123456']);await close(tree);
});
test('cartão mantém ações independentes de detalhes e favorito',async()=>{
 const calls=[];const {load}=harness({favoriteIds:[],toggleFavorite:async id=>calls.push(id)});const provider={id:'p1',name:'Ana',category:'Eletricista',city:'Goiânia',state:'GO',description:'Serviço residencial'};
 const tree=await mount(load('src/components/ProviderCard.js'),{provider,onPress:()=>calls.push('details')});
 await press(tree,'Adicionar Ana aos favoritos');assert.deepEqual(calls,['p1']);await press(tree,'Ver perfil de Ana');assert.deepEqual(calls,['p1','details']);await close(tree);
});
test('cadastro preserva rascunho e impede publicação inválida',async()=>{
 const calls=[];const {load}=harness({session:{name:'Pessoa Teste'},categories:['Eletricista'],onboarding:'complete',saveProviderDraft:async form=>calls.push(form),saveProfile:async()=>calls.push('publish')});
 const tree=await mount(load('src/screens/ProviderFormScreen.js'),{navigation:{canGoBack:()=>true,goBack:()=>{}}});
 await press(tree,'Publicar meu perfil');assert.equal(calls.length,0);
 await press(tree,'Salvar rascunho e concluir depois');assert.equal(calls.length,1);assert.equal(calls[0].name,'Pessoa Teste');await close(tree);
});
test('detalhes mantêm contato WhatsApp com telefone e mensagem do profissional',async()=>{
 const provider={id:'p1',name:'Ana',category:'Eletricista',city:'Goiânia',state:'GO',phone:'5562999990000',description:'Serviços residenciais',serviceModes:['Online']};
 const {load,urls}=harness({getProvider:async()=>provider,favoriteIds:[]});const tree=await mount(load('src/screens/ProviderDetailsScreen.js'),{route:{params:{providerId:'p1'}},navigation:{goBack(){}}});
 await press(tree,'Chamar no WhatsApp');assert.match(urls[0],/^https:\/\/wa.me\/5562999990000\?text=/);assert.match(decodeURIComponent(urls[0]),/Ana/);await close(tree);
});

test('perfil mantém navegação de cadastro, favoritos e saída',async()=>{
 const calls=[];const {load}=harness({session:{name:'Pessoa Teste',email:'teste@example.com'},favorites:[],beginProvider:async()=>calls.push('begin'),signOut:async()=>calls.push('out')});
 const tree=await mount(load('src/screens/ProfileScreen.js'),{navigation:{navigate:name=>calls.push(name)}});
 await press(tree,'Divulgar meus serviços');assert.deepEqual(calls,['begin','ProviderForm']);
 const favorites=tree.root.findAllByType('TouchableOpacity').find(n=>n.props.accessibilityRole==='button'&&!n.props.accessibilityLabel);
 await act(async()=>favorites.props.onPress());assert.equal(calls.at(-1),'Favoritos');
 await press(tree,'Sair da conta');assert.equal(calls.at(-1),'out');await close(tree);
});
test('publicação válida preserva campos, categoria e atendimento',async()=>{
 let saved;const {load}=harness({session:{name:'Pessoa Teste'},categories:['Eletricista'],onboarding:'complete',saveProfile:async form=>{saved=form;}});
 const tree=await mount(load('src/screens/ProviderFormScreen.js'),{navigation:{canGoBack:()=>true,goBack(){}}});
 await act(async()=>input(tree,'Categoria principal').props.onFocus({}));await enter(tree,'Categoria principal','Ele');await press(tree,'Selecionar Eletricista');
 await enter(tree,'Cidade','Goiânia');await enter(tree,'Estado, sigla com duas letras','GO');await enter(tree,'Telefone / WhatsApp','5562999990000');await enter(tree,'Descrição do serviço','Instalações residenciais completas');
 await act(async()=>tree.root.findAllByType('TouchableOpacity').find(n=>n.props.accessibilityRole==='checkbox').props.onPress());
 await press(tree,'Publicar meu perfil');assert.equal(saved.category,'Eletricista');assert.deepEqual(saved.serviceModes,['No endereço do cliente']);assert.equal(saved.state,'GO');await close(tree);
});

# Etapa 8 — Segurança, testes e qualidade de código

Em 26/11/2026, a execução de `npm run quality` com Node.js 24.20.0 aprovou **55 testes**, com **0 falhas**. A cobertura global foi de **75,26%** (1.545 de 2.053 linhas). A análise estática verificou **42 arquivos** e encontrou **0 ocorrências** nas regras configuradas.

O Expo também concluiu a exportação dos bundles de produção para Android e iOS. A execução em um aparelho físico ficou fora desta verificação.

## Dados e credenciais

| Informação | Tratamento no aplicativo |
| --- | --- |
| URL e chave publicável do Supabase | O Expo lê as variáveis de `.env` ao gerar o aplicativo. Essas duas informações ficam visíveis no cliente. A configuração aceita uma origem HTTPS e uma chave com prefixo `sb_publishable_`. O repositório inclui `.env.example` com valores ilustrativos. |
| Senha, código de confirmação e recuperação | A tela passa os valores ao Supabase Auth por HTTPS. O app não os grava em preferências nem os escreve em logs. Senhas do banco, chave administrativa e segredo do provedor Google pertencem ao servidor. |
| Tokens de acesso, renovação e verificador PKCE | O SDK usa um adaptador em memória. Ao iniciar o acesso à sessão, o adaptador apaga do AsyncStorage as chaves de autenticação antigas do mesmo projeto, inclusive verificadores de fluxos pendentes. Uma falha nessa limpeza permite nova tentativa. |
| E-mail, perfil e favoritos | O Supabase identifica o usuário pelo token. As políticas de acesso por linha (RLS) isolam favoritos e operações de edição por proprietário. O catálogo divulga os campos do perfil publicado, incluindo o telefone de contato. |
| Localização e filtros | A localização é solicitada ao tocar no botão da tela. O app usa cidade e UF para preencher os campos. Os filtros ficam no AsyncStorage, separados por projeto e conta. |

A sessão acompanha o processo do aplicativo. Alternar de tela ou voltar do segundo plano preserva o acesso enquanto o processo estiver vivo. Encerrar o processo exige novo login. Se isso acontecer durante o login Google, a pessoa precisa iniciar o fluxo outra vez. Os dados no servidor continuam vinculados à conta.

## Comunicação

O cliente Supabase recebe o endereço validado em `src/services/backendConfig.js`. O transporte em `http.js` confere a origem e o protocolo antes de chamar `fetch`, recusa URLs com usuário ou senha, solicita a rejeição de redirecionamentos e aplica um tempo limite de 20 segundos. O login Google abre o endpoint de autorização do backend no navegador e usa PKCE para trocar o código recebido no callback do app. No perfil profissional, o botão de contato abre um link HTTPS do WhatsApp.

## Testes executados

| Suíte em `tests/` | Módulos e exemplos de comportamento verificado |
| --- | --- |
| `security.test.cjs` | `backendConfig`, `http`, `oauth` e `sessionStorage`. Uma requisição para outro host é rejeitada antes de chegar ao transporte. Uma nova instância da sessão não recupera o token anterior. |
| `supabaseServices.test.cjs` | `authService`, `errors`, `oauthCallback`, `supabaseRepository`, `preferences` e `http`. Verifica tipos de confirmação e recuperação, repetição de callback, filtros, autenticação das requisições e cancelamento. |
| `supabaseDatabase.test.cjs` | Executa a migração SQL em PostgreSQL embutido (PGlite). Duas contas exercitam RLS, unicidade dos favoritos e exclusão em cascata. |
| `mobileUI.test.cjs` | Componentes e telas de login, busca, favoritos, onboarding, perfil, cadastro, detalhes e redefinição de senha. A busca recupera a cidade salva para a conta. Senhas diferentes impedem a atualização. |
| `deviceLocation.test.cjs`, `location.test.cjs` | Hook de localização e conversão de endereço em cidade e UF. Cobrem permissão negada, GPS desativado e endereço parcial. |
| `localRepository.test.cjs` | Repositório local da versão anterior. Testa leitura de dados antigos, isolamento entre contas e gravações concorrentes. |

Os testes rodam localmente com dados de teste. As chamadas ao SDK usam respostas controladas. O GPS, a entrega de e-mail e o consentimento Google no celular dependem de testes em aparelho e de um projeto Supabase configurado.

## Organização e análise estática

A configuração do backend, o transporte HTTP e o armazenamento de sessão têm responsabilidades separadas em `src/services/`. As telas chamam o contexto e os repositórios concentram o acesso aos dados. Em `tests/helpers/compile.cjs`, os testes de componentes e serviços compartilham a transformação Babel para que a medição examine o mesmo código executado na suíte.

`scripts/lint.cjs` usa a árvore sintática do Babel para verificar JS e JSX em `App.js` e `src/`. Ele sinaliza atribuições diretas a variáveis não declaradas, `debugger`, chamadas diretas a `console`, endereços HTTP literais e padrões de chaves privadas. Um erro de sintaxe ou uma ocorrência faz o comando falhar.

## Como reproduzir

Na raiz do repositório, usando Node.js 24.20.0 e npm:

```sh
npm ci
npm run quality
```

A suíte pode rodar sem `.env`, conta de teste ou celular. Para executar cada verificação separadamente:

| Comando | Resultado |
| --- | --- |
| `npm test` | Executa as suítes de testes. |
| `npm run lint` | Analisa estaticamente o código do aplicativo. |
| `npm run coverage` | Executa os testes com a cobertura do V8 e aplica o mínimo global de 70% de linhas. |

O cálculo usa o JavaScript transformado pelo Babel com preservação das linhas. O resumo final inclui `App.js` e **todos** os arquivos JS de `src/`; arquivos que nenhum teste carrega entram com zero linhas cobertas. Testes, scripts, dependências e SQL ficam fora do percentual de JavaScript. A migração SQL tem sua própria suíte funcional.

[Repositório da entrega](https://github.com/doSantus/vai-uma-mao-ai)

# Interface mobile e ergonomia

O redesign foi planejado no [Figma — Vai uma mão aí Mobile](https://www.figma.com/design/7rM75WeN3b805vCsDXP47C) e implementado nas telas React Native existentes. O arquivo contém dez telas de referência editáveis, componentes de botão, campo, cartão e navegação, além de variáveis de cores, espaçamento e raio. Os nomes e profissionais do Figma são exemplos; o aplicativo continua usando os dados reais do Supabase.

## Decisões de interface

- Verde profundo, fundo claro levemente quente e superfícies brancas. Tokens centralizados em `src/theme/index.js`.
- Cabeçalhos consistentes com contexto, título e orientação. Tipografia nativa do sistema: Roboto no Android e San Francisco no iOS; o Figma representa a referência Android.
- Botões principais com altura mínima de 56 pontos, controles secundários com no mínimo 48 e rótulos que podem quebrar linha.
- Campos com rótulo persistente, indicação de foco, mensagens de erro e alternância de visibilidade da senha.
- Filtros de cidade/UF expansíveis para dar mais espaço aos resultados. Nome e profissão continuam disponíveis; localização e preenchimento manual permanecem dentro dos filtros.
- Cartões com profissão, cidade, descrição resumida e ações separadas para abrir e favoritar. Nenhuma avaliação ou selo de verificação fictício foi adicionado.
- Navegação inferior com ícones e rótulos, indicação da aba ativa e espaço calculado pela área segura do aparelho. A barra se recolhe ao abrir o teclado.
- Contato por WhatsApp no rodapé dos detalhes, acessível mesmo com descrição longa.
- Cadastro organizado em três seções, preservando validação, rascunho, publicação, edição e exclusão com confirmação.
- Perfil destaca a situação real do cadastro e oferece apenas ações existentes; itens desabilitados de funcionalidades futuras foram removidos.
- Conteúdo limitado a 640 pontos em telas grandes; margens menores abaixo de 360 pontos. Cidade/UF passam para uma coluna com fontes ampliadas acima de 1,3×.

As referências Figma são telas de conteúdo, não imagens usadas dentro do aplicativo. Na implementação, as alturas são flexíveis, há rolagem, safe areas, ícones Ionicons e estados reais de espera/erro. Navegação, teclado e dados dinâmicos são adaptações nativas do desenho.

## Funcionalidades preservadas

O redesign mantém o `DataProvider`, serviços de autenticação, repositório Supabase, migração SQL e hook de localização. Cadastro e confirmação por código, recuperação de senha, Google quando configurado, favoritos, filtros persistidos, paginação, rascunho, CRUD do perfil e contato externo continuam conectados aos mesmos serviços.

O autocomplete também foi corrigido para refletir categorias restauradas/limpas sem perder a digitação ao editar uma seleção. Limpar todos os filtros reinicia seu texto local. Campos do cadastro ficam desabilitados durante gravação.

## Executar

Aplicativo real, com o `.env` configurado conforme o README:

```powershell
npm ci
npx expo start --go --clear
```

Prévia visual local, sem conta e sem Supabase:

```powershell
npm run preview:ui
```

Abra `http://127.0.0.1:4173` no seu navegador. Escolha a tela e as larguras 320, 390 ou 768 no painel. A prévia usa as telas e componentes reais com React Native Web, dados fictícios e adaptadores de navegação/recursos nativos. Ela é uma ferramenta de desenvolvimento em `scripts/preview`, não é importada pelo `App.js`, não autentica, não grava no banco e não substitui o teste no celular. O endereço fica restrito a localhost. Encerre com Ctrl+C.

Os ícones da prévia usam o mesmo arquivo de fonte Ionicons instalado no projeto. O seletor de largura aproxima a geometria disponível, mas não simula teclado, safe areas, GPS ou escala de texto nativa.

## Verificação e limites

- **47 testes aprovados** com `npm test`, incluindo nove testes de componentes com React e fronteiras nativas simuladas.
- **Expo Doctor: 20/20 verificações aprovadas**.
- Exportação Hermes para Android e iOS aprovada.
- As dez telas do Figma foram inspecionadas por captura; a estrutura contém texto, frames e instâncias editáveis, sem uma imagem achatada da interface.
- A prévia foi compilada e o servidor iniciado. A conferência visual no navegador foi interrompida pela ferramenta de controle do Windows porque não conseguiu determinar a URL da janela com segurança. Portanto, a aparência renderizada da implementação ainda precisa de revisão manual.
- GPS, permissões do sistema, teclado real, leitor de tela e navegação em aparelho não foram validados nesta alteração. Os testes de componentes não comprovam integração remota.

`react-test-renderer` está alinhado à versão do React do projeto; ele emite aviso de descontinuação. É usado aqui apenas para regressões de interação com APIs nativas simuladas, sem snapshots de aparência.

### Checklist no aparelho

1. Testar login, criar conta, confirmar código, recuperar senha e Google quando habilitado.
2. Abrir e recolher filtros; digitar profissão, selecionar, editar, limpar e reabrir o aplicativo para conferir restauração.
3. Obter localização e negar permissão; em ambos os casos, confirmar que a busca/cadastro continuam utilizáveis.
4. Favoritar na busca, consultar detalhes, remover em Favoritos e conferir o coração ao voltar.
5. Salvar rascunho, retomar, publicar, editar e excluir o perfil de teste.
6. Conferir WhatsApp, rolagem dos detalhes e botão de contato no rodapé.
7. Repetir em tela pequena, com teclado aberto, fonte ampliada e leitor de tela. Conferir que o rodapé não cobre conteúdo nem os gestos do sistema.
8. Sair e entrar em outra conta para conferir isolamento dos dados.

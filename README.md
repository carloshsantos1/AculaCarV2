# Bem vindo ao AculáCar!

## Iniciando o projeto

1. Instale as dependências

   ```bash
   npm install
   ```

2. Inicie o app

   ```bash
   npx expo start
   ```

No output, você encontrará opções para abrir o app em

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), um aplicativo de ambiente isolado de testes. Ao iniciar o app um QRCode será gerado. Escaneie o QRCode e veja as alterações em tempo real.

O aplicativo está na pasta **src/app**, edite os arquivos para começar a desenvolver. Esse projeto usa o [file-based routing](https://docs.expo.dev/router/introduction), leia para entender antes de qualquer coisa.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Aprenda mais

- [Expo documentation](https://docs.expo.dev/): Aprenda os fundamentos, ou vá para os tópicos avançados com o guia [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Siga um tutorial passo a passo para desenvolver um app que roda no Android, iOS, e na web.

## Padrão de Commits

Este projeto segue a especificação [Conventional Commits](https://www.conventionalcommits.org/) para manter o histórico limpo e legível.

### Estrutura

```text
<tipo>[escopo opcional]: <descrição curta>
```

| Tipo | Quando usar | Exemplo |
| :--- | :--- | :--- |
| `feat` | Nova funcionalidade para o usuário/produto | `feat(auth): adiciona login com biometria` |
| `fix` | Correção de um bug | `fix(cart): corrige cálculo do frete` |
| `chore` | Tarefas de manutenção, setup, dependências e configs | `chore: configura NativeWind CSS` |
| `refactor` | Refatoração de código (sem criar feature nem corrigir bug) | `refactor(api): extrai validação de token` |
| `style` | Formatação de código (espaços, indentação, lint) — não é CSS | `style: aplica regras do prettier` |
| `docs` | Alterações apenas em documentação (README, comentários) | `docs: atualiza instruções de instalação` |
| `test` | Adição ou ajuste de testes automatizados | `test(login): adiciona testes unitários` |
| `perf` | Melhoria de performance | `perf(list): otimiza renderização de itens` |
| `build` | Alterações no sistema de build ou dependências externas | `build: atualiza versão do Expo SDK` |
| `ci` | Configurações de integração contínua (GitHub Actions, etc.) | `ci: adiciona workflow de testes no PR` |
| `revert` | Reverte um commit anterior | `revert: desfaz feat(auth): adiciona login` |

### Boas práticas
 - Escreva a descrição no imperativo e em letras minúsculas (adiciona, corrige, remove).

 - Não coloque ponto final na descrição.

 - Mantenha cada commit focado em uma única alteração lógica.
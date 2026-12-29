# Bunpō · Gramática japonesa

Biblioteca em português do Brasil para estudar japonês do JLPT N5 ao N2. Cada aula mostra a formação, o uso, uma ou mais frases com leitura em kana, a tradução e a função de cada trecho.

| Nível de estudo | Tópicos |
| --- | ---: |
| N5 | 125 |
| N4 | 125 |
| N3 | 139 |
| N2 | 164 |

São 553 tópicos, 573 exemplos e 2.122 trechos comentados. Os níveis são uma organização didática. O [guia do JLPT, pergunta 7 sobre as especificações](https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf) explica a ausência de uma lista oficial fechada de gramática. A seleção não garante a cobertura de todos os itens de prova.

## Estudar

- Use a tecla `/` para pesquisar em japonês, português ou rōmaji. Experimente `nagara mo`, `てくる` ou `obrigação`.
- Clique em um cartão para abrir a aula. O marcador guarda o tópico em **Salvos**. Use **Marcar como estudado** para atualizar o progresso.
- Em **Praticar**, escolha o conteúdo e a duração da rodada. Depois de responder, confira a tradução e a análise de cada trecho. Você pode refazer as questões que errou.
- Os favoritos, o progresso e as preferências ficam no navegador atual. Limpar os dados do site apaga essas informações.

## Publicar no GitHub Pages

Em **Settings → Pages → Build and deployment**, escolha **Deploy from a branch**, a branch **main**, a pasta **/(root)** e **Save**. Após a implantação, confira o endereço exibido pelo GitHub. Consulte a [documentação de publicação](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Desenvolvimento

O site é estático e não requer instalação de pacotes. Para testar, execute `python3 -m http.server 8000 --bind 127.0.0.1` na raiz do projeto e abra [localhost](http://127.0.0.1:8000/).

- `index.html` contém a estrutura da página e a política de segurança de conteúdo.
- `estilo.css` controla grade, lista, tema e adaptação às telas.
- `app.js` implementa busca, filtros, aulas, armazenamento local e treino.
- `aulas.js` contém um registro por linha, com identificadores estáveis. Em cada exemplo, a ordem é frase, leitura, tradução e pares de trecho e explicação. Preserve os identificadores para manter o progresso.
- `fuji.webp` e `icon.svg` são os recursos visuais locais.

Valide as mudanças com Node.js moderno.

```sh
node --check app.js
node --check aulas.js
node verificar.mjs
```

O teste confere identificadores, títulos, frases únicas, leituras, campos, reconstrução dos trechos e referências a arquivos. A revisão linguística continua sendo uma tarefa editorial.

## Segurança e privacidade

A aplicação dispensa cadastro, scripts externos, telemetria, formulários de envio e banco de dados. A busca e a correção funcionam localmente. O código renderiza texto com a API do DOM. A política de conteúdo recusa conexões iniciadas por scripts e restringe os recursos à própria origem. A hospedagem pode manter registros técnicos de acesso.

Não use o armazenamento local para segredos. Revise alterações no código e nos dados antes de publicá-las. Qualquer arquivo colocado em um repositório público pode ser lido por terceiros.

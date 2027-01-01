# Bunpō · Gramática japonesa

Estude japonês do JLPT N5 ao N2 em [português](https://kazulipas4.github.io/bunpo-jlpt/?lang=pt), [English](https://kazulipas4.github.io/bunpo-jlpt/?lang=en) ou [简体中文](https://kazulipas4.github.io/bunpo-jlpt/?lang=zh). Use o seletor no topo da página. O navegador mantém o idioma escolhido, os favoritos e o progresso.

Todas as 553 aulas incluem significado, formação, nota de uso e pelo menos um exemplo traduzido nos três idiomas. Em inglês e chinês, 590 exemplos têm tradução integrada e 14 aulas têm análise completa por trecho. Para as demais análises, use o tradutor local quando disponível ou abra o texto publicado no Google Tradutor. O link externo inclui o exemplo e os comentários da aula. Os exercícios usam frases com tradução disponível no idioma escolhido.

Na versão em português, cada aula traz a aba **Dia a dia**. São 1.000 diálogos curtos, incluindo variações de uma mesma situação, com 500 no N5, 160 no N4, 160 no N3 e 180 no N2. Um diálogo pode ilustrar várias estruturas do mesmo nível. Busque, por exemplo, `昼まで寝るよ` ou `vou dormir até meio-dia` e abra a aula para ver a conversa, a leitura em hiragana e a tradução. Cada fala pode virar um cartão do Anki.

Em **Praticar → Tipo de frase**, escolha **Dia a dia · Responder** ou **Dia a dia · Iniciar a conversa**. Compare sua fala com a sugestão e marque o que deseja repetir. O treino é de autoavaliação e aceita outras maneiras de dizer a mesma coisa.

Os dicionários têm 232.883 grafias em japonês–português, 301.663 em japonês–inglês e 12.693 em japonês–chinês. Consulte as [fontes e licenças](dados/creditos.txt).

| Nível de estudo | Tópicos |
| --- | ---: |
| N5 | 125 |
| N4 | 125 |
| N3 | 139 |
| N2 | 164 |

São 553 tópicos, 1.679 exemplos e 6.383 trechos comentados em português. Os níveis são uma organização didática. O [guia do JLPT, pergunta 7 sobre as especificações](https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf) explica a ausência de uma lista oficial fechada de gramática. A seleção não garante a cobertura de todos os itens de prova.

## Estudar

- Use a tecla `/` para pesquisar em japonês, no idioma escolhido ou em rōmaji. Experimente `nagara mo`, `てくる` ou `obrigação`.
- Clique em um cartão para abrir a aula. O marcador guarda o tópico em **Salvos**. Use **Marcar como estudado** para atualizar o progresso.
- Em **Praticar**, escolha o conteúdo e a duração da rodada. Depois de responder, confira a tradução e a análise de cada trecho. Você pode refazer as questões que errou.
- Os favoritos, o progresso e as preferências ficam no navegador atual. Limpar os dados do site apaga essas informações.

## Escrita à mão

Em **Escrita**, **Kanjis** e **Kana**, ajuste a tolerância para praticar com o dedo, caneta ou mouse. **Guiado** mostra o caminho do próximo traço. **Memória** oculta o modelo. A correção considera direção, posição, forma e comprimento. O resultado é uma estimativa.

No modo **Livre**, desenhe um caractere por vez e faça uma pausa. Toque em uma sugestão para abrir o dicionário. O reconhecimento compara a forma, a quantidade e a ordem dos traços com os modelos do KanjiVG incluídos no site. Os desenhos ficam no navegador. Caracteres parecidos podem aparecer juntos. O modo Livre não atribui nota.

## Perfis e competições

Os perfis são opcionais e ficam no armazenamento local do navegador. Os dados do perfil são criptografados com AES-GCM usando uma chave derivada da senha com PBKDF2-SHA-256. A sessão é mantida neste navegador até sair, com chave não exportável no IndexedDB. Em dispositivos compartilhados, saia ao terminar. Não há servidor de contas nem recuperação de senha. Exporte uma cópia protegida para transferir o perfil.

Nas competições, o nome do perfil preenche o campo de nome automaticamente. Visitantes também podem escolher um nome. Os nomes são exibidos aos participantes e não representam identidades verificadas.

As salas ao vivo usam um broker MQTT público com mensagens criptografadas no navegador. O convite contém a chave da sala. Compartilhe-o apenas com o oponente. O anfitrião controla a partida, portanto a pontuação ainda não tem validação independente no servidor.

## Desenvolvimento e segurança

Consulte [SECURITY.md](SECURITY.md) para conhecer os limites de segurança, relatar vulnerabilidades e executar os testes. As orientações de contribuição estão em [CONTRIBUTING.md](CONTRIBUTING.md).

Ao alterar JavaScript ou CSS carregado pela página, execute `node scripts/integridade.cjs` e inclua o index.html atualizado no commit.

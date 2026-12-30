# Segurança

## Relatar uma vulnerabilidade

Use a opção de relato privado em Security → Report a vulnerability no GitHub, quando disponível. Evite publicar credenciais, dados pessoais, backups e links de salas em issues públicas. Se o canal privado estiver indisponível, solicite um meio de contato privado sem divulgar detalhes exploráveis.

## Limites atuais

O Bunpō é um site estático. Os perfis e o progresso ficam no navegador. A senha deriva uma chave com PBKDF2-SHA-256 e os dados do perfil são criptografados com AES-GCM. Para manter a sessão, uma chave não exportável fica no IndexedDB até a saída. Código malicioso executado na mesma origem pode usar essa chave enquanto a sessão estiver disponível. Em dispositivos compartilhados, saia da conta ao terminar.

As páginas de um mesmo domínio github.io compartilham a origem do navegador. Um domínio dedicado pode isolar a origem de outros projetos. Perfis locais não fornecem autenticação centralizada, recuperação de senha ou permissões verificadas por servidor.

As salas ao vivo usam um broker MQTT público. O convite contém a chave da sala, e quem tiver o link pode participar. A pontuação depende do anfitrião. Para competição com resultados confiáveis ou perfis públicos, será necessário um backend com autenticação, autorização e validação de resultados.

A política CSP e os hashes de integridade restringem os scripts carregados pela página. Isso não protege contra comprometimento da conta GitHub, da publicação ou de outros recursos com acesso à mesma origem.

## Verificações

Execute com Node.js 24

```sh
node scripts/integridade.cjs --check
node sessao.test.cjs
node seguranca.test.cjs
node verificar.mjs
```

Depois de alterar arquivos JavaScript ou CSS carregados pelo index.html, execute `node scripts/integridade.cjs` e inclua o index.html atualizado no commit. Os testes automatizados não substituem uma auditoria de segurança ou testes reais entre dispositivos.

A integração Anki lembra a preferência e, se usada, a chave de API criptografada no IndexedDB deste navegador. Código malicioso na mesma origem pode usar a chave enquanto ela estiver armazenada. Use Desconectar no painel Anki para remover a preferência e a chave lembrada.

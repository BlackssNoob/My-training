# Meu Ano — Planejamento pessoal

Site estático para planejar o ano, cadastrar objetivos com imagens, acompanhar conclusões e montar uma retrospectiva.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `meu-planejamento`).
2. Envie `index.html`, `styles.css`, `app.js` e este `README.md` para a raiz do repositório.
3. Abra **Settings → Pages**.
4. Em **Build and deployment**, selecione **Deploy from a branch**.
5. Escolha a branch `main` e a pasta `/ (root)`, depois salve.
6. Aguarde a publicação e abra o endereço informado pelo GitHub.

## Dados e privacidade

- Os objetivos, seções e preferências são salvos no `localStorage` do navegador.
- Imagens são redimensionadas e comprimidas no próprio navegador antes de serem salvas.
- Use **Configurações → Exportar meus dados** para baixar um backup JSON.
- A importação substitui os dados atuais; faça um backup antes.
- Os dados não são sincronizados entre dispositivos ou navegadores.

## Retrospectiva

A retrospectiva é liberada a partir de 1º de dezembro do ano selecionado. Ela usa os objetivos marcados como concluídos e suas imagens para montar o resumo.

## Observações

O site usa Lucide via CDN para os ícones e Google Fonts para as fontes. O restante é HTML, CSS e JavaScript puro, sem servidor ou build.

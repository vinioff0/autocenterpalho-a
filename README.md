# AutoCenter Palhoça — site institucional

Site estático (HTML, CSS e JavaScript puro) da oficina AutoCenter Palhoça, no Centro de Palhoça/SC.
Não precisa de build nem de instalação: é só publicar os arquivos.

## Estrutura

```
index.html            página principal
404.html              página de erro
robots.txt            regras para buscadores
favicon.svg           ícone da aba
apple-touch-icon.png  ícone do iPhone
assets/css/style.css  estilos
assets/js/config.js   dados da empresa (WhatsApp, telefone, endereço, horários, redes)
assets/js/main.js     interações e animações
assets/motor/         motor de animações por rolagem (não editar)
public/images/        imagens otimizadas
```

## Antes de publicar

1. Preencha os dados reais em `assets/js/config.js`. Os campos vazios aparecem no site como "A confirmar".
2. Com o domínio definido, troque os endereços relativos das tags `og:` e `canonical` no `index.html`
   pelo endereço completo e descomente a linha `Sitemap` no `robots.txt`.

## Ver localmente

Abra o `index.html` num servidor local, por exemplo a extensão Live Server do VS Code.

## Publicar no GitHub Pages

Settings → Pages → Branch `main`, pasta `/ (root)` → Save.

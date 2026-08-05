# Sistema de Vendas

Aplicação web (PWA) para gestão de vendas de pequenos negócios: cadastro de fornecedores/contatos, catálogo de produtos, registro de vendas, comissões e relatórios — tudo rodando 100% no navegador, sem necessidade de servidor.

Projeto pessoal desenvolvido para ir além do conteúdo do curso, testando integração com API externa, persistência local e recursos de PWA.

## Funcionalidades

- **Dashboard (Home)** — visão geral das vendas
- **Cadastro** — contatos/fornecedores, com preenchimento automático de cidade/UF a partir do CEP via [API ViaCEP](https://viacep.com.br/)
- **Catálogo** — cadastro e listagem de produtos
- **Vendas** — registro de vendas com múltiplos itens por venda (modal de venda)
- **Histórico de Vendas** — consulta das vendas já realizadas, com filtro por fornecedor
- **Comissões** — cálculo/visualização de comissões
- **Relatório de Vendas** — relatório com opção de impressão
- **Exportação/backup em XML** — a aplicação avisa ao sair da página para exportar os dados e não perdê-los (dados ficam salvos em `localStorage`)
- **PWA** — instalável e com suporte a uso offline (`manifest.json` + `sw.js`)

## Stack

- JavaScript (vanilla)
- HTML5 / CSS3
- [ViaCEP](https://viacep.com.br/) para consulta de endereço por CEP
- `localStorage` para persistência dos dados no navegador
- Service Worker + Web App Manifest (PWA)
- Font Awesome (ícones)

## Como rodar localmente

Não há dependências para instalar — é um projeto front-end puro.

```bash
git clone https://github.com/rnnbernardi/sistema-vendas.git
cd sistema-vendas
```

Abra o `index.html` diretamente no navegador, ou sirva a pasta com qualquer servidor estático (necessário para o Service Worker funcionar corretamente), por exemplo:

```bash
npx serve .
```

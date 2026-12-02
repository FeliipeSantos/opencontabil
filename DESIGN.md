---
name: opencontabil
description: Painel de controle do escritório contábil — escuro azul-marinho, azul institucional e estados legíveis num relance.
colors:
  institutional-blue: "#3B82F6"
  institutional-blue-hover: "#60A0FA"
  button-blue: "#2563EB"
  button-blue-hover: "#1D4ED8"
  blue-selected: "rgba(59, 130, 246, 0.16)"
  night-app: "#0B111B"
  night-card: "#121A27"
  night-subtle: "#161F2E"
  night-muted: "#1C2636"
  night-elevated: "#182233"
  night-border: "#232E40"
  night-border-strong: "#33415A"
  title-ink: "#EEF2F8"
  text-body: "#D8DFE8"
  text-muted: "#9AA6B8"
  text-subtle: "#808DA3"
  tone-info: "#7EB0FA"
  tone-success: "#5CC98F"
  tone-warning: "#F2B65A"
  tone-danger: "#F2867B"
  tone-neutral: "#A9B4C4"
  paper-app: "#F3F6FB"
  paper-card: "#FFFFFF"
  paper-border: "#E3E8EF"
  paper-blue: "#1E6BE6"
  paper-navy: "#0B2A4A"
  paper-text: "#0F1E33"
  paper-text-subtle: "#5F6E82"
  brand-bar-light: "#63B9FF"
  brand-bar-mid: "#2E96FF"
  brand-bar-deep: "#1F6BEA"
typography:
  page-title:
    fontFamily: "'Geist Variable', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "23px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  section:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
  card-title:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
  stat:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.02em"
    fontFeature: "'tnum'"
  body:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  support:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  label:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
rounded:
  badge: "6px"
  field: "8px"
  card: "12px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
components:
  button-primary:
    backgroundColor: "{colors.button-blue}"
    textColor: "#FFFFFF"
    rounded: "{rounded.field}"
    height: "34px"
  button-primary-hover:
    backgroundColor: "{colors.button-blue-hover}"
  button-default:
    backgroundColor: "{colors.night-subtle}"
    textColor: "{colors.text-body}"
    rounded: "{rounded.field}"
    height: "34px"
  input:
    backgroundColor: "{colors.night-card}"
    textColor: "{colors.text-body}"
    rounded: "{rounded.field}"
    height: "34px"
  card:
    backgroundColor: "{colors.night-card}"
    rounded: "{rounded.card}"
    padding: "16px"
  stat-card:
    backgroundColor: "{colors.night-card}"
    rounded: "{rounded.card}"
    padding: "18px 20px"
  nav-item:
    textColor: "{colors.text-body}"
    rounded: "{rounded.pill}"
    height: "36px"
    padding: "0 14px"
  nav-item-active:
    backgroundColor: "{colors.blue-selected}"
    textColor: "{colors.tone-info}"
  status-badge:
    rounded: "{rounded.badge}"
    height: "20px"
    padding: "0 8px"
    typography: "{typography.label}"
  chip:
    rounded: "{rounded.pill}"
    height: "20px"
    padding: "0 8px"
    typography: "{typography.label}"
---

# Design System: opencontabil

## Overview

**Creative North Star: "O Painel de Controle"**

O opencontabil é um instrumento de trabalho: o contador abre de manhã e lê, num relance, o que mudou na legislação, o que vence, quem deve e em que pé estão os projetos. Cada tela se comporta como um painel de instrumentos — superfícies escuras e calmas que não competem com a informação, e cor reservada para estado (vencido, pago, lido, concluído). O azul institucional é o ponteiro: marca a ação principal, o item selecionado e o foco, e quase nada mais.

A densidade é de ferramenta, não de vitrine: tabelas compactas, cards com título curto, indicadores com número grande e tabular. Os componentes são firmes e diretos — bordas visíveis, botões com contorno claro, ações sempre à vista no cabeçalho da página. Padrões que o contador já conhece (Trello nos Quadros, planilha nas tabelas, menu de grupos no topo) são aproveitados em vez de reinventados.

Os dois esquemas têm o mesmo peso. O escuro é o padrão de abertura; o claro ("Claro" no menu do perfil, e o papel do relatório A4 em qualquer aparência) usa a mesma estrutura de tokens com valores próprios. Todo componente lê só variáveis CSS e precisa funcionar nos dois sem saber em qual está.

**Key Characteristics:**
- Fundo azul-noite em camadas tonais (app → card → sutil → elevado), sem gradientes decorativos.
- Um único acento: o azul institucional. Verde, âmbar, vermelho e cinza só como escala semântica de estado.
- Geist em todo o sistema; números tabulares em tabelas e indicadores.
- Cantos suaves e consistentes: 6 / 8 / 12 px e pílula.
- Cabeçalho de página com título, ações à direita e, quando a página rola, linha divisória fixa.

## Colors

Azul-noite profundo com um acento institucional único e uma escala semântica de cinco tons, espelhada em versão clara para o tema "Claro" e para o papel.

### Primary
- **Azul Institucional** (`institutional-blue`): botão primário, link, aba ativa, barra de progresso, contorno de foco e pílula do módulo aberto. No papel vira `paper-blue`, um pouco mais escuro para contraste em branco.
- **Azul Selecionado** (`blue-selected`): fundo translúcido do item selecionado (pílula da navegação, opção de menu e de select).

### Neutral
- **Noite do App** (`night-app`): fundo da página inteira e do cabeçalho fixo.
- **Noite do Card** (`night-card`): cards, tabelas, campos — a superfície principal de conteúdo.
- **Noite Sutil / Noite Fosca** (`night-subtle`, `night-muted`): cabeçalho de tabela, botão padrão, trilha de progresso, fundo das listas do Kanban.
- **Noite Elevada** (`night-elevated`): tudo que flutua — dropdown, popover, modal.
- **Bordas** (`night-border`, `night-border-strong`): divisórias e contorno de card; a forte delimita controles (botão, campo).
- **Tinta de Título** (`title-ink`): títulos de página e de card, valores dos indicadores.
- **Texto** (`text-body`, `text-muted`, `text-subtle`): corpo, apoio e metadados, nessa ordem de ênfase.

### Escala semântica (tones)
Cada tom tem `fg`, `bg` translúcido, `border` e `solid` (veja `frontend/src/theme.ts`).
- **Info** (`tone-info`): em andamento, informação, hover de cartão do Kanban.
- **Sucesso** (`tone-success`): concluído, pago, prazo cumprido.
- **Atenção** (`tone-warning`): vence hoje ou amanhã, fazendo.
- **Perigo** (`tone-danger`): vencido, atrasado, erro, exclusão.
- **Neutro** (`tone-neutral`): a fazer, sem estado, chips de assunto.

Para ícones em círculo existe uma segunda escala, `iconTones` (blue, green, orange, purple, red, gray), só decorativa de categoria.

### Named Rules
**The One Pointer Rule.** Azul institucional é o único acento. Se algo precisa chamar atenção e não é a ação principal, a seleção ou o foco, ele usa a escala semântica — nunca um segundo azul ou uma cor de marca nova.

**The Color Means State Rule.** Verde, âmbar e vermelho significam concluído, perto do prazo e vencido em todos os módulos. Não usar essas cores como decoração.

**The Variables Only Rule.** Componentes leem `colors`, `tones`, `iconTones` e `shadows` (variáveis CSS). Hex literal em componente quebra o tema claro e o papel.

## Typography

**Display Font:** Geist Variable (com system-ui, Segoe UI, Roboto)
**Body Font:** Geist Variable

**Character:** Uma família só, geométrica e neutra, com peso 600 para títulos e 500 para rótulos e números. A hierarquia vem de tamanho e peso, não de troca de fonte.

### Hierarchy
- **Page Title** (600, 23px, 1.2, -0.015em): título de cada módulo, na `Page`.
- **Section** (600, 18px): títulos de seção dentro da página.
- **Card Title** (600, 15px): título do `SectionCard` e de modais.
- **Stat** (500, 26px, 1.2, -0.02em, tabular): valor dos indicadores; 18px na variante pequena (datas e textos).
- **Body** (400, 14px, 1.5): texto padrão, campos e botões (botões em 500).
- **Support** (400, 13px): descrição de página, células de tabela, navegação do topo (500).
- **Label** (500, 11px): badges de status e chips.

### Named Rules
**The Tabular Numbers Rule.** Todo número que se compara em coluna (tabela, indicador, valor em R$) usa `font-variant-numeric: tabular-nums`.

## Layout

Área principal com largura máxima de 1440px, centralizada, com respiro de 24px no topo e 32px nas laterais (20/16px abaixo de 768px). Os blocos da página se empilham com 20px entre si. Cabeçalho global fixo de 64px; abaixo dele, o cabeçalho da página (`Page`) com título à esquerda e ações à direita, que quebram de linha em telas estreitas. Com `stickyHeader`, o cabeçalho da página fica fixo sob o global, com fundo `night-app` e linha divisória inferior.

Indicadores em grade automática (`StatGrid`, mínimo 160px por coluna, 12px de espaço). Espaçamento em múltiplos de 4px (escala `spacing`). Telas de trabalho que precisam de largura (Quadros) podem passar de 1440px, mantendo o mesmo cabeçalho.

Em celular (< 768px) a navegação do topo vira gaveta lateral; tudo precisa caber sem rolagem horizontal da página (o Kanban rola dentro da sua área).

Impressão: A4 paisagem, sem margem de página, só o relatório, em esquema claro.

## Elevation & Depth

Híbrido: a profundidade vem primeiro das camadas tonais (app → card → elevado) e da borda de 1px; a sombra só reforça. No escuro as sombras são pretas e curtas, quase só um aterramento; no claro são azul-acinzentadas e suaves.

### Shadow Vocabulary
- **sm**: cards e indicadores em repouso.
- **md**: hover de card clicável, dropdowns e popovers.
- **lg**: modais e gavetas.
- **accent**: brilho azul só sob a ação principal da página (botão "Novo …").

Texto branco sobre cor cheia usa `onSolid`, e o azul cheio por trás dele é `blueSolid` (o mesmo `button-blue`): nunca o azul de destaque, que fica abaixo de 4,5:1.

### Named Rules
**The Lift On Intent Rule.** Card clicável sobe 1px e passa de `sm` para `md` no hover, com borda forte. Card que não é clicável não reage ao mouse.

**The Still On Request Rule.** Movimento explica, não enfeita: retorno 0,15 s, mudança de estado 0,2 s, mudança de lugar 0,28 s com desaceleração `cubic-bezier(0.16, 1, 0.3, 1)` (tokens `motion` em `theme.ts`). Quando o sistema pede "reduzir movimento" (`REDUCED_MOTION`), nada desliza nem cresce: cor, borda, sombra e opacidade continuam mudando, e os menus e janelas do Ant Design aparecem sem zoom. Lista movida pelo menu desliza até o lugar novo; com movimento reduzido, só pisca no lugar.

## Shapes

Cantos suaves e consistentes, sem formas orgânicas: 6px em badges, 8px em campos, botões, itens de menu e cartões do Kanban, 12px em cards e indicadores, pílula na navegação do topo e nos chips. Ícones de indicador ficam em círculo de fundo translúcido (`IconCircle`). Bordas de 1px em todo contêiner.

## Components

### Buttons
Firmes e diretos: ação visível, sem sombra.
- **Shape:** canto de campo (8px), altura 34px (26 pequeno, 40 grande), peso 500.
- **Primary:** texto branco sobre `button-blue` no escuro (um tom mais fundo que o azul de destaque, para 5,2:1) e `paper-blue` no claro; uma ação primária por cabeçalho de página.
- **Default:** fundo `night-subtle` com borda forte `night-border-strong`.
- **Hover / Focus:** o primário escurece (`button-blue-hover`), mantendo o texto legível; foco com anel azul de 2px e afastamento de 2px.
- **Danger:** só para excluir, sempre com confirmação.

### Chips
- **Style:** pílula de 20px, fundo e texto do tom neutro, 11px/500.
- **Uso:** assuntos, fontes, etiquetas sem estado.

### Status Badge
- **Style:** canto 6px, 20px de altura, fundo translúcido e texto do tom, ponto de 6px antes do texto.
- **Uso:** relevância, status e prazo em todos os módulos (mesma escala), e mantém a cor na impressão.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** `night-card`, borda `night-border`.
- **Shadow Strategy:** `sm` em repouso (veja Elevation).
- **Internal Padding:** 16px; cabeçalho de 52px com título de card e controles à direita, que quebram de linha.

### Stat Card (indicador)
Ícone em círculo de 48px, rótulo 13px/500 em `text-muted`, valor 26px tabular em `title-ink` (ou na cor do tom), linha de apoio sempre reservada para alinhar a altura da fileira. Clicável quando abre uma lista filtrada.

### Inputs / Fields
- **Style:** fundo de card, borda forte, canto 8px, altura 34px.
- **Focus:** borda azul com halo de 3px azul a 25%.

### Navigation
Barra global de 64px com a marca à esquerda, módulos ao centro e perfil à direita. Cada módulo ou grupo é uma pílula de 36px, texto 13px/500; hover com fundo `night-muted`; módulo aberto em pílula `blue-selected` com texto `tone-info`. Grupos (Inteligência Contábil, Gestão Contábil, Controle) abrem um menu com os módulos, item selecionado nas mesmas cores da pílula. Em celular, gaveta lateral de 280px com menu em árvore.

### Kanban Card (Quadros)
Cartão no fluxo Trello: fundo de card, borda 1px, canto 8px, sombra `sm`. No hover ou foco do teclado, borda e anel de 1px em `tone-info`; o círculo de concluir surge no início do título (0,2s ao entrar, 0,3s ao sair) e o título desliza 22px sem mudar a altura do cartão; botões redondos de 26px no canto. Etiquetas coloridas acima do título, badges de prazo/descrição/comentários/checklist abaixo.

## Do's and Don'ts

### Do:
- **Do** usar `Page` em todo módulo: título, ações à direita e `stickyHeader` quando a página rola.
- **Do** tirar toda cor, tamanho, canto e sombra de `frontend/src/theme.ts`; estilos inline são proibidos pelo lint.
- **Do** mostrar estado pela escala semântica (`StatusBadge`, `tones`) para que o contador saiba sem abrir o item.
- **Do** conferir toda tela nos dois esquemas (Escuro e Claro) e o relatório em papel.
- **Do** manter o tamanho dos elementos estável em hover: animar com `transform` e `opacity`, não com largura ou altura.

### Don't:
- **Don't** criar um segundo acento ou usar azul para algo que não é ação, seleção ou foco.
- **Don't** usar verde, âmbar ou vermelho como decoração.
- **Don't** escrever hex literal em componente: só as variáveis do tema.
- **Don't** fazer um card ou cartão mudar de tamanho no hover e empurrar o que está abaixo.
- **Don't** trocar o padrão da plataforma por um layout próprio de módulo (ex.: tela cheia colorida); o módulo novo entra com o mesmo cabeçalho e área principal.

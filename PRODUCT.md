# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Um único usuário: o contador dono do escritório, que opera tudo sozinho. Usa principalmente no computador, aberto durante o expediente, e consulta também pelo celular. Não há equipe nem acesso de clientes; os clientes só veem o que ele exporta (os PDFs de status report).

## Product Purpose

Sistema interno do escritório contábil que reúne, num lugar só, o acompanhamento da legislação e a gestão do escritório:

- **Inteligência Contábil:** Publicações (coleta diária de atualizações fiscais, tributárias e trabalhistas em fontes oficiais, com marcação de lidas e ignoradas) e Calendário (obrigações, prazos e início de vigência, só de atos oficiais e sempre com o trecho do ato).
- **Gestão Contábil:** Clientes, Recebimentos (saldo, crédito e em aberto por cliente) e Geração de DAS dos MEI.
- **Controle:** Portal de Projetos (status report com atividades, subatividades e pontos de atenção, exportado em PDF A4) e Quadros (Kanban no estilo Trello).
- **Visão Geral:** painel inicial com prazos, projetos, documentos alterados e publicações (sem dados da Gestão Contábil).

Sucesso é o contador não perder prazo nem mudança de legislação, saber quem deve o quê, e apresentar o andamento dos projetos aos clientes sem depender de várias ferramentas pagas.

## Positioning

Feito sob medida para a rotina de um escritório, auto-hospedado e com os dados sob controle do próprio contador. Junta o que normalmente fica espalhado entre sistema contábil, Trello, planilhas e leitura de diários oficiais. As publicações e datas vêm só de fontes oficiais e citam o ato: a informação serve para decidir, não é resumo de blog.

## Operating Context

- Uso diário: abrir Publicações e Calendário para ver o que mudou e o que vence; marcar como lida ou ignorada.
- Mensal: lançar recebimentos, gerar e conferir os DAS (emitidos à mão no PGMEI e enviados ao sistema).
- Projetos: atualizar o status report e exportar o PDF para o cliente.
- Quadros: pendências contábeis e fiscais por cliente, no fluxo Trello (listas, cartões, etiquetas, checklist, prazo).
- Hospedagem: VPS própria com Docker; um banco SQLite.

## Capabilities and Constraints

- Web: Flask + SQLite no backend; React + TypeScript + Ant Design 5 + styled-components no frontend. Tema por tokens em `frontend/src/theme.ts`; estilos inline proibidos pelo lint.
- Interface toda em português do Brasil, com termos contábeis e fiscais (competência, DAS, MEI, CNPJ, CONFAZ, NF-e, IBS).
- Todos os módulos ficam sempre disponíveis. A Gestão Contábil (Clientes, Recebimentos, Geração de DAS) pode pedir um PIN, definido em Ajustes > Perfil, e fica fora da Visão Geral.
- Dados de clientes nunca vão para o repositório.
- A análise por IA das publicações (impacto, quem é afetado, providência) existe parcialmente (resumo com nível de confiança) e segue em evolução.
- Emissão automática do DAS não existe: exigiria a API Integra Contador do Serpro (contratação com e-CNPJ).

## Brand Commitments

- Nome: opencontabil.
- Voz: português direto e sem jargão de software; explica em termos da rotina do escritório.

## Evidence on Hand

- Fontes oficiais monitoradas listadas em `docs/fontes-oficiais.md`.
- Não há depoimentos, clientes citáveis, métricas ou preços: o produto é de uso próprio e não deve ganhar claims desse tipo.

## Product Principles

1. **Fonte oficial primeiro.** Toda data ou publicação aponta para o ato que a sustenta; o que não tem ato não vira prazo.
2. **Um lugar só.** Cada nova rotina do escritório entra como módulo do sistema, com o mesmo padrão de tela, em vez de outra ferramenta.
3. **Bater o olho e saber.** Estado visível sem abrir nada: lido/ignorado, vencido, pago, em aberto, concluído.
4. **Do jeito do escritório.** As escolhas seguem a rotina real do contador; padrões conhecidos (Trello, planilhas) são aproveitados quando ele já os usa.
5. **Apresentável ao cliente.** O que sai do sistema para o cliente (PDFs) precisa estar pronto para entregar, sem retoques.

## Accessibility & Inclusion

Sem requisito específico estabelecido. Deve funcionar bem em telas de computador e de celular.

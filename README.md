# tui-pipew

Uma TUI (Terminal User Interface) minimalista para gerenciar dispositivos de áudio do PipeWire diretamente no terminal.

## O que faz

- Listar todos os sinks (saídas) e sources (entradas) disponíveis
- Ver quais aplicações estão reproduzindo áudio e em qual dispositivo
- Mover uma aplicação específica para um sink diferente em tempo real
- Definir o sink e source padrão do sistema
- Controlar volume e mute por dispositivo ou por aplicação

## Escopo

O projeto é propositalmente simples. Ele não substitui ferramentas como `pavucontrol`, mas oferece uma alternativa leve e navegável pelo teclado para quem vive no terminal. Nenhuma configuração persistente de roteamento, nenhuma edição de arquivos Lua do WirePlumber — apenas controle rápido do estado atual do PipeWire.

## Dependências

- `pipewire` — servidor de áudio
- `wireplumber` — session manager (fornece o `wpctl`)
- `pw-dump`, `pw-metadata` — utilitários do PipeWire (incluídos no pacote `pipewire`)

## Referência de comandos

Ver [`CLI-INSTRUCT.md`](./CLI-INSTRUCT.md) para todos os comandos de backend usados pela TUI.

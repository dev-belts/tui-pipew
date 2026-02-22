# CLI-INSTRUCT.md

Comandos de linha de comando do PipeWire/WirePlumber usados como backend da TUI.
Todos os IDs numéricos são obtidos dinamicamente via `wpctl status` ou `pw-dump`.

---

## Inspecionar o estado atual

```bash
# Visão geral: sinks, sources, streams ativos e seus IDs
wpctl status

# Detalhes completos de um nó específico (device, app stream, etc.)
wpctl inspect <ID>

# Lista curta de todos os nós (nodes) registrados
pw-cli dump short Node

# Estado completo em JSON (útil para parsear com jq)
pw-dump

# Monitor em tempo real do grafo PipeWire
pw-top
```

---

## Encontrar aplicações por nome

```bash
# Obter o ID de um node pelo nome da aplicação (ex: "firefox", "mpv", "spotify")
pw-dump | jq '.[] | select(.type == "PipeWire:Interface:Node") | select(.info.props["application.name"] == "NOME_APP") | {id, name: .info.props["node.name"]}'

# Listar todos os streams de áudio ativos com nome e ID
pw-dump | jq '.[] | select(.type == "PipeWire:Interface:Node") | select(.info.props["media.class"] == "Stream/Output/Audio") | {id, app: .info.props["application.name"], node: .info.props["node.name"]}'

# Listar todos os sinks disponíveis com ID e nome
pw-dump | jq '.[] | select(.type == "PipeWire:Interface:Node") | select(.info.props["media.class"] == "Audio/Sink") | {id, name: .info.props["node.name"], desc: .info.props["node.description"]}'

# Listar todos os sources disponíveis
pw-dump | jq '.[] | select(.type == "PipeWire:Interface:Node") | select(.info.props["media.class"] == "Audio/Source") | {id, name: .info.props["node.name"], desc: .info.props["node.description"]}'
```

---

## Mover uma aplicação para um dispositivo específico

```bash
# Mover o stream de uma app para um sink (por ID numérico do sink)
pw-metadata <STREAM_NODE_ID> target.node <SINK_NODE_ID>

# Alternativa: mover pelo node.name do sink (string)
pw-metadata <STREAM_NODE_ID> target.object <SINK_NODE_NAME>

# Exemplo prático: mover firefox (ID 57) para headset (ID 42)
pw-metadata 57 target.node 42

# Ver o metadata atual de um node (qual target está definido)
pw-metadata <STREAM_NODE_ID>
```

> O WirePlumber honra a chave `target.node` / `target.object` no metadata para relink em tempo real, desde que o stream não tenha `node.dont-move = true`.

---

## Definir dispositivo padrão

```bash
# Definir sink padrão (saída de áudio padrão do sistema)
wpctl set-default <SINK_ID>

# Definir source padrão (entrada de áudio padrão)
wpctl set-default <SOURCE_ID>

# Remover o padrão definido (volta ao automático)
wpctl clear-default <ID>
```

Aliases especiais usáveis em scripts:
- `@DEFAULT_SINK@` — resolve para o sink padrão atual
- `@DEFAULT_SOURCE@` — resolve para o source padrão atual

---

## Volume e mute

```bash
# Ver volume atual de um dispositivo ou stream
wpctl get-volume <ID>
wpctl get-volume @DEFAULT_SINK@

# Definir volume (formatos aceitos: 0.0–1.5, 50%, 10%+, 5%-)
wpctl set-volume <ID> 0.8
wpctl set-volume <ID> 50%
wpctl set-volume <ID> 10%+        # incremento relativo
wpctl set-volume @DEFAULT_SINK@ 5%-

# Limitar volume máximo ao definir
wpctl set-volume <ID> 80% --limit 1.0

# Afetar todos os nodes de um processo pelo PID
wpctl set-volume --pid <PID> 0.5

# Mute / unmute / toggle
wpctl set-mute <ID> 1
wpctl set-mute <ID> 0
wpctl set-mute <ID> toggle
wpctl set-mute @DEFAULT_SINK@ toggle
```

---

## Perfis e rotas de dispositivos

```bash
# Ver perfis disponíveis de um device
wpctl inspect <DEVICE_ID>

# Trocar o perfil de um dispositivo (0 = off, outros índices variam por device)
wpctl set-profile <DEVICE_ID> <PROFILE_INDEX>

# Trocar a rota de um dispositivo (ex: saída frontal vs. traseira)
wpctl set-route <DEVICE_ID> <ROUTE_INDEX>
```

---

## Conexões de portas (baixo nível)

```bash
# Listar portas de saída disponíveis
pw-link --output

# Listar portas de entrada disponíveis
pw-link --input

# Conectar uma porta de saída a uma de entrada (por nome)
pw-link <OUTPUT_PORT> <INPUT_PORT>

# Desconectar
pw-link --disconnect <OUTPUT_PORT> <INPUT_PORT>

# Listar links ativos
pw-link --links
```

---

## Metadata do sistema

```bash
# Ver configurações internas do WirePlumber (sample-rate, etc.)
pw-metadata -n settings

# Ver todo o metadata atual (targets definidos, defaults, etc.)
pw-metadata
```

---

## Fontes

- [wpctl — WirePlumber documentation](https://pipewire.pages.freedesktop.org/wireplumber/tools/wpctl.html)
- [pw-cli — PipeWire docs](https://docs.pipewire.org/page_man_pw-cli_1.html)
- [pw-dump — PipeWire docs](https://docs.pipewire.org/page_man_pw-dump_1.html)
- [pw-metadata — PipeWire docs](https://docs.pipewire.org/page_man_pw-metadata_1.html)
- [PipeWire — ArchWiki](https://wiki.archlinux.org/title/PipeWire)
- [WirePlumber — ArchWiki](https://wiki.archlinux.org/title/WirePlumber)
- [Handy PipeWire commands](https://kowalcj0.github.io/2022/01/09/handy-pipewire-commands-and-tools/)

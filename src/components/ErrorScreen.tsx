import React from "react";
import { Box, Text, useApp, useInput } from "ink";

interface ErrorScreenProps {
  message: string;
}

const VARIANTS = [
  {
    face: "(╯°□°)╯︵ ┻━┻",
    line: "PipeWire virou a mesa e foi embora.",
  },
  {
    face: "ε=(´ο｀*))) ブ",
    line: "PipeWire saiu correndo e não olhou pra trás.",
  },
  {
    face: "¯\\_(ツ)_/¯",
    line: "Som? Nunca ouvi falar disso.",
  },
  {
    face: "ᕕ( ᐛ )ᕗ",
    line: "PipeWire foi tomar um café. Não voltou.",
  },
  {
    face: "╥﹏╥",
    line: "Silêncio absoluto. Nem o daemon quer saber.",
  },
  {
    face: "(ó_ò。)",
    line: "Áudio? Nunca foi real. Era ilusão.",
  },
  {
    face: "┻━┻ ︵ヽ(`Д´)ﾉ︵ ┻━┻",
    line: "PipeWire derrubou TODAS as mesas.",
  },
];

const NEEDS = [
  { icon: "🔧", cmd: "pipewire --version", desc: "PipeWire instalado e rodando" },
  { icon: "🔧", cmd: "wpctl status",       desc: "WirePlumber ativo"           },
  { icon: "🔍", cmd: "pw-dump",            desc: "pw-dump disponível no PATH"  },
];

export const ErrorScreen: React.FC<ErrorScreenProps> = ({ message }) => {
  const { exit } = useApp();
  const variant = VARIANTS[Math.floor(Math.random() * VARIANTS.length)];

  useInput(() => exit());

  return (
    <Box flexDirection="column" alignItems="center" marginTop={1}>

      {/* Header */}
      <Box borderStyle="double" borderColor="red" paddingX={4} paddingY={0} marginBottom={1}>
        <Text bold color="red">  @dev-belts/tui-pipew  —  Houston, temos um problema  </Text>
      </Box>

      {/* Face + punchline */}
      <Box flexDirection="column" alignItems="center" marginBottom={1}>
        <Text bold color="yellow">{variant.face}</Text>
        <Text color="yellow">{variant.line}</Text>
      </Box>

      {/* Checklist */}
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor="gray"
        paddingX={3}
        paddingY={1}
        marginBottom={1}
        width={58}
      >
        <Text bold color="white">O que você precisa para isso funcionar:</Text>
        <Text> </Text>
        {NEEDS.map((n) => (
          <Box key={n.cmd}>
            <Text>{n.icon}  </Text>
            <Text color="cyan" bold>{n.cmd.padEnd(22)}</Text>
            <Text dimColor>{n.desc}</Text>
          </Box>
        ))}
      </Box>

      {/* Error detail */}
      <Box
        borderStyle="single"
        borderColor="red"
        paddingX={2}
        paddingY={0}
        width={58}
        marginBottom={1}
      >
        <Text color="red" dimColor>Erro: </Text>
        <Text color="red">{message}</Text>
      </Box>

      {/* Exit hint */}
      <Text dimColor>[ qualquer tecla para sair ]</Text>

    </Box>
  );
};

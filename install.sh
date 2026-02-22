#!/usr/bin/env bash
set -e

echo "→ Instalando tui-pipew..."

# Garante que as dependências estão instaladas
if [ ! -d node_modules ]; then
  echo "→ Instalando dependências (npm install)..."
  npm install
fi

# Cria o symlink global via npm link
npm link

NPM_BIN="$(npm bin -g 2>/dev/null || npm prefix -g)/bin"

echo ""
echo "✔  Instalado! Você pode usar:"
echo "     pipew          # lista saída e entrada"
echo "     pipew --apps   # inclui aba de apps"
echo ""

# Avisa se o bin global não está no PATH
if ! echo "$PATH" | tr ':' '\n' | grep -qx "$NPM_BIN"; then
  echo "⚠  Adicione o diretório abaixo ao seu PATH:"
  echo "     $NPM_BIN"
  echo ""
  echo "   No ~/.bashrc ou ~/.zshrc:"
  echo "     export PATH=\"\$PATH:$NPM_BIN\""
  echo ""
fi

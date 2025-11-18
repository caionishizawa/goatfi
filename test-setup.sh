#!/bin/bash

# 🚀 Script de Teste Automático - DeFi Intelligence Platform
# Este script testa toda a instalação e funcionalidades

echo "╔════════════════════════════════════════════════════╗"
echo "║   DEFI INTELLIGENCE - TESTE AUTOMÁTICO            ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Contadores
PASSED=0
FAILED=0

# Função para testar comando
test_command() {
    local name=$1
    local command=$2

    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}🧪 Testando: $name${NC}"
    echo ""

    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ PASSOU: $name${NC}"
        ((PASSED++))
    else
        echo -e "${RED}❌ FALHOU: $name${NC}"
        ((FAILED++))
    fi
    echo ""
}

# Passo 1: Verificar Node.js
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}📦 Passo 1: Verificando Pré-requisitos${NC}"
echo ""

if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✅ Node.js encontrado: $NODE_VERSION${NC}"
    ((PASSED++))
else
    echo -e "${RED}❌ Node.js não encontrado!${NC}"
    echo "   Instale: https://nodejs.org/"
    ((FAILED++))
    exit 1
fi

if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✅ npm encontrado: $NPM_VERSION${NC}"
    ((PASSED++))
else
    echo -e "${RED}❌ npm não encontrado!${NC}"
    ((FAILED++))
    exit 1
fi

echo ""

# Passo 2: Verificar arquivos
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}📁 Passo 2: Verificando Estrutura do Projeto${NC}"
echo ""

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✅ Encontrado: $1${NC}"
        ((PASSED++))
    else
        echo -e "${RED}❌ Faltando: $1${NC}"
        ((FAILED++))
    fi
}

check_file "package.json"
check_file "tsconfig.json"
check_file "README.md"
check_file "src/core/calculators/airdrop.ts"
check_file "src/core/calculators/ytpt.ts"
check_file "src/core/calculators/arbitrage.ts"
check_file "src/core/calculators/lending.ts"

echo ""

# Passo 3: Verificar node_modules
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}📦 Passo 3: Verificando Dependências${NC}"
echo ""

if [ -d "node_modules" ]; then
    echo -e "${GREEN}✅ node_modules/ encontrado${NC}"

    # Contar pacotes
    PKG_COUNT=$(ls -1 node_modules | wc -l)
    echo "   📊 Pacotes instalados: ~$PKG_COUNT"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠️  node_modules/ não encontrado${NC}"
    echo "   Executando: npm install..."
    npm install
fi

echo ""

# Passo 4: Testar scripts
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}🎯 Passo 4: Testando Scripts (isso pode demorar)${NC}"
echo ""

test_command "Airdrop Calculator" "npm run test:airdrop"
test_command "YT/PT Calculator" "npm run test:ytpt"
test_command "Arbitrage Scanner" "npm run test:arb"
test_command "Lending Calculator" "npm run test:lending"

# Passo 5: Testar build
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}🔨 Passo 5: Testando Build TypeScript${NC}"
echo ""

if npm run build &> /dev/null; then
    echo -e "${GREEN}✅ Build TypeScript bem-sucedido${NC}"
    ((PASSED++))

    # Limpar dist
    rm -rf dist
else
    echo -e "${RED}❌ Build TypeScript falhou${NC}"
    ((FAILED++))
fi

echo ""

# Resumo Final
echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║              RESUMO DOS TESTES                     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${GREEN}✅ Testes Passados: $PASSED${NC}"
echo -e "  ${RED}❌ Testes Falhados: $FAILED${NC}"
echo ""

TOTAL=$((PASSED + FAILED))
SUCCESS_RATE=$((PASSED * 100 / TOTAL))

echo -e "  📊 Taxa de Sucesso: ${SUCCESS_RATE}%"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}🎉 TODOS OS TESTES PASSARAM!${NC}"
    echo -e "${GREEN}   Projeto está 100% funcional!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "Próximos passos:"
    echo "  1. Execute: npm run test:airdrop"
    echo "  2. Leia: cat README.md"
    echo "  3. Explore: cat QUICKSTART.md"
    exit 0
else
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${RED}⚠️  ALGUNS TESTES FALHARAM${NC}"
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "Soluções:"
    echo "  1. Execute: npm install"
    echo "  2. Verifique Node.js: node --version"
    echo "  3. Veja logs: npm run test:airdrop"
    exit 1
fi

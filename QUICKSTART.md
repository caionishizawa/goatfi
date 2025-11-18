# 🚀 Guia Rápido - Passo a Passo para Testar o Projeto

## 📋 Pré-requisitos

Antes de começar, verifique se você tem instalado:
- **Node.js** versão 18 ou superior
- **npm** (vem junto com Node.js)
- **Terminal/Prompt de Comando**

### Como verificar se tem Node.js instalado:

```bash
node --version
# Deve mostrar algo como: v18.x.x ou v20.x.x

npm --version
# Deve mostrar algo como: 9.x.x ou 10.x.x
```

Se não tiver, baixe em: https://nodejs.org/

---

## 🎯 Passo 1: Acessar o Projeto

```bash
# Navegue até a pasta do projeto
cd /home/user/goatfi

# OU se estiver clonando do GitHub:
git clone https://github.com/caionishizawa/goatfi.git
cd goatfi
```

---

## 📦 Passo 2: Instalar Dependências

```bash
# Instalar todas as bibliotecas necessárias
npm install
```

**O que esperar:**
- Vai baixar ~380 pacotes
- Pode demorar 30-60 segundos
- Você verá mensagens de "added X packages"

---

## ✅ Passo 3: Verificar Instalação

```bash
# Ver a estrutura do projeto
ls -la

# Deve mostrar:
# - README.md
# - package.json
# - src/
# - node_modules/
# - tsconfig.json
```

---

## 🧪 Passo 4: Testar Cada Funcionalidade

### 4.1 - Testar Calculadora de Airdrops

```bash
npm run test:airdrop
```

**O que você vai ver:**
```
╔════════════════════════════════════════════════════╗
║     DEFI INTELLIGENCE - AIRDROP ANALYZER          ║
╚════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📊 HYPERLIQUID (HYPE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Posição:
    • Pontos: 50,000
    • Capital: $10.00K
    • Custo/Ponto: $0.20

  Cenários de FDV:
    • Pessimista: $500.00M → EV: $2.50K
    • Base:       $1.50B → EV: $7.50K
    • Otimista:   $5.00B → EV: $25.00K

  Resultado Final:
    • EV Ponderado: $8.50K
    • ROI: -15.00%
    • Recomendação: 🔴 AVOID
```

**O que significa:**
- Analisa 3 projetos de airdrop (Hyperliquid, Backpack, Lighter)
- Calcula Expected Value em 3 cenários
- Mostra ROI e recomendação de ação
- Compara com lending estável

---

### 4.2 - Testar Calculadora YT/PT (Pendle)

```bash
npm run test:ytpt
```

**O que você vai ver:**
```
╔════════════════════════════════════════════════════╗
║       DEFI INTELLIGENCE - YT/PT ANALYZER          ║
╚════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📊 MERCADO: stETH (Staked Ethereum)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Preços de Mercado:
    • Underlying (stETH): $100.00
    • YT Price:           $4.00
    • PT Price:           $95.00
    • Dias até Maturidade: 90

  📈 PT Analysis (Fixed Yield):
    • APY Implícito: +21.35%
    • Profit na Maturidade: $5.00

  ⚖️  Arbitrage Check:
    ✅ OPORTUNIDADE ENCONTRADA!
    • Spread: $1.00 (+1.00%)
```

**O que significa:**
- Analisa mercados de Yield Tokens e Principal Tokens
- Calcula APY implícito
- Detecta oportunidades de arbitragem
- Compara estratégias (comprar YT, PT ou underlying)

---

### 4.3 - Testar Scanner de Arbitragem

```bash
npm run test:arb
```

**O que você vai ver:**
```
╔════════════════════════════════════════════════════╗
║      DEFI INTELLIGENCE - ARBITRAGE SCANNER        ║
╚════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🥪 ESTRATÉGIA SANDWICH
  Hyperliquid + Binance | Farm points em ambas
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Cenário 1: Spread de 0.8% (Oportunidade Boa)
    • Preço Médio: $2,000
    • Entry (Hyperliquid): $1.99K
    • Exit (Binance):      $2.01K
    • Spread:              $16.00
    • Fees Totais:         $4.00
    • Profit Líquido:      $80.00K
    • ROI:                 +799.96%
```

**O que significa:**
- Analisa oportunidades de arbitragem entre exchanges
- Calcula spreads CEX-DEX
- Identifica depegs de stablecoins
- Mostra profit após fees

---

### 4.4 - Testar Calculadora de Lending Loops

```bash
npm run test:lending
```

**O que você vai ver:**
```
╔════════════════════════════════════════════════════╗
║      DEFI INTELLIGENCE - LENDING LOOPS            ║
╚════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🔵 MORPHO - Com Auto-Repay
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Configuração:
    • Protocolo:         Morpho
    • Depósito Inicial:  $100.00K
    • LTV:               75%
    • Supply APY:        5%
    • Borrow APY:        3%
    • Iterações:         7
    • Auto-Repay:        ✅ SIM

  Resultado:
    • Total Depositado:  $359.95K
    • Total Emprestado:  $259.95K
    • APY Líquido:       +10.20%
    • Health Factor:     1.14 🚨 (Danger)
    • Iterações Ótimas:  10

  Multiplicador de Pontos:
    • 3.60x mais pontos vs holding simples
```

**O que significa:**
- Calcula lending loops em protocolos DeFi
- Mostra multiplicador de APY e pontos
- Calcula health factor e risco de liquidação
- Simula crashes de preço

---

### 4.5 - Testar Tudo de Uma Vez

```bash
npm run test:all
```

**O que faz:**
- Roda todos os 4 testes em sequência
- Útil para ver tudo funcionando

---

## 🎨 Entendendo os Outputs

### Cores:
- 🟢 **Verde** = Lucro, seguro, recomendado
- 🟡 **Amarelo** = Moderado, atenção
- 🔴 **Vermelho** = Perda, risco alto, evitar
- 🔵 **Azul** = Informação neutra

### Símbolos:
- ✅ = Oportunidade boa
- ⚠️ = Atenção
- 🚨 = Perigo
- 📊 = Análise
- 💰 = Dinheiro/Profit

---

## 🔧 Passo 5: Personalizar com Seus Dados

### 5.1 - Editar Dados de Airdrops

```bash
# Abrir o arquivo de teste
nano src/scripts/test-airdrop.ts

# OU usar VS Code
code src/scripts/test-airdrop.ts
```

**Localizar e editar (linha ~21):**
```typescript
const hyperliquid = {
  name: 'Hyperliquid',
  symbol: 'HYPE',
  totalPoints: 1_000_000_000,
  airdropPercentage: 10,
  fdvPessimistic: 500_000_000,
  fdvBase: 1_500_000_000,
  fdvOptimistic: 5_000_000_000,
  myPoints: 50_000,           // ← MUDAR AQUI
  capitalInvested: 10_000     // ← MUDAR AQUI
}
```

**Depois de editar:**
```bash
# Salvar e testar novamente
npm run test:airdrop
```

---

### 5.2 - Criar Seus Próprios Projetos

```bash
# Editar arquivo de dados mock
nano src/data/mock/projects.json
```

**Adicionar novo projeto:**
```json
{
  "airdrops": [
    {
      "name": "MeuProjeto",
      "symbol": "TOKEN",
      "totalPoints": 500000000,
      "airdropPercentage": 15,
      "fdvPessimistic": 100000000,
      "fdvBase": 500000000,
      "fdvOptimistic": 2000000000,
      "myPoints": 10000,
      "capitalInvested": 2000
    }
  ]
}
```

---

## 🐛 Resolução de Problemas

### Problema: "command not found: npm"
**Solução:** Instalar Node.js
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nodejs npm

# macOS
brew install node

# Windows
# Baixar de https://nodejs.org/
```

---

### Problema: "Cannot find module"
**Solução:** Reinstalar dependências
```bash
rm -rf node_modules package-lock.json
npm install
```

---

### Problema: Erro de permissão
**Solução:** Ajustar permissões
```bash
sudo chown -R $USER:$USER /home/user/goatfi
chmod -R 755 /home/user/goatfi
```

---

### Problema: TypeScript errors
**Solução:** Verificar tsconfig.json
```bash
# Rebuild
npm run build

# Se ainda falhar
npm install -D typescript@latest
```

---

## 📊 Passo 6: Explorar o Código

### Ver estrutura completa:
```bash
tree -L 3 src/

# OU
find src -type f -name "*.ts"
```

### Arquivos principais:
```
src/
├── core/
│   ├── calculators/
│   │   ├── airdrop.ts      ← Lógica de cálculo de airdrops
│   │   ├── ytpt.ts         ← Lógica YT/PT
│   │   ├── arbitrage.ts    ← Lógica de arbitragem
│   │   └── lending.ts      ← Lógica de lending loops
│   ├── models/
│   │   └── types.ts        ← Definições TypeScript
│   └── utils/
│       └── formatters.ts   ← Formatação de números
└── scripts/
    ├── test-airdrop.ts     ← Script que você roda
    ├── test-ytpt.ts
    ├── test-arbitrage.ts
    └── test-lending.ts
```

---

## 🎯 Próximos Passos

### 1. **Estudar as Fórmulas**
```bash
# Ler README completo
cat README.md | less

# Ver fórmulas (seção 📈)
```

### 2. **Modificar Parâmetros**
- Alterar pesos de cenários (pessimista/base/otimista)
- Testar diferentes valores de LTV
- Experimentar diferentes spreads

### 3. **Criar Novos Scripts**
```bash
# Copiar exemplo
cp src/scripts/test-airdrop.ts src/scripts/meu-teste.ts

# Editar
nano src/scripts/meu-teste.ts

# Adicionar em package.json:
"test:meu": "tsx src/scripts/meu-teste.ts"

# Rodar
npm run test:meu
```

---

## ✅ Checklist Final

- [ ] Node.js instalado (v18+)
- [ ] Projeto clonado/acessado
- [ ] `npm install` executado com sucesso
- [ ] `npm run test:airdrop` funcionando
- [ ] `npm run test:ytpt` funcionando
- [ ] `npm run test:arb` funcionando
- [ ] `npm run test:lending` funcionando
- [ ] Entendi os outputs coloridos
- [ ] Editei um arquivo e testei novamente

---

## 🆘 Precisa de Ajuda?

### Comandos úteis:
```bash
# Ver versões
node --version
npm --version

# Ver logs detalhados
npm run test:airdrop --verbose

# Limpar e reinstalar
rm -rf node_modules
npm install

# Ver estrutura do projeto
ls -R src/
```

---

## 🎓 Para Aprender Mais

1. **Leia o README.md completo**
   ```bash
   cat README.md
   ```

2. **Estude o código das calculadoras**
   ```bash
   cat src/core/calculators/airdrop.ts
   ```

3. **Entenda as interfaces TypeScript**
   ```bash
   cat src/core/models/types.ts
   ```

---

**🎉 Pronto! Agora você tem tudo para testar e explorar o DeFi Intelligence Platform!**

**Dúvidas?** Abra uma issue no GitHub ou consulte a documentação completa no README.md

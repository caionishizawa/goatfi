# 🚀 DeFi Intelligence Platform

Sistema modular para análise quantitativa de oportunidades DeFi, focado em:
- ✅ **Airdrops**: Cálculo de Expected Value (EV) multi-cenário
- ✅ **YT/PT**: Análise de Yield Tokens e Principal Tokens (Pendle)
- ✅ **Arbitragem**: Sandwich, CEX-DEX, Depeg, Triangular
- ✅ **Lending Loops**: Multiplicação de APY e pontos de protocolo

---

## 📋 Índice

- [Instalação](#instalação)
- [Como Usar](#como-usar)
- [Calculadoras](#calculadoras)
- [Exemplos](#exemplos)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Próximos Passos](#próximos-passos)

---

## 🔧 Instalação

### Pré-requisitos
- Node.js 18+ instalado
- npm ou yarn

### Setup Rápido

```bash
# Instalar dependências
npm install

# Testar instalação
npm run test:airdrop
```

---

## 🎯 Como Usar

### Comandos Disponíveis

```bash
# Testar cada calculadora individualmente
npm run test:airdrop      # Análise de airdrops
npm run test:ytpt         # Análise YT/PT (Pendle)
npm run test:arb          # Scanner de arbitragem
npm run test:lending      # Lending loops

# Rodar todos os testes de uma vez
npm run test:all

# Modo desenvolvimento (auto-reload)
npm run dev
```

### Outputs Esperados

Todos os scripts produzem outputs coloridos no terminal:
- 🟢 Verde = Lucro, Seguro, Recomendado
- 🟡 Amarelo = Moderado, Atenção
- 🔴 Vermelho = Perda, Risco, Evitar
- 🔵 Azul = Informação neutra

---

## 🧮 Calculadoras

### 1. Airdrop Calculator

Calcula Expected Value (EV) de projetos de airdrop.

**Fórmula:**
```
EV = (FDV × %Airdrop / Total de Pontos) × Meus Pontos
```

**Uso:**
```typescript
import { AirdropCalculator } from './src/core/calculators/airdrop'

const calc = new AirdropCalculator()
const result = calc.calculate({
  name: 'Hyperliquid',
  symbol: 'HYPE',
  totalPoints: 1_000_000_000,
  airdropPercentage: 10,
  fdvPessimistic: 500_000_000,
  fdvBase: 1_500_000_000,
  fdvOptimistic: 5_000_000_000,
  myPoints: 50_000,
  capitalInvested: 10_000
})

console.log(result.evWeighted)  // EV ponderado
console.log(result.roi)         // ROI em %
```

**Output:**
- EV para 3 cenários (pessimista, base, otimista)
- EV ponderado (50% / 30% / 20%)
- ROI calculado
- Recomendação (BUY/HOLD/AVOID)

---

### 2. YT/PT Calculator

Analisa Yield Tokens (YT) e Principal Tokens (PT) do Pendle.

**Conceitos:**
- **PT**: Token que vale 1:1 com underlying na maturidade (fixed yield)
- **YT**: Token que captura todo o yield até maturidade (leveraged yield)
- **Arbitragem**: YT + PT ≈ Underlying

**Uso:**
```typescript
import { YTPTCalculator } from './src/core/calculators/ytpt'

const calc = new YTPTCalculator()

// APY implícito do PT
const apy = calc.calculateImpliedAPY(100, 95, 90)  // underlying, PT price, days

// Check arbitragem
const arb = calc.checkArbitrage(4, 95, 100)  // YT, PT, underlying

// Leverage do YT
const lev = calc.calculateYTLeverage(100, 4, 0.001)  // underlying, YT, points rate
```

---

### 3. Arbitrage Calculator

Identifica oportunidades de arbitragem.

**Estratégias:**

#### 3.1 Sandwich (Hyperliquid + Binance)
```typescript
import { ArbitrageCalculator } from './src/core/calculators/arbitrage'

const calc = new ArbitrageCalculator()
const opp = calc.calculateSandwich(
  2000,  // Preço referência
  0.8,   // Spread % entre exchanges
  10000, // Capital
  0.0002 // Fee
)

console.log(opp.netProfit)  // Lucro líquido
console.log(opp.roi)        // ROI
```

#### 3.2 CEX-DEX
```typescript
const cexdex = calc.calculateCEXDEX(
  1.00,  // Preço CEX
  1.03,  // Preço DEX
  50000, // Tamanho
  0.001, // Fee CEX
  0.003, // Fee DEX
  15     // Gas USD
)
```

#### 3.3 Stablecoin Depeg
```typescript
const depeg = calc.calculateStablecoinArbitrage(
  'USDC',
  0.97,   // Preço atual
  1.00,   // Target
  100000  // Capital
)
```

---

### 4. Lending Calculator

Calcula posições de lending loop.

**Fórmula (Série Geométrica):**
```
Total Supplied = Initial × (1 - LTV^(n+1)) / (1 - LTV)
```

**Uso:**
```typescript
import { LendingCalculator } from './src/core/calculators/lending'

const calc = new LendingCalculator()
const loop = calc.calculateLoop(
  'Morpho',  // Protocolo
  100000,    // Depósito inicial
  0.75,      // LTV (75%)
  0.05,      // Supply APY
  0.03,      // Borrow APY
  7          // Iterações
)

console.log(loop.totalSupplied)  // Total depositado
console.log(loop.netAPY)         // APY líquido
console.log(loop.healthFactor)   // Fator de saúde
```

**Protocolos Suportados:**
- ✅ Morpho (auto-repay)
- ✅ Aave V3 (e-mode)
- ✅ Compound V3
- ✅ Euler (auto-repay)

---

## 📊 Exemplos

### Exemplo 1: Analisar Portfolio de Airdrops

```bash
npm run test:airdrop
```

Saída:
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
    • EV Ponderado: $7.00K
    • ROI: -30.00%
    • Recomendação: 🔴 AVOID
```

---

### Exemplo 2: Comparar Estratégias YT/PT

```bash
npm run test:ytpt
```

Compara:
- Comprar YT (alto risco, alto yield + pontos)
- Comprar PT (fixed yield, baixo risco)
- Hold underlying (baseline)
- Arbitragem YT+PT vs Underlying

---

### Exemplo 3: Scanner de Arbitragem

```bash
npm run test:arb
```

Encontra:
- Spreads entre Hyperliquid e Binance
- Diferenças CEX-DEX
- Depegs de stablecoins
- Triangular arbitrage (3 pares)

---

### Exemplo 4: Planejar Lending Loop

```bash
npm run test:lending
```

Mostra:
- APY líquido após loops
- Multiplicador de pontos
- Health factor e risco de liquidação
- Comparação com lending simples

---

## 📁 Estrutura do Projeto

```
defi-intel/
├── src/
│   ├── core/
│   │   ├── calculators/       # 4 calculadoras principais
│   │   │   ├── airdrop.ts
│   │   │   ├── ytpt.ts
│   │   │   ├── arbitrage.ts
│   │   │   └── lending.ts
│   │   ├── models/
│   │   │   └── types.ts       # TypeScript interfaces
│   │   └── utils/
│   │       └── formatters.ts  # Formatação de outputs
│   ├── data/
│   │   └── mock/
│   │       └── projects.json  # Dados dos seus projetos
│   └── scripts/               # Scripts de teste CLI
│       ├── test-airdrop.ts
│       ├── test-ytpt.ts
│       ├── test-arbitrage.ts
│       └── test-lending.ts
├── tests/                     # Testes unitários (futuro)
├── docs/                      # Documentação adicional
└── config/                    # Configurações
```

---

## 🎓 Para Iniciantes em Programação

### Como Modificar os Dados

1. **Editar seus projetos de airdrop:**
   - Abra: `src/data/mock/projects.json`
   - Modifique valores em `airdrops`

2. **Testar com seus dados:**
   - Edite `src/scripts/test-airdrop.ts`
   - Altere valores como `myPoints`, `capitalInvested`
   - Rode: `npm run test:airdrop`

3. **Ajustar pesos de cenários:**
   ```typescript
   // Em airdrop.ts, linha 18:
   private readonly WEIGHTS = {
     pessimistic: 0.5,  // Mudar para 0.6 se mais conservador
     base: 0.3,         // Mudar para 0.3
     optimistic: 0.2    // Mudar para 0.1
   }
   ```

---

## 📈 Fórmulas Importantes

### Expected Value (Airdrop)
```
EV = (FDV × %Airdrop / Total Pontos) × Meus Pontos
EV Ponderado = EV_pess × 0.5 + EV_base × 0.3 + EV_opt × 0.2
ROI = (EV Ponderado - Capital) / Capital × 100
```

### Implied APY (PT)
```
APY = ((Underlying / PT) - 1) × (365 / dias) × 100
```

### Lending Loop (Série Geométrica)
```
Total Supplied = Initial × (1 - LTV^(n+1)) / (1 - LTV)
Total Borrowed = Total Supplied - Initial
Net APY = (Supplied × Supply APY - Borrowed × Borrow APY) / Initial
```

### Health Factor
```
HF = (Collateral × Liquidation Threshold) / Borrowed
Liquidado se HF < 1.0
```

---

## 🔮 Próximos Passos

### Fase 2 (Futuro)
- [ ] Interface web com Next.js
- [ ] Integração com APIs reais (CoinGecko, DeFiLlama)
- [ ] Banco de dados para histórico
- [ ] Alertas automatizados (Telegram/Discord)
- [ ] Backtesting de estratégias

### Fase 3 (Avançado)
- [ ] Execução automática de trades
- [ ] ML para predição de FDV
- [ ] Dashboard com gráficos
- [ ] Mobile app

---

## 🛡️ Disclaimers

⚠️ **IMPORTANTE:**
- Este é um software de análise, NÃO de execução
- Sempre faça sua própria pesquisa (DYOR)
- DeFi tem riscos: impermanent loss, liquidações, hacks, rug pulls
- Nunca invista mais do que pode perder
- Software fornecido "AS IS" sem garantias

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Para mudanças maiores:
1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/amazing`)
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

---

## 📝 Changelog

### v1.0.0 (2025-01-XX)
- ✅ 4 calculadoras core implementadas
- ✅ Scripts CLI coloridos
- ✅ TypeScript com types completos
- ✅ Dados mock dos projetos do usuário
- ✅ Documentação completa

---

## 📧 Suporte

Problemas? Abra uma issue ou entre em contato.

---

## 📄 Licença

MIT License - Use livremente, mas sem garantias.

---

**Made with 💙 for DeFi Traders**

*"In crypto, knowledge is alpha. This tool is your edge."*

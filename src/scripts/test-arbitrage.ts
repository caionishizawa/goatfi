#!/usr/bin/env tsx

/**
 * Script de Teste - Calculadora de Arbitragem
 *
 * Testa diferentes estratégias de arbitragem
 * Incluindo a estratégia "sandwich" específica do usuário
 */

import { ArbitrageCalculator } from '../core/calculators/arbitrage'
import { formatters } from '../core/utils/formatters'
import chalk from 'chalk'

console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.cyan.bold('║      DEFI INTELLIGENCE - ARBITRAGE SCANNER        ║'))
console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════╝\n'))

const calculator = new ArbitrageCalculator()

// ==================== ESTRATÉGIA SANDWICH ====================
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  🥪 ESTRATÉGIA SANDWICH'))
console.log(chalk.yellow.bold('  Hyperliquid + Binance | Farm points em ambas'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

// Cenário 1: Spread de 0.8% (bom)
const sandwich1 = calculator.calculateSandwich(
  2000,  // ETH price
  0.8,   // 0.8% spread
  10000, // $10k capital
  0.0002 // 0.02% fee
)

console.log(chalk.white('  Cenário 1: Spread de 0.8% (Oportunidade Boa)'))
console.log(`    • Preço Médio: ${chalk.cyan('$2,000')}`)
console.log(`    • Entry (Hyperliquid): ${chalk.green(formatters.currency(sandwich1.entryPrice))}`)
console.log(`    • Exit (Binance):      ${chalk.green(formatters.currency(sandwich1.exitPrice))}`)
console.log(`    • Spread:              ${chalk.yellow(formatters.currency(sandwich1.spread))}`)
console.log(`    • Fees Totais:         ${chalk.red(formatters.currency(sandwich1.fees))}`)
console.log(`    • Profit Líquido:      ${chalk.bold.green(formatters.currency(sandwich1.netProfit))}`)
console.log(`    • ROI:                 ${chalk.bold.green(formatters.percentage(sandwich1.roi))}`)
console.log(`    • Volume p/ Pontos:    ${chalk.cyan(formatters.currency(sandwich1.volumeForPoints))}`)
console.log(`    • Risco:               ${formatters.risk(sandwich1.risk)}`)

// Cenário 2: Spread de 0.3% (marginal)
const sandwich2 = calculator.calculateSandwich(
  2000,
  0.3,
  10000
)

console.log(chalk.white('\n  Cenário 2: Spread de 0.3% (Marginal)'))
console.log(`    • Entry: ${chalk.yellow(formatters.currency(sandwich2.entryPrice))}`)
console.log(`    • Exit:  ${chalk.yellow(formatters.currency(sandwich2.exitPrice))}`)
console.log(`    • Profit: ${sandwich2.netProfit > 0 ? chalk.green(formatters.currency(sandwich2.netProfit)) : chalk.red(formatters.currency(sandwich2.netProfit))}`)
console.log(`    • ROI:    ${sandwich2.roi > 0 ? chalk.green(formatters.percentage(sandwich2.roi)) : chalk.red(formatters.percentage(sandwich2.roi))}`)

// Cenário 3: Spread de 1.5% (alto risco/alto retorno)
const sandwich3 = calculator.calculateSandwich(
  100,   // SOL price
  1.5,   // 1.5% spread (volátil!)
  20000
)

console.log(chalk.white('\n  Cenário 3: Spread de 1.5% (Alto Risco - SOL)'))
console.log(`    • Entry: ${chalk.green(formatters.currency(sandwich3.entryPrice))}`)
console.log(`    • Exit:  ${chalk.green(formatters.currency(sandwich3.exitPrice))}`)
console.log(`    • Profit: ${chalk.bold.green(formatters.currency(sandwich3.netProfit))}`)
console.log(`    • ROI:    ${chalk.bold.green(formatters.percentage(sandwich3.roi))}`)
console.log(`    • Risco:  ${formatters.risk(sandwich3.risk)}`)

// ==================== CEX-DEX ARBITRAGE ====================
console.log(chalk.yellow.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  🔄 CEX-DEX ARBITRAGE'))
console.log(chalk.yellow.bold('  Binance vs Uniswap'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

// Exemplo 1: USDC mais barato na Binance
const cexdex1 = calculator.calculateCEXDEX(
  1.00,  // Binance
  1.03,  // Uniswap (premium de 3%)
  50000, // $50k trade
  0.001, // 0.1% CEX fee
  0.003, // 0.3% DEX fee
  15     // $15 gas
)

console.log(chalk.white('  Exemplo 1: USDC Depeg (Uniswap premium)'))
console.log(`    • Binance:  ${chalk.cyan('$1.00')}`)
console.log(`    • Uniswap:  ${chalk.cyan('$1.03')}`)
console.log(`    • Ação:     ${chalk.bold(cexdex1.action)}`)
console.log(`    • Profit:   ${cexdex1.profitable ? chalk.green(formatters.currency(cexdex1.netProfit)) : chalk.red(formatters.currency(cexdex1.netProfit))}`)
console.log(`    • ROI:      ${cexdex1.profitable ? chalk.green(formatters.percentage(cexdex1.roi)) : chalk.red(formatters.percentage(cexdex1.roi))}`)
console.log(`    • Min Size: ${chalk.yellow(formatters.currency(cexdex1.minSizeForProfit))}`)

// Exemplo 2: Token com spread pequeno (não vale a pena)
const cexdex2 = calculator.calculateCEXDEX(
  2000,
  2005,
  5000,
  0.001,
  0.003,
  20
)

console.log(chalk.white('\n  Exemplo 2: ETH com spread pequeno'))
console.log(`    • Binance: ${chalk.cyan('$2,000')}`)
console.log(`    • Uniswap: ${chalk.cyan('$2,005')}`)
console.log(`    • Profit:  ${cexdex2.profitable ? chalk.green(formatters.currency(cexdex2.netProfit)) : chalk.red(formatters.currency(cexdex2.netProfit))}`)
if (!cexdex2.profitable) {
  console.log(`    ${chalk.red('❌ Não lucrativo - fees e gas comem o spread')}`)
}

// ==================== STABLECOIN DEPEG ====================
console.log(chalk.yellow.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  💵 STABLECOIN DEPEG ARBITRAGE'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

// Cenário 1: USDC depeg leve (crise bancária SVB)
const depeg1 = calculator.calculateStablecoinArbitrage(
  'USDC',
  0.97,   // $0.97
  1.00,
  100000
)

console.log(chalk.white('  Cenário 1: USDC (Tipo SVB)'))
console.log(`    • Preço Atual:  ${chalk.red('$0.97')}`)
console.log(`    • Depeg:        ${chalk.red(formatters.percentage(depeg1.depegPercentage))}`)
console.log(`    • Profit Potencial: ${chalk.green(formatters.currency(depeg1.potentialProfit))}`)
console.log(`    • ROI:          ${chalk.green(formatters.percentage(depeg1.roi))}`)
console.log(`    • Risco:        ${formatters.risk(depeg1.risk)}`)
console.log(`    • Análise:      ${chalk.italic(depeg1.reasoning)}`)

// Cenário 2: DAI depeg mínimo
const depeg2 = calculator.calculateStablecoinArbitrage(
  'DAI',
  0.998,
  1.00,
  50000
)

console.log(chalk.white('\n  Cenário 2: DAI (Depeg Mínimo)'))
console.log(`    • Preço Atual: ${chalk.yellow('$0.998')}`)
console.log(`    • Depeg:       ${chalk.yellow(formatters.percentage(depeg2.depegPercentage))}`)
console.log(`    • Profit:      ${chalk.green(formatters.currency(depeg2.potentialProfit))}`)
console.log(`    • Risco:       ${formatters.risk(depeg2.risk)}`)

// Cenário 3: Stablecoin algorítmica com depeg severo (NÃO FAZER!)
const depeg3 = calculator.calculateStablecoinArbitrage(
  'UST',   // Terra USD (colapsou)
  0.60,
  1.00,
  100000
)

console.log(chalk.white('\n  Cenário 3: UST (PERIGO - Algorítmica)'))
console.log(`    • Preço Atual: ${chalk.red.bold('$0.60')}`)
console.log(`    • Depeg:       ${chalk.red.bold(formatters.percentage(depeg3.depegPercentage))}`)
console.log(`    • Risco:       ${formatters.risk(depeg3.risk)}`)
console.log(`    • ⚠️  ATENÇÃO:  ${chalk.red.bold(depeg3.reasoning)}`)

// ==================== TRIANGULAR ARBITRAGE ====================
console.log(chalk.yellow.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  🔺 TRIANGULAR ARBITRAGE'))
console.log(chalk.yellow.bold('  3 pares: ETH/USDC → BTC/ETH → USDC/BTC'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

const triangular = calculator.calculateTriangularArbitrage(
  2000,      // ETH/USDC = $2000
  0.05,      // BTC/ETH = 0.05 (1 BTC = 20 ETH)
  0.000025,  // USDC/BTC = 0.000025
  10000
)

console.log(chalk.white('  Análise:'))
console.log(`    • Taxa Implícita: ${chalk.cyan(triangular.impliedRate.toFixed(6))}`)
console.log(`    • Oportunidade:   ${triangular.hasOpportunity ? chalk.green('✅ SIM') : chalk.red('❌ NÃO')}`)
if (triangular.hasOpportunity) {
  console.log(`    • Path:           ${chalk.bold(triangular.path)}`)
  console.log(`    • Profit:         ${triangular.profit > 0 ? chalk.green(formatters.currency(triangular.profit)) : chalk.red(formatters.currency(triangular.profit))}`)
}

// ==================== RANKING DE OPORTUNIDADES ====================
console.log(chalk.magenta.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.magenta.bold('║         RANKING DE OPORTUNIDADES (HOJE)            ║'))
console.log(chalk.magenta.bold('╚════════════════════════════════════════════════════╝\n'))

const opportunities = [sandwich1, sandwich3]
const ranked = calculator.rankOpportunities(opportunities)

ranked.forEach((opp, idx) => {
  console.log(chalk.white(`  ${idx + 1}. ${opp.type}`))
  console.log(`     • ROI:    ${chalk.green(formatters.percentage(opp.roi))}`)
  console.log(`     • Profit: ${chalk.green(formatters.currency(opp.netProfit))}`)
  console.log(`     • Risco:  ${formatters.risk(opp.risk)}`)
  console.log()
})

console.log(chalk.gray('─────────────────────────────────────────────────────'))
console.log(chalk.gray('  Todas as estratégias consideram farming de pontos'))
console.log(chalk.gray('─────────────────────────────────────────────────────\n'))

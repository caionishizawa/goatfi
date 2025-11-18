#!/usr/bin/env tsx

/**
 * Script de Teste - Calculadora YT/PT
 *
 * Testa análise de Yield Tokens e Principal Tokens
 * Baseado em Pendle Finance e protocolos similares
 */

import { YTPTCalculator } from '../core/calculators/ytpt'
import { formatters } from '../core/utils/formatters'
import chalk from 'chalk'

console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.cyan.bold('║       DEFI INTELLIGENCE - YT/PT ANALYZER          ║'))
console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════╝\n'))

const calculator = new YTPTCalculator()

// ==================== MERCADO 1: stETH ====================
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  📊 MERCADO: stETH (Staked Ethereum)'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

const stETHMarket = {
  underlying: 'stETH',
  underlyingPrice: 100,
  ytPrice: 4,
  ptPrice: 95,
  daysToMaturity: 90,
  expectedYieldAPY: 4.5, // 4.5% staking yield
  pointsRate: 0.001 // 0.1% em pontos por $ investido
}

console.log(chalk.white('  Preços de Mercado:'))
console.log(`    • Underlying (stETH): ${chalk.cyan(formatters.currency(stETHMarket.underlyingPrice))}`)
console.log(`    • YT Price:           ${chalk.cyan(formatters.currency(stETHMarket.ytPrice))}`)
console.log(`    • PT Price:           ${chalk.cyan(formatters.currency(stETHMarket.ptPrice))}`)
console.log(`    • Dias até Maturidade: ${chalk.cyan(stETHMarket.daysToMaturity.toString())}`)

// Calcular APY implícito do PT
const impliedAPY = calculator.calculateImpliedAPY(
  stETHMarket.underlyingPrice,
  stETHMarket.ptPrice,
  stETHMarket.daysToMaturity
)

console.log(chalk.white('\n  📈 PT Analysis (Fixed Yield):'))
console.log(`    • APY Implícito: ${chalk.green(formatters.percentage(impliedAPY))}`)
console.log(`    • Profit na Maturidade: ${chalk.green(formatters.currency(stETHMarket.underlyingPrice - stETHMarket.ptPrice))}`)

// Verificar arbitragem
const arb = calculator.checkArbitrage(
  stETHMarket.ytPrice,
  stETHMarket.ptPrice,
  stETHMarket.underlyingPrice
)

console.log(chalk.white('\n  ⚖️  Arbitrage Check:'))
if (arb.hasArbitrage) {
  console.log(`    ${chalk.green('✅ OPORTUNIDADE ENCONTRADA!')}`)
  console.log(`    • Spread: ${chalk.yellow(formatters.currency(arb.spread))} (${formatters.percentage(arb.spreadPercentage)})`)
  console.log(`    • Ação: ${chalk.bold(arb.action)}`)
  console.log(`    • Profit Potencial: ${chalk.green(formatters.currency(arb.profitPotential))}`)
} else {
  console.log(`    ${chalk.gray('❌ Sem arbitragem (spread < 0.5%)')}`)
  console.log(`    • YT + PT = ${formatters.currency(stETHMarket.ytPrice + stETHMarket.ptPrice)}`)
  console.log(`    • Underlying = ${formatters.currency(stETHMarket.underlyingPrice)}`)
}

// Calcular alavancagem do YT
const ytLev = calculator.calculateYTLeverage(
  stETHMarket.underlyingPrice,
  stETHMarket.ytPrice,
  stETHMarket.pointsRate
)

console.log(chalk.white('\n  🔥 YT Leverage Strategy:'))
console.log(`    • Leverage: ${formatters.leverage(ytLev.leverage)}`)
console.log(`    • Points Multiplier: ${chalk.cyan(ytLev.pointsMultiplier.toFixed(2) + 'x')}`)
console.log(`    • Breakeven: ${chalk.yellow(formatters.percentage(ytLev.breakeven * 100))}`)
console.log(`    • Risk Level: ${formatters.risk(ytLev.risk as any)}`)

// Comparar estratégias
const bestStrategy = calculator.compareBestStrategy(
  stETHMarket.underlyingPrice,
  stETHMarket.ytPrice,
  stETHMarket.ptPrice,
  stETHMarket.daysToMaturity,
  stETHMarket.expectedYieldAPY,
  stETHMarket.pointsRate
)

console.log(chalk.magenta.bold('\n  🎯 MELHOR ESTRATÉGIA:'))
console.log(`    • Escolha: ${chalk.bold.green(bestStrategy.bestStrategy)}`)
console.log(`    • Retorno Esperado: ${chalk.green(formatters.percentage(bestStrategy.expectedReturn))}`)
console.log(`    • Risco: ${formatters.risk(bestStrategy.risk as any)}`)
console.log(`    • Razão: ${chalk.italic(bestStrategy.reasoning)}`)

// ==================== MERCADO 2: GLP ====================
console.log(chalk.yellow.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  📊 MERCADO: GLP (GMX Liquidity Pool)'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

const glpMarket = {
  underlying: 'GLP',
  underlyingPrice: 100,
  ytPrice: 8,
  ptPrice: 90,
  daysToMaturity: 180,
  expectedYieldAPY: 15, // GLP tem yields mais altos
  pointsRate: 0.002 // Mais pontos por ser mais arriscado
}

console.log(chalk.white('  Preços de Mercado:'))
console.log(`    • Underlying (GLP):   ${chalk.cyan(formatters.currency(glpMarket.underlyingPrice))}`)
console.log(`    • YT Price:           ${chalk.cyan(formatters.currency(glpMarket.ytPrice))}`)
console.log(`    • PT Price:           ${chalk.cyan(formatters.currency(glpMarket.ptPrice))}`)
console.log(`    • Dias até Maturidade: ${chalk.cyan(glpMarket.daysToMaturity.toString())}`)

const glpAPY = calculator.calculateImpliedAPY(
  glpMarket.underlyingPrice,
  glpMarket.ptPrice,
  glpMarket.daysToMaturity
)

console.log(chalk.white('\n  📈 PT Analysis:'))
console.log(`    • APY Implícito: ${chalk.green(formatters.percentage(glpAPY))}`)

const glpArb = calculator.checkArbitrage(
  glpMarket.ytPrice,
  glpMarket.ptPrice,
  glpMarket.underlyingPrice
)

console.log(chalk.white('\n  ⚖️  Arbitrage Check:'))
if (glpArb.hasArbitrage) {
  console.log(`    ${chalk.green('✅ OPORTUNIDADE!')}`)
  console.log(`    • Spread: ${formatters.percentage(glpArb.spreadPercentage)}`)
  console.log(`    • Ação: ${chalk.bold(glpArb.action)}`)
} else {
  console.log(`    ${chalk.gray('❌ Sem arbitragem')}`)
}

const glpLev = calculator.calculateYTLeverage(
  glpMarket.underlyingPrice,
  glpMarket.ytPrice,
  glpMarket.pointsRate
)

console.log(chalk.white('\n  🔥 YT Leverage Strategy:'))
console.log(`    • Leverage: ${formatters.leverage(glpLev.leverage)}`)
console.log(`    • Points Multiplier: ${chalk.cyan(glpLev.pointsMultiplier.toFixed(2) + 'x')}`)
console.log(`    • Risk Level: ${formatters.risk(glpLev.risk as any)}`)

const glpBest = calculator.compareBestStrategy(
  glpMarket.underlyingPrice,
  glpMarket.ytPrice,
  glpMarket.ptPrice,
  glpMarket.daysToMaturity,
  glpMarket.expectedYieldAPY,
  glpMarket.pointsRate
)

console.log(chalk.magenta.bold('\n  🎯 MELHOR ESTRATÉGIA:'))
console.log(`    • Escolha: ${chalk.bold.green(glpBest.bestStrategy)}`)
console.log(`    • Retorno Esperado: ${chalk.green(formatters.percentage(glpBest.expectedReturn))}`)
console.log(`    • Risco: ${formatters.risk(glpBest.risk as any)}`)
console.log(`    • Razão: ${chalk.italic(glpBest.reasoning)}`)

// ==================== EXEMPLO DE ROI ====================
console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.cyan.bold('║          SIMULAÇÃO: POSIÇÃO YT DE 30 DIAS          ║'))
console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════╝\n'))

const ytROI = calculator.calculateYTROI(
  4.0,    // Comprou YT a $4
  5.2,    // YT agora vale $5.20 (yield aumentou)
  0.3,    // Ganhou $0.30 de yield
  0.5     // Ganhou $0.50 em pontos valorizados
)

console.log(chalk.white('  Análise de Posição YT:'))
console.log(`    • Entry Price: ${chalk.yellow('$4.00')}`)
console.log(`    • Current Price: ${chalk.cyan('$5.20')}`)
console.log(`    • Yield Earned: ${chalk.green('$0.30')}`)
console.log(`    • Points Value: ${chalk.green('$0.50')}`)

console.log(chalk.white('\n  Breakdown de ROI:'))
console.log(`    • Price ROI:  ${chalk.green(formatters.percentage(ytROI.priceROI))}`)
console.log(`    • Yield ROI:  ${chalk.green(formatters.percentage(ytROI.yieldROI))}`)
console.log(`    • Points ROI: ${chalk.green(formatters.percentage(ytROI.pointsROI))}`)
console.log(`    • TOTAL ROI:  ${chalk.bold.green(formatters.percentage(ytROI.totalROI))}`)

console.log(chalk.gray('\n─────────────────────────────────────────────────────'))
console.log(chalk.gray('  YT = High risk/reward | PT = Fixed income'))
console.log(chalk.gray('─────────────────────────────────────────────────────\n'))

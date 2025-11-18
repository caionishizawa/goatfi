#!/usr/bin/env tsx

/**
 * Script de Teste - Calculadora de Airdrops
 *
 * Testa o cálculo de EV para projetos de airdrop
 * Usa dados reais dos projetos do usuário
 */

import { AirdropCalculator } from '../core/calculators/airdrop'
import { formatters } from '../core/utils/formatters'
import chalk from 'chalk'

console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.cyan.bold('║     DEFI INTELLIGENCE - AIRDROP ANALYZER          ║'))
console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════╝\n'))

const calculator = new AirdropCalculator()

// ==================== HYPERLIQUID ====================
const hyperliquid = {
  name: 'Hyperliquid',
  symbol: 'HYPE',
  totalPoints: 1_000_000_000,
  airdropPercentage: 10,
  fdvPessimistic: 500_000_000,
  fdvBase: 1_500_000_000,
  fdvOptimistic: 5_000_000_000,
  myPoints: 50_000,
  capitalInvested: 10_000
}

console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  📊 HYPERLIQUID (HYPE)'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

const hypeResult = calculator.calculate(hyperliquid)

console.log(chalk.white('  Posição:'))
console.log(`    • Pontos: ${chalk.cyan(formatters.number(hyperliquid.myPoints))}`)
console.log(`    • Capital: ${chalk.cyan(formatters.currency(hyperliquid.capitalInvested))}`)
console.log(`    • Custo/Ponto: ${chalk.cyan(formatters.currency(hypeResult.costPerPoint))}`)

console.log(chalk.white('\n  Cenários de FDV:'))
console.log(`    • Pessimista: ${chalk.red(formatters.currency(hyperliquid.fdvPessimistic))} → EV: ${chalk.red(formatters.currency(hypeResult.evPessimistic))}`)
console.log(`    • Base:       ${chalk.yellow(formatters.currency(hyperliquid.fdvBase))} → EV: ${chalk.yellow(formatters.currency(hypeResult.evBase))}`)
console.log(`    • Otimista:   ${chalk.green(formatters.currency(hyperliquid.fdvOptimistic))} → EV: ${chalk.green(formatters.currency(hypeResult.evOptimistic))}`)

console.log(chalk.white('\n  Resultado Final:'))
console.log(`    • EV Ponderado: ${chalk.bold.cyan(formatters.currency(hypeResult.evWeighted))}`)
console.log(`    • ROI: ${hypeResult.roi > 0 ? chalk.green(formatters.percentage(hypeResult.roi)) : chalk.red(formatters.percentage(hypeResult.roi))}`)
console.log(`    • Recomendação: ${formatters.recommendation(hypeResult.recommendation)}`)

// Comparar com lending estável
const vsLending = calculator.compareWithStableLending(hypeResult.evWeighted, hyperliquid.capitalInvested, 60)
console.log(chalk.white('\n  vs Lending Estável (20% APY):'))
if (vsLending > 0) {
  console.log(`    ${chalk.green('✅ Airdrop é ' + formatters.currency(vsLending) + ' melhor!')}`)
} else {
  console.log(`    ${chalk.red('❌ Lending é ' + formatters.currency(Math.abs(vsLending)) + ' melhor')}`)
}

// ==================== BACKPACK ====================
console.log(chalk.yellow.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  📊 BACKPACK (PACK)'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

const backpack = {
  name: 'Backpack',
  symbol: 'PACK',
  totalPoints: 500_000_000,
  airdropPercentage: 8,
  fdvPessimistic: 200_000_000,
  fdvBase: 500_000_000,
  fdvOptimistic: 1_000_000_000,
  myPoints: 25_000,
  capitalInvested: 5_000
}

const packResult = calculator.calculate(backpack)

console.log(chalk.white('  Posição:'))
console.log(`    • Pontos: ${chalk.cyan(formatters.number(backpack.myPoints))}`)
console.log(`    • Capital: ${chalk.cyan(formatters.currency(backpack.capitalInvested))}`)
console.log(`    • Custo/Ponto: ${chalk.cyan(formatters.currency(packResult.costPerPoint))}`)

console.log(chalk.white('\n  Cenários de FDV:'))
console.log(`    • Pessimista: ${chalk.red(formatters.currency(backpack.fdvPessimistic))} → EV: ${chalk.red(formatters.currency(packResult.evPessimistic))}`)
console.log(`    • Base:       ${chalk.yellow(formatters.currency(backpack.fdvBase))} → EV: ${chalk.yellow(formatters.currency(packResult.evBase))}`)
console.log(`    • Otimista:   ${chalk.green(formatters.currency(backpack.fdvOptimistic))} → EV: ${chalk.green(formatters.currency(packResult.evOptimistic))}`)

console.log(chalk.white('\n  Resultado Final:'))
console.log(`    • EV Ponderado: ${chalk.bold.cyan(formatters.currency(packResult.evWeighted))}`)
console.log(`    • ROI: ${packResult.roi > 0 ? chalk.green(formatters.percentage(packResult.roi)) : chalk.red(formatters.percentage(packResult.roi))}`)
console.log(`    • Recomendação: ${formatters.recommendation(packResult.recommendation)}`)

// ==================== LIGHTER ====================
console.log(chalk.yellow.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  📊 LIGHTER (LIGHT)'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

const lighter = {
  name: 'Lighter',
  symbol: 'LIGHT',
  totalPoints: 300_000_000,
  airdropPercentage: 12,
  fdvPessimistic: 100_000_000,
  fdvBase: 300_000_000,
  fdvOptimistic: 800_000_000,
  myPoints: 15_000,
  capitalInvested: 3_000
}

const lightResult = calculator.calculate(lighter)

console.log(chalk.white('  Posição:'))
console.log(`    • Pontos: ${chalk.cyan(formatters.number(lighter.myPoints))}`)
console.log(`    • Capital: ${chalk.cyan(formatters.currency(lighter.capitalInvested))}`)
console.log(`    • Custo/Ponto: ${chalk.cyan(formatters.currency(lightResult.costPerPoint))}`)

console.log(chalk.white('\n  Cenários de FDV:'))
console.log(`    • Pessimista: ${chalk.red(formatters.currency(lighter.fdvPessimistic))} → EV: ${chalk.red(formatters.currency(lightResult.evPessimistic))}`)
console.log(`    • Base:       ${chalk.yellow(formatters.currency(lighter.fdvBase))} → EV: ${chalk.yellow(formatters.currency(lightResult.evBase))}`)
console.log(`    • Otimista:   ${chalk.green(formatters.currency(lighter.fdvOptimistic))} → EV: ${chalk.green(formatters.currency(lightResult.evOptimistic))}`)

console.log(chalk.white('\n  Resultado Final:'))
console.log(`    • EV Ponderado: ${chalk.bold.cyan(formatters.currency(lightResult.evWeighted))}`)
console.log(`    • ROI: ${lightResult.roi > 0 ? chalk.green(formatters.percentage(lightResult.roi)) : chalk.red(formatters.percentage(lightResult.roi))}`)
console.log(`    • Recomendação: ${formatters.recommendation(lightResult.recommendation)}`)

// ==================== RESUMO ====================
console.log(chalk.magenta.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.magenta.bold('║                 RESUMO PORTFOLIO                   ║'))
console.log(chalk.magenta.bold('╚════════════════════════════════════════════════════╝\n'))

const totalInvested = hyperliquid.capitalInvested + backpack.capitalInvested + lighter.capitalInvested
const totalEV = hypeResult.evWeighted + packResult.evWeighted + lightResult.evWeighted
const totalROI = ((totalEV - totalInvested) / totalInvested) * 100

console.log(`  Capital Total Investido: ${chalk.cyan(formatters.currency(totalInvested))}`)
console.log(`  EV Total Esperado:       ${chalk.cyan(formatters.currency(totalEV))}`)
console.log(`  ROI Portfolio:           ${totalROI > 0 ? chalk.green(formatters.percentage(totalROI)) : chalk.red(formatters.percentage(totalROI))}`)
console.log(`  Profit Esperado:         ${chalk.bold.green(formatters.currency(totalEV - totalInvested))}`)

console.log(chalk.gray('\n─────────────────────────────────────────────────────'))
console.log(chalk.gray('  Pesos: Pessimista 50% | Base 30% | Otimista 20%'))
console.log(chalk.gray('─────────────────────────────────────────────────────\n'))

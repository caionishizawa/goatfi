#!/usr/bin/env tsx

/**
 * Script de Teste - Calculadora de Lending Loops
 *
 * Testa estratégias de lending loop para multiplicar APY e pontos
 * Compara diferentes protocolos (Morpho, Aave, Compound)
 */

import { LendingCalculator } from '../core/calculators/lending'
import { formatters } from '../core/utils/formatters'
import chalk from 'chalk'

console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.cyan.bold('║      DEFI INTELLIGENCE - LENDING LOOPS            ║'))
console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════╝\n'))

const calculator = new LendingCalculator()

// ==================== MORPHO (AUTO-REPAY) ====================
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  🔵 MORPHO - Com Auto-Repay'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

const morphoLoop = calculator.calculateLoop(
  'Morpho',
  100000,  // $100k initial
  0.75,    // 75% LTV
  0.05,    // 5% supply APY
  0.03,    // 3% borrow APY
  7        // 7 iterations
)

console.log(chalk.white('  Configuração:'))
console.log(`    • Protocolo:         ${chalk.cyan('Morpho')}`)
console.log(`    • Depósito Inicial:  ${chalk.cyan(formatters.currency(morphoLoop.initialDeposit))}`)
console.log(`    • LTV:               ${chalk.cyan('75%')}`)
console.log(`    • Supply APY:        ${chalk.green('5%')}`)
console.log(`    • Borrow APY:        ${chalk.red('3%')}`)
console.log(`    • Iterações:         ${chalk.cyan('7')}`)
console.log(`    • Auto-Repay:        ${morphoLoop.hasAutoRepay ? chalk.green('✅ SIM') : chalk.red('❌ NÃO')}`)

console.log(chalk.white('\n  Resultado:'))
console.log(`    • Total Depositado:  ${chalk.bold.cyan(formatters.currency(morphoLoop.totalSupplied))}`)
console.log(`    • Total Emprestado:  ${chalk.yellow(formatters.currency(morphoLoop.totalBorrowed))}`)
console.log(`    • APY Líquido:       ${chalk.bold.green(formatters.percentage(morphoLoop.netAPY))}`)
console.log(`    • Health Factor:     ${formatters.healthFactor(morphoLoop.healthFactor)}`)
console.log(`    • Iterações Ótimas:  ${chalk.cyan(morphoLoop.optimalIterations.toString())}`)

const morphoMultiplier = calculator.calculatePointsMultiplier(
  morphoLoop.initialDeposit,
  morphoLoop.totalSupplied
)

console.log(chalk.white('\n  Multiplicador de Pontos:'))
console.log(`    • ${chalk.bold.magenta(morphoMultiplier.toFixed(2) + 'x')} mais pontos vs holding simples`)
console.log(`    • $100k vira ${chalk.green(formatters.currency(morphoLoop.totalSupplied))} de exposure`)

// Simular queda de preço
const crash = calculator.simulatePriceImpact(morphoLoop, 2000, -20)

console.log(chalk.white('\n  Simulação: Crash de 20%'))
console.log(`    • Novo Preço:        ${chalk.red(formatters.currency(crash.newPrice))}`)
console.log(`    • Novo HF:           ${formatters.healthFactor(crash.newHealthFactor)}`)
console.log(`    • Liquidado?         ${crash.isLiquidated ? chalk.red('🚨 SIM') : chalk.green('✅ NÃO')}`)
if (!crash.isLiquidated) {
  console.log(`    • Margem Segurança:  ${chalk.green(formatters.percentage(crash.marginOfSafety))}`)
}

// ==================== AAVE V3 ====================
console.log(chalk.yellow.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  🟣 AAVE V3 - Sem Auto-Repay'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

const aaveLoop = calculator.calculateLoop(
  'Aave V3',
  100000,
  0.75,
  0.04,    // 4% supply
  0.035,   // 3.5% borrow (spread menor)
  3        // Só 3 iterações (sem auto-repay)
)

console.log(chalk.white('  Configuração:'))
console.log(`    • Protocolo:         ${chalk.cyan('Aave V3')}`)
console.log(`    • Depósito Inicial:  ${chalk.cyan(formatters.currency(aaveLoop.initialDeposit))}`)
console.log(`    • Supply APY:        ${chalk.green('4%')}`)
console.log(`    • Borrow APY:        ${chalk.red('3.5%')}`)
console.log(`    • Auto-Repay:        ${aaveLoop.hasAutoRepay ? chalk.green('✅ SIM') : chalk.yellow('❌ NÃO')}`)

console.log(chalk.white('\n  Resultado:'))
console.log(`    • Total Depositado:  ${chalk.cyan(formatters.currency(aaveLoop.totalSupplied))}`)
console.log(`    • APY Líquido:       ${chalk.green(formatters.percentage(aaveLoop.netAPY))}`)
console.log(`    • Health Factor:     ${formatters.healthFactor(aaveLoop.healthFactor)}`)

const aaveMultiplier = calculator.calculatePointsMultiplier(
  aaveLoop.initialDeposit,
  aaveLoop.totalSupplied
)

console.log(chalk.white('\n  Multiplicador de Pontos:'))
console.log(`    • ${chalk.magenta(aaveMultiplier.toFixed(2) + 'x')} (menor que Morpho por menos iterações)`)

// ==================== COMPARAÇÃO ====================
console.log(chalk.magenta.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.magenta.bold('║         COMPARAÇÃO: LOOP vs LENDING SIMPLES        ║'))
console.log(chalk.magenta.bold('╚════════════════════════════════════════════════════╝\n'))

const comparison = calculator.compareWithSimpleLending(
  100000,     // $100k
  0.20,       // 20% APY em lending simples (USDC)
  morphoLoop.netAPY,
  morphoMultiplier,
  0.0005      // $0.0005 por ponto
)

console.log(chalk.white('  Opção 1: Lending Simples (USDC a 20%)'))
console.log(`    • Retorno Anual: ${chalk.yellow(formatters.currency(comparison.simpleReturn))}`)

console.log(chalk.white('\n  Opção 2: Lending Loop (Morpho)'))
console.log(`    • Retorno APY:       ${chalk.cyan(formatters.currency(comparison.loopReturn))}`)
console.log(`    • Valor dos Pontos:  ${chalk.green(formatters.currency(comparison.loopWithPoints - comparison.loopReturn))}`)
console.log(`    • Retorno Total:     ${chalk.bold.green(formatters.currency(comparison.loopWithPoints))}`)

console.log(chalk.white('\n  Veredicto:'))
if (comparison.worthIt) {
  console.log(`    ${chalk.green('✅ LOOP VALE A PENA!')}`)
  console.log(`    ${chalk.italic(comparison.reasoning)}`)
} else {
  console.log(`    ${chalk.red('❌ LENDING SIMPLES É MELHOR')}`)
  console.log(`    ${chalk.italic(comparison.reasoning)}`)
}

// ==================== CUSTO DE GAS ====================
console.log(chalk.yellow.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))
console.log(chalk.yellow.bold('  ⛽ ANÁLISE DE CUSTOS DE GAS'))
console.log(chalk.yellow.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'))

// Ethereum mainnet (caro)
const gasEth = calculator.calculateGasCost(
  7,       // 7 iterations
  30,      // 30 gwei
  2000     // ETH = $2000
)

console.log(chalk.white('  Ethereum Mainnet (30 gwei, ETH=$2000):'))
console.log(`    • Setup Gas:     ${chalk.red(formatters.currency(gasEth.setupGasCost))}`)
console.log(`    • Unwind Gas:    ${chalk.red(formatters.currency(gasEth.unwindGasCost))}`)
console.log(`    • TOTAL:         ${chalk.bold.red(formatters.currency(gasEth.totalGasCost))}`)
console.log(`    • Break-even:    ${chalk.yellow(gasEth.breakEvenDays.toFixed(0) + ' dias')}`)

// Arbitrum (barato)
const gasArb = calculator.calculateGasCost(
  7,
  0.1,     // 0.1 gwei (Arbitrum é muito barato)
  2000
)

console.log(chalk.white('\n  Arbitrum (0.1 gwei, ETH=$2000):'))
console.log(`    • TOTAL Gas:     ${chalk.green(formatters.currency(gasArb.totalGasCost))}`)
console.log(`    • Break-even:    ${chalk.green(gasArb.breakEvenDays.toFixed(1) + ' dias')}`)
console.log(`    ${chalk.green('✅ Custo de gas negligível em L2s!')}`)

// ==================== RECOMENDAÇÃO DE PROTOCOLO ====================
console.log(chalk.magenta.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.magenta.bold('║           RECOMENDAÇÕES POR PERFIL                 ║'))
console.log(chalk.magenta.bold('╚════════════════════════════════════════════════════╝\n'))

const rec1 = calculator.recommendProtocol(200000, 'LOW')
console.log(chalk.white('  Perfil: Capital Grande ($200k) + Baixo Risco'))
console.log(`    • Protocolo:   ${chalk.bold.cyan(rec1.protocol)}`)
console.log(`    • Max LTV:     ${chalk.cyan(formatters.percentage(rec1.maxLTV * 100))}`)
console.log(`    • Iterações:   ${chalk.cyan(rec1.recommendedIterations.toString())}`)
console.log(`    • Razão:       ${chalk.italic(rec1.reasoning)}`)

const rec2 = calculator.recommendProtocol(50000, 'MEDIUM')
console.log(chalk.white('\n  Perfil: Capital Médio ($50k) + Risco Moderado'))
console.log(`    • Protocolo:   ${chalk.bold.cyan(rec2.protocol)}`)
console.log(`    • Max LTV:     ${chalk.cyan(formatters.percentage(rec2.maxLTV * 100))}`)
console.log(`    • Iterações:   ${chalk.cyan(rec2.recommendedIterations.toString())}`)
console.log(`    • Razão:       ${chalk.italic(rec2.reasoning)}`)

const rec3 = calculator.recommendProtocol(10000, 'HIGH')
console.log(chalk.white('\n  Perfil: Capital Pequeno ($10k) + Alto Risco'))
console.log(`    • Protocolo:   ${chalk.bold.cyan(rec3.protocol)}`)
console.log(`    • Max LTV:     ${chalk.cyan(formatters.percentage(rec3.maxLTV * 100))}`)
console.log(`    • Iterações:   ${chalk.cyan(rec3.recommendedIterations.toString())}`)
console.log(`    • Razão:       ${chalk.italic(rec3.reasoning)}`)

// ==================== EXEMPLO PRÁTICO ====================
console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════╗'))
console.log(chalk.cyan.bold('║        EXEMPLO PRÁTICO: POSIÇÃO DO USUÁRIO         ║'))
console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════╝\n'))

const userLoop = calculator.calculateLoop(
  'Morpho',
  50000,   // $50k
  0.70,    // 70% LTV (conservador)
  0.055,   // 5.5% supply
  0.025,   // 2.5% borrow
  5
)

console.log(chalk.white('  Sua Posição:'))
console.log(`    • Investimento:      ${chalk.cyan('$50,000')}`)
console.log(`    • Total Depositado:  ${chalk.bold.cyan(formatters.currency(userLoop.totalSupplied))}`)
console.log(`    • Total Emprestado:  ${chalk.yellow(formatters.currency(userLoop.totalBorrowed))}`)
console.log(`    • APY Líquido:       ${chalk.bold.green(formatters.percentage(userLoop.netAPY))}`)

const userMultiplier = calculator.calculatePointsMultiplier(50000, userLoop.totalSupplied)

console.log(chalk.white('\n  Benefícios:'))
console.log(`    • Ganho APY anual:   ${chalk.green(formatters.currency(50000 * userLoop.netAPY / 100))}`)
console.log(`    • Points Multiplier: ${chalk.magenta(userMultiplier.toFixed(2) + 'x')}`)
console.log(`    • Health Factor:     ${formatters.healthFactor(userLoop.healthFactor)}`)

const userCrash30 = calculator.simulatePriceImpact(userLoop, 2000, -30)
const userCrash50 = calculator.simulatePriceImpact(userLoop, 2000, -50)

console.log(chalk.white('\n  Teste de Stress:'))
console.log(`    • Crash 30%: HF=${chalk.yellow(userCrash30.newHealthFactor.toFixed(2))} ${userCrash30.isLiquidated ? chalk.red('🚨 LIQUIDADO') : chalk.green('✅ Safe')}`)
console.log(`    • Crash 50%: HF=${chalk.red(userCrash50.newHealthFactor.toFixed(2))} ${userCrash50.isLiquidated ? chalk.red('🚨 LIQUIDADO') : chalk.green('✅ Safe')}`)

console.log(chalk.gray('\n─────────────────────────────────────────────────────'))
console.log(chalk.gray('  ATENÇÃO: Risco de liquidação em crashes severos'))
console.log(chalk.gray('  Monitore health factor diariamente'))
console.log(chalk.gray('─────────────────────────────────────────────────────\n'))

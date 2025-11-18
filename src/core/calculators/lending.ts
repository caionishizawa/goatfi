/**
 * Calculadora de Lending Loops
 *
 * Lending Loop = Depositar → Emprestar contra depósito → Re-depositar → Repeat
 *
 * Estratégia:
 * 1. Depositar $10k ETH (ganha supply APY)
 * 2. Emprestar $7.5k USDC a 75% LTV (paga borrow APY)
 * 3. Trocar USDC por ETH e depositar novamente
 * 4. Repetir N vezes
 *
 * Benefícios:
 * - Amplificar APY líquido se (Supply APY > Borrow APY)
 * - Multiplicar pontos de protocolo (cada depósito conta)
 * - Manter exposure ao asset (não vende ETH)
 *
 * Riscos:
 * - Liquidação se preço do colateral cai
 * - APY negativo se borrow > supply
 * - Complexidade para desmontar posição
 */

import { LendingLoop } from '../models/types'

export class LendingCalculator {
  /**
   * Protocolos com auto-repay (menos risco de liquidação)
   * Morpho e Euler possuem mecanismos automáticos
   */
  private readonly AUTO_REPAY_PROTOCOLS = ['morpho', 'euler', 'compound v3']

  /**
   * Calcula posição completa de lending loop
   *
   * Fórmula de série geométrica:
   * Total Supplied = initialDeposit * (1 - LTV^(n+1)) / (1 - LTV)
   *
   * Onde:
   * - LTV = Loan-to-Value ratio (ex: 0.75 = 75%)
   * - n = número de iterações
   *
   * @param protocol - Nome do protocolo (Morpho, Aave, etc)
   * @param initialDeposit - Depósito inicial em USD
   * @param ltv - Loan-to-Value ratio (0-1)
   * @param supplyAPY - APY de supply (0-1)
   * @param borrowAPY - APY de borrow (0-1)
   * @param iterations - Número de loops (padrão 5)
   * @returns Análise completa da posição
   */
  calculateLoop(
    protocol: string,
    initialDeposit: number,
    ltv: number,
    supplyAPY: number,
    borrowAPY: number,
    iterations: number = 5
  ): LendingLoop {
    // Validações
    if (ltv >= 1 || ltv <= 0) {
      throw new Error('LTV deve estar entre 0 e 1')
    }
    if (iterations < 1) {
      throw new Error('Iterations deve ser >= 1')
    }

    // Verificar se protocolo tem auto-repay
    const hasAutoRepay = this.AUTO_REPAY_PROTOCOLS.includes(protocol.toLowerCase())

    // Calcular total depositado (série geométrica)
    const totalSupplied = initialDeposit * (1 - Math.pow(ltv, iterations + 1)) / (1 - ltv)

    // Total emprestado = Total depositado - Depósito inicial
    const totalBorrowed = totalSupplied - initialDeposit

    // Calcular APY líquido
    const supplyEarnings = totalSupplied * supplyAPY
    const borrowCost = totalBorrowed * borrowAPY
    const netAPY = ((supplyEarnings - borrowCost) / initialDeposit) * 100

    // Calcular Health Factor
    // HF = (Collateral * Liquidation Threshold) / Borrowed
    // Liquidation threshold geralmente = LTV * 1.1
    const liquidationThreshold = ltv * 1.1
    const healthFactor = (totalSupplied * liquidationThreshold) / totalBorrowed

    // Calcular preço de liquidação
    // Assumindo que depositou ETH a $2000
    const currentPrice = 2000 // placeholder - deveria ser parâmetro
    const liquidationPrice = currentPrice * (totalBorrowed / (totalSupplied * liquidationThreshold))

    // Calcular iterações ótimas
    // Protocolos com auto-repay podem fazer mais loops com segurança
    // Sem auto-repay, limitar a 3 iterações para gerenciar risco
    const maxSafeIterations = hasAutoRepay ? 10 : 3
    const optimalIterations = Math.min(
      maxSafeIterations,
      this.calculateOptimalIterations(ltv, supplyAPY, borrowAPY)
    )

    return {
      protocol,
      initialDeposit,
      totalSupplied,
      totalBorrowed,
      netAPY,
      healthFactor,
      liquidationPrice,
      hasAutoRepay,
      optimalIterations
    }
  }

  /**
   * Calcula número ótimo de iterações
   *
   * Retorno marginal diminui a cada iteração
   * Parar quando retorno adicional < 0.1%
   */
  private calculateOptimalIterations(
    ltv: number,
    supplyAPY: number,
    borrowAPY: number
  ): number {
    let iterations = 1
    let previousAPY = 0
    const threshold = 0.001 // 0.1% improvement threshold

    while (iterations < 20) {
      // Simular APY com N iterações
      const totalSupplied = (1 - Math.pow(ltv, iterations + 1)) / (1 - ltv)
      const totalBorrowed = totalSupplied - 1
      const netAPY = (totalSupplied * supplyAPY) - (totalBorrowed * borrowAPY)

      // Se melhoria marginal < threshold, parar
      if (iterations > 1 && (netAPY - previousAPY) < threshold) {
        return iterations - 1
      }

      previousAPY = netAPY
      iterations++
    }

    return iterations
  }

  /**
   * Calcula multiplicador de pontos de protocolo
   *
   * Cada $ depositado gera pontos
   * Com lending loop, $10k inicial vira $30k depositado
   * Multiplicador de pontos = 3x
   */
  calculatePointsMultiplier(
    initialDeposit: number,
    totalSupplied: number
  ): number {
    return totalSupplied / initialDeposit
  }

  /**
   * Simula impacto de mudança de preço no health factor
   *
   * Útil para planejar níveis de liquidação
   */
  simulatePriceImpact(
    loop: LendingLoop,
    currentPrice: number,
    priceChange: number // % de mudança
  ): {
    newPrice: number
    newHealthFactor: number
    isLiquidated: boolean
    marginOfSafety: number
  } {
    const newPrice = currentPrice * (1 + priceChange / 100)

    // Novo valor do colateral
    const newCollateralValue = loop.totalSupplied * (newPrice / currentPrice)

    // Health factor com novo preço
    const liquidationThreshold = 0.825 // 82.5% típico
    const newHealthFactor = (newCollateralValue * liquidationThreshold) / loop.totalBorrowed

    // Liquidação se HF < 1
    const isLiquidated = newHealthFactor < 1

    // Margem de segurança (quanto preço pode cair antes de liquidar)
    const marginOfSafety = ((newHealthFactor - 1) / newHealthFactor) * 100

    return {
      newPrice,
      newHealthFactor,
      isLiquidated,
      marginOfSafety
    }
  }

  /**
   * Compara lending loop vs lending simples
   *
   * Ajuda a decidir se vale a pena fazer o loop
   */
  compareWithSimpleLending(
    initialDeposit: number,
    simpleLendingAPY: number,
    loopNetAPY: number,
    pointsMultiplier: number,
    pointsValue: number // $ por ponto
  ): {
    simpleReturn: number
    loopReturn: number
    loopWithPoints: number
    worthIt: boolean
    reasoning: string
  } {
    // Retorno de lending simples
    const simpleReturn = initialDeposit * simpleLendingAPY

    // Retorno de loop (APY)
    const loopReturn = initialDeposit * (loopNetAPY / 100)

    // Retorno de loop + pontos
    const pointsEarned = initialDeposit * pointsMultiplier * pointsValue
    const loopWithPoints = loopReturn + pointsEarned

    // Vale a pena?
    const worthIt = loopWithPoints > simpleReturn * 1.1 // Precisa ser 10% melhor

    let reasoning = ''
    if (worthIt) {
      const improvement = ((loopWithPoints / simpleReturn) - 1) * 100
      reasoning = `Loop oferece ${improvement.toFixed(1)}% mais retorno incluindo pontos`
    } else {
      reasoning = 'Loop não compensa a complexidade e risco adicional'
    }

    return {
      simpleReturn,
      loopReturn,
      loopWithPoints,
      worthIt,
      reasoning
    }
  }

  /**
   * Calcula custo de gas para montar/desmontar loop
   *
   * Importante considerar em chains caras (Ethereum mainnet)
   */
  calculateGasCost(
    iterations: number,
    gasPriceGwei: number,
    ethPrice: number
  ): {
    setupGasCost: number
    unwindGasCost: number
    totalGasCost: number
    breakEvenDays: number
  } {
    // Estimativa de gas por operação
    const gasPerOperation = 150000 // ~150k gas por deposit+borrow

    // Setup: N iterações
    const setupGas = gasPerOperation * iterations

    // Unwind: N iterações para desfazer
    const unwindGas = gasPerOperation * iterations

    // Total gas
    const totalGas = setupGas + unwindGas

    // Custo em USD
    const totalGasCost = (totalGas * gasPriceGwei * ethPrice) / 1e9

    // Dias para break even (assumindo $100/dia de retorno extra)
    const breakEvenDays = totalGasCost / 100

    return {
      setupGasCost: (setupGas * gasPriceGwei * ethPrice) / 1e9,
      unwindGasCost: (unwindGas * gasPriceGwei * ethPrice) / 1e9,
      totalGasCost,
      breakEvenDays
    }
  }

  /**
   * Recomendação de protocolo baseado em parâmetros
   */
  recommendProtocol(
    capitalSize: number,
    riskTolerance: 'LOW' | 'MEDIUM' | 'HIGH'
  ): {
    protocol: string
    reasoning: string
    maxLTV: number
    recommendedIterations: number
  } {
    // Morpho: Melhor para grandes capitais, baixo risco
    if (capitalSize > 100000 && riskTolerance === 'LOW') {
      return {
        protocol: 'Morpho',
        reasoning: 'Auto-repay, baixas fees, seguro para grandes posições',
        maxLTV: 0.70,
        recommendedIterations: 5
      }
    }

    // Aave: Mais testado, médio risco
    if (riskTolerance === 'MEDIUM') {
      return {
        protocol: 'Aave V3',
        reasoning: 'Protocolo mais testado, boa liquidez, e-mode disponível',
        maxLTV: 0.75,
        recommendedIterations: 3
      }
    }

    // Compound: Simples, conservador
    return {
      protocol: 'Compound V3',
      reasoning: 'Simples de usar, conservador, bom para iniciantes',
      maxLTV: 0.65,
      recommendedIterations: 2
    }
  }
}

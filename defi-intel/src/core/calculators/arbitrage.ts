/**
 * Calculadora de Arbitragem
 *
 * Implementa estratégias de arbitragem do usuário:
 * 1. Sandwich (específica): Operar spread entre Hyperliquid e Binance
 * 2. CEX-DEX: Diferenças de preço entre exchanges centralizadas e DEXs
 * 3. Stablecoin Depeg: Aproveitar depegs de stablecoins
 *
 * IMPORTANTE: Todas estratégias consideram farming de pontos de protocolo
 */

import { ArbitrageOpportunity } from '../models/types'

export class ArbitrageCalculator {
  /**
   * ESTRATÉGIA SANDWICH (específica do usuário)
   *
   * Operação em 2 exchanges (ex: Hyperliquid + Binance):
   * 1. Comprar quando exchange A está X% mais barato
   * 2. Vender quando exchange B está X% mais caro
   * 3. Dobra o volume em ambas exchanges (farming pontos)
   *
   * Exemplo:
   * - Preço médio: $100
   * - Spread: 0.8%
   * - Comprar em A: $99.60
   * - Vender em B: $100.40
   * - Profit: $0.80 por unidade (menos fees)
   *
   * @param currentPrice - Preço de referência (médio)
   * @param spread - Spread total entre exchanges (%)
   * @param capital - Capital para a operação
   * @param exchangeFee - Fee por exchange (padrão 0.02%)
   * @returns Análise completa da oportunidade
   */
  calculateSandwich(
    currentPrice: number,
    spread: number,
    capital: number,
    exchangeFee: number = 0.0002
  ): ArbitrageOpportunity {
    // Calcular preços de entrada e saída
    const entryPrice = currentPrice * (1 - spread / 200) // Metade do spread abaixo
    const exitPrice = currentPrice * (1 + spread / 200)  // Metade do spread acima

    // Tamanho da posição (metade do capital em cada lado)
    const positionSize = capital / 2

    // Calcular lucro bruto
    const grossProfit = (exitPrice - entryPrice) * positionSize

    // Calcular fees totais
    // 2 exchanges * 2 trades (buy + sell) * fee
    const totalFees = positionSize * 2 * exchangeFee * 2

    // Lucro líquido
    const netProfit = grossProfit - totalFees

    // ROI
    const roi = (netProfit / capital) * 100

    // Volume gerado para pontos (dobra em cada exchange)
    const volumeForPoints = positionSize * 4

    // Classificação de risco baseada no spread
    let risk: 'LOW' | 'MEDIUM' | 'HIGH'
    if (spread > 1.0) risk = 'HIGH'      // Spread alto = mercado volátil
    else if (spread > 0.5) risk = 'MEDIUM'
    else risk = 'LOW'

    return {
      type: 'SANDWICH',
      entryPrice,
      exitPrice,
      spread: exitPrice - entryPrice,
      fees: totalFees,
      netProfit,
      roi,
      volumeForPoints,
      risk
    }
  }

  /**
   * ARBITRAGEM CEX-DEX
   *
   * Aproveita diferenças de preço entre:
   * - CEX (Centralized Exchange): Binance, Bybit, etc
   * - DEX (Decentralized Exchange): Uniswap, Curve, etc
   *
   * Considerações:
   * - Fees de CEX geralmente menores (0.1%)
   * - Fees de DEX maiores + gas (0.3% + $5-50)
   * - Risco de slippage em DEX
   *
   * @param cexPrice - Preço na CEX
   * @param dexPrice - Preço na DEX
   * @param size - Tamanho da posição ($)
   * @param cexFee - Fee da CEX (padrão 0.1%)
   * @param dexFee - Fee da DEX (padrão 0.3%)
   * @param gasUSD - Custo de gas em USD (padrão $5)
   * @returns Análise da oportunidade
   */
  calculateCEXDEX(
    cexPrice: number,
    dexPrice: number,
    size: number,
    cexFee: number = 0.001,
    dexFee: number = 0.003,
    gasUSD: number = 5
  ): {
    profitable: boolean
    netProfit: number
    roi: number
    action: string
    minSizeForProfit: number
  } {
    // Calcular spread
    const spread = Math.abs(cexPrice - dexPrice)
    const spreadPerc = (spread / Math.min(cexPrice, dexPrice)) * 100

    // Calcular fees totais
    const totalFees = (size * cexFee) + (size * dexFee) + gasUSD

    // Lucro bruto
    const grossProfit = spread * (size / Math.min(cexPrice, dexPrice))

    // Lucro líquido
    const netProfit = grossProfit - totalFees

    // ROI
    const roi = (netProfit / size) * 100

    // Ação recomendada
    const action = cexPrice < dexPrice
      ? 'BUY on CEX → SELL on DEX'
      : 'BUY on DEX → SELL on CEX'

    // Tamanho mínimo para ser lucrativo
    // Resolver: (spread * size) - (size * totalFeeRate) - gas = 0
    const totalFeeRate = cexFee + dexFee
    const minSizeForProfit = gasUSD / (spreadPerc / 100 - totalFeeRate)

    return {
      profitable: netProfit > 0,
      netProfit,
      roi,
      action,
      minSizeForProfit: Math.max(0, minSizeForProfit)
    }
  }

  /**
   * ARBITRAGEM DE STABLECOIN DEPEG
   *
   * Aproveita quando stablecoins saem do peg de $1.00
   *
   * Exemplo:
   * - USDC depega para $0.97 durante crise bancária
   * - Comprar USDC a $0.97
   * - Vender quando voltar a $1.00
   * - Profit: 3% (menos fees)
   *
   * RISCO: Stablecoin pode não voltar ao peg (ex: UST)
   *
   * @param currentPrice - Preço atual da stable (ex: 0.97)
   * @param targetPrice - Preço alvo (geralmente 1.00)
   * @param size - Tamanho da posição
   * @param fee - Fee da exchange (padrão 0.1%)
   * @returns Análise de risco/retorno
   */
  calculateStablecoinArbitrage(
    stableName: string,
    currentPrice: number,
    targetPrice: number = 1.0,
    size: number,
    fee: number = 0.001
  ): {
    depegPercentage: number
    potentialProfit: number
    roi: number
    risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME'
    reasoning: string
  } {
    // Calcular depeg
    const depegPercentage = ((targetPrice - currentPrice) / targetPrice) * 100

    // Profit potencial
    const grossProfit = size * (targetPrice - currentPrice)
    const fees = size * fee * 2 // Buy + sell
    const potentialProfit = grossProfit - fees

    // ROI
    const roi = (potentialProfit / size) * 100

    // Avaliar risco baseado no depeg
    let risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME'
    let reasoning = ''

    if (depegPercentage < 0.5) {
      risk = 'LOW'
      reasoning = 'Depeg mínimo, provavelmente temporário'
    } else if (depegPercentage < 2) {
      risk = 'MEDIUM'
      reasoning = 'Depeg moderado, investigar causa'
    } else if (depegPercentage < 5) {
      risk = 'HIGH'
      reasoning = 'Depeg significativo, risco de não recuperar'
    } else {
      risk = 'EXTREME'
      reasoning = 'Depeg extremo, pode ser colapso permanente'
    }

    // Stablecoins algorítmicas são mais arriscadas
    if (stableName.toLowerCase().includes('ust') ||
        stableName.toLowerCase().includes('dei') ||
        stableName.toLowerCase().includes('algo')) {
      risk = 'EXTREME'
      reasoning += ' - Stablecoin algorítmica (alto risco)'
    }

    return {
      depegPercentage,
      potentialProfit,
      roi,
      risk,
      reasoning
    }
  }

  /**
   * Calcula arbitragem triangular (3 pares)
   *
   * Exemplo: ETH/USDC → BTC/ETH → USDC/BTC
   * Se os preços não estão perfeitamente alinhados, há lucro
   *
   * Mais complexo, mas pode gerar lucros sem risco de mercado
   */
  calculateTriangularArbitrage(
    priceAB: number,  // Ex: ETH/USDC = 2000
    priceBC: number,  // Ex: BTC/ETH = 20
    priceCA: number,  // Ex: USDC/BTC = 0.000025
    capital: number,
    fee: number = 0.001
  ): {
    hasOpportunity: boolean
    impliedRate: number
    profit: number
    path: string
  } {
    // Calcular taxa implícita (deve ser 1.0 se não há arbitragem)
    const impliedRate = priceAB * priceBC * priceCA

    // Ajustar por fees (3 trades)
    const feeMultiplier = Math.pow(1 - fee, 3)

    // Profit
    const grossProfit = capital * (impliedRate - 1)
    const profit = capital * (impliedRate * feeMultiplier - 1)

    // Path de arbitragem
    let path = ''
    if (impliedRate > 1) {
      path = 'A → B → C → A'
    } else if (impliedRate < 1) {
      path = 'A → C → B → A'
    }

    return {
      hasOpportunity: Math.abs(profit) > capital * 0.001, // Mínimo 0.1% profit
      impliedRate,
      profit,
      path
    }
  }

  /**
   * Análise de múltiplas oportunidades para escolher a melhor
   */
  rankOpportunities(opportunities: ArbitrageOpportunity[]): ArbitrageOpportunity[] {
    return opportunities
      .filter(opp => opp.netProfit > 0)
      .sort((a, b) => {
        // Ordenar por Sharpe ratio simplificado (ROI / risco)
        const riskScore = { LOW: 1, MEDIUM: 2, HIGH: 3 }
        const sharpeA = a.roi / riskScore[a.risk]
        const sharpeB = b.roi / riskScore[b.risk]
        return sharpeB - sharpeA
      })
  }
}

/**
 * Calculadora de Yield Tokens (YT) e Principal Tokens (PT)
 *
 * Baseado em protocolos como Pendle Finance que tokenizam yield.
 *
 * Conceitos:
 * - PT (Principal Token): Token que vale 1:1 com underlying na maturidade
 * - YT (Yield Token): Token que captura todo o yield até a maturidade
 * - Underlying: Asset base (ex: stETH, GLP, etc)
 *
 * Estratégias:
 * 1. Comprar PT = Fixed yield (APY implícito)
 * 2. Comprar YT = Alavancagem no yield + pontos de protocolo
 * 3. Arbitragem = YT + PT deve valer ~1 Underlying
 */

export class YTPTCalculator {
  /**
   * Calcula o APY implícito do PT
   *
   * Lógica:
   * - PT será resgatado por 1 underlying na maturidade
   * - Se PT custa $0.95 hoje e vale $1.00 em 90 dias
   * - APY implícito = ((1/0.95) - 1) * (365/90) * 100
   *
   * @param underlyingPrice - Preço do asset base
   * @param ptPrice - Preço atual do PT
   * @param daysToMaturity - Dias até a maturidade
   * @returns APY implícito (%)
   */
  calculateImpliedAPY(
    underlyingPrice: number,
    ptPrice: number,
    daysToMaturity: number
  ): number {
    if (daysToMaturity <= 0) return 0

    // Retorno até maturidade (underlying/pt - 1)
    const returnToMaturity = (underlyingPrice / ptPrice) - 1

    // Anualizar o retorno
    const annualizedAPY = returnToMaturity * (365 / daysToMaturity) * 100

    return annualizedAPY
  }

  /**
   * Verifica oportunidade de arbitragem YT + PT
   *
   * Regra: YT + PT ≈ 1 Underlying (podem ter pequeno desconto por fees)
   *
   * Se YT ($4) + PT ($95) = $99, mas Underlying = $100
   * → Arbitragem: Comprar YT+PT, vender Underlying
   *
   * @returns Informação sobre arbitragem disponível
   */
  checkArbitrage(
    ytPrice: number,
    ptPrice: number,
    underlyingPrice: number
  ): {
    hasArbitrage: boolean
    spread: number
    spreadPercentage: number
    action: string
    profitPotential: number
  } {
    const sum = ytPrice + ptPrice
    const spread = underlyingPrice - sum
    const spreadPercentage = (spread / underlyingPrice) * 100

    // Threshold de 0.5% para considerar arbitragem (cobrir fees/slippage)
    const hasArbitrage = Math.abs(spreadPercentage) > 0.5

    let action = 'HOLD - No arbitrage'
    let profitPotential = 0

    if (spread > 0) {
      // YT+PT mais barato que underlying
      action = 'BUY YT+PT, SELL UNDERLYING'
      profitPotential = spread
    } else if (spread < 0) {
      // YT+PT mais caro que underlying
      action = 'SELL YT+PT, BUY UNDERLYING'
      profitPotential = Math.abs(spread)
    }

    return {
      hasArbitrage,
      spread,
      spreadPercentage,
      action,
      profitPotential
    }
  }

  /**
   * Calcula alavancagem do YT para farming de pontos
   *
   * Estratégia específica do usuário:
   * - Comprar YT em vez de Underlying para multiplicar pontos
   * - Se Underlying = $100 e YT = $4, leverage = 25x
   * - Cada $1 em YT captura yield de $25 de underlying
   *
   * IMPORTANTE: Alto risco! Se yield cai, YT pode ir a zero.
   *
   * @param underlyingPrice - Preço do underlying
   * @param ytPrice - Preço do YT
   * @param pointsRate - Taxa de pontos por $ de underlying (ex: 0.001 = 0.1%)
   * @returns Análise de alavancagem e pontos
   */
  calculateYTLeverage(
    underlyingPrice: number,
    ytPrice: number,
    pointsRate: number
  ): {
    leverage: number
    pointsMultiplier: number
    breakeven: number
    risk: string
  } {
    // Leverage = quanto de underlying exposure por $ de YT
    const leverage = underlyingPrice / ytPrice

    // Multiplicador de pontos
    const pointsMultiplier = leverage * pointsRate

    // Breakeven = quanto o yield precisa ser para YT não ir a zero
    // (simplificado - não considera tempo)
    const breakeven = ytPrice / underlyingPrice

    // Classificação de risco
    let risk = 'LOW'
    if (leverage > 20) risk = 'EXTREME'
    else if (leverage > 10) risk = 'HIGH'
    else if (leverage > 5) risk = 'MEDIUM'

    return {
      leverage,
      pointsMultiplier,
      breakeven,
      risk
    }
  }

  /**
   * Compara estratégias: YT vs PT vs Underlying
   *
   * Considera:
   * - Yield esperado
   * - Pontos de protocolo
   * - Risco
   *
   * @returns Melhor estratégia para o perfil
   */
  compareBestStrategy(
    underlyingPrice: number,
    ytPrice: number,
    ptPrice: number,
    daysToMaturity: number,
    expectedYieldAPY: number,
    pointsRate: number
  ): {
    bestStrategy: 'BUY_YT' | 'BUY_PT' | 'BUY_UNDERLYING' | 'ARBITRAGE'
    reasoning: string
    expectedReturn: number
    risk: string
  } {
    // Checar arbitragem primeiro
    const arb = this.checkArbitrage(ytPrice, ptPrice, underlyingPrice)
    if (arb.hasArbitrage) {
      return {
        bestStrategy: 'ARBITRAGE',
        reasoning: arb.action,
        expectedReturn: arb.spreadPercentage,
        risk: 'LOW'
      }
    }

    // Calcular retornos de cada estratégia
    const ptAPY = this.calculateImpliedAPY(underlyingPrice, ptPrice, daysToMaturity)
    const ytLeverage = this.calculateYTLeverage(underlyingPrice, ytPrice, pointsRate)

    // YT: retorno do yield amplificado + pontos
    const ytReturn = expectedYieldAPY * ytLeverage.leverage + (pointsRate * 100)

    // PT: APY implícito fixo
    const ptReturn = ptAPY

    // Underlying: yield normal + pontos normais
    const underlyingReturn = expectedYieldAPY + (pointsRate * 100)

    // Decidir melhor estratégia
    if (ytReturn > ptReturn && ytReturn > underlyingReturn && ytLeverage.risk !== 'EXTREME') {
      return {
        bestStrategy: 'BUY_YT',
        reasoning: `YT oferece ${ytLeverage.leverage.toFixed(1)}x leverage no yield + ${ytLeverage.pointsMultiplier.toFixed(2)}x pontos`,
        expectedReturn: ytReturn,
        risk: ytLeverage.risk
      }
    } else if (ptReturn > underlyingReturn) {
      return {
        bestStrategy: 'BUY_PT',
        reasoning: `PT oferece ${ptAPY.toFixed(2)}% APY fixo até maturidade`,
        expectedReturn: ptReturn,
        risk: 'LOW'
      }
    } else {
      return {
        bestStrategy: 'BUY_UNDERLYING',
        reasoning: 'Underlying oferece melhor risco/retorno',
        expectedReturn: underlyingReturn,
        risk: 'LOW'
      }
    }
  }

  /**
   * Calcula ROI potencial de uma posição YT
   *
   * Útil para planejar entrada/saída
   */
  calculateYTROI(
    entryPrice: number,
    currentPrice: number,
    yieldEarned: number,
    pointsValue: number
  ): {
    priceROI: number
    yieldROI: number
    pointsROI: number
    totalROI: number
  } {
    const priceROI = ((currentPrice - entryPrice) / entryPrice) * 100
    const yieldROI = (yieldEarned / entryPrice) * 100
    const pointsROI = (pointsValue / entryPrice) * 100
    const totalROI = priceROI + yieldROI + pointsROI

    return { priceROI, yieldROI, pointsROI, totalROI }
  }
}

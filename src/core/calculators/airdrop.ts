/**
 * Calculadora de Expected Value (EV) para Airdrops
 *
 * Calcula o valor esperado de airdrops baseado em:
 * - Pontos acumulados vs total de pontos
 * - Múltiplos cenários de FDV (pessimista, base, otimista)
 * - Capital investido para acumular pontos
 *
 * Fórmula: EV = (FDV * %Airdrop / TotalPontos) * MeusPontos
 */

import { AirdropProject, AirdropResult } from '../models/types'

export class AirdropCalculator {
  /**
   * Pesos para cálculo ponderado de EV
   * Ajustável conforme tolerância ao risco do usuário
   */
  private readonly WEIGHTS = {
    pessimistic: 0.5,  // 50% - cenário conservador tem mais peso
    base: 0.3,         // 30% - cenário base
    optimistic: 0.2    // 20% - cenário otimista tem menos peso
  }

  /**
   * Calcula o EV completo de um projeto de airdrop
   */
  calculate(project: AirdropProject): AirdropResult {
    // Calcular EV para cada cenário de FDV
    const evPessimistic = this.calculateEV(
      project.fdvPessimistic,
      project.airdropPercentage,
      project.totalPoints,
      project.myPoints
    )

    const evBase = this.calculateEV(
      project.fdvBase,
      project.airdropPercentage,
      project.totalPoints,
      project.myPoints
    )

    const evOptimistic = this.calculateEV(
      project.fdvOptimistic,
      project.airdropPercentage,
      project.totalPoints,
      project.myPoints
    )

    // Calcular EV ponderado (weighted average)
    const evWeighted =
      evPessimistic * this.WEIGHTS.pessimistic +
      evBase * this.WEIGHTS.base +
      evOptimistic * this.WEIGHTS.optimistic

    // Calcular ROI baseado no EV ponderado
    const roi = ((evWeighted - project.capitalInvested) / project.capitalInvested) * 100

    // Custo por ponto (útil para comparar eficiência entre projetos)
    const costPerPoint = project.capitalInvested / project.myPoints

    // Determinar recomendação baseada em ROI
    let recommendation: 'BUY' | 'HOLD' | 'AVOID'
    if (roi > 50) {
      recommendation = 'BUY'   // ROI > 50% = vale a pena investir mais
    } else if (roi > 0) {
      recommendation = 'HOLD'  // ROI positivo = manter posição atual
    } else {
      recommendation = 'AVOID' // ROI negativo = evitar ou sair
    }

    return {
      evPessimistic,
      evBase,
      evOptimistic,
      evWeighted,
      roi,
      costPerPoint,
      recommendation
    }
  }

  /**
   * Calcula o Expected Value para um único cenário
   *
   * Fórmula:
   * 1. Valor total do airdrop = FDV * (% do airdrop / 100)
   * 2. Valor por ponto = Valor total / Total de pontos
   * 3. Meu EV = Valor por ponto * Meus pontos
   */
  private calculateEV(
    fdv: number,
    airdropPerc: number,
    totalPoints: number,
    myPoints: number
  ): number {
    const airdropValue = fdv * (airdropPerc / 100)
    const valuePerPoint = airdropValue / totalPoints
    return myPoints * valuePerPoint
  }

  /**
   * Compara o EV do airdrop com alternativa de lending estável
   *
   * Útil para decidir entre:
   * - Farmar pontos (risco/volatilidade)
   * - Emprestar stablecoins (retorno garantido)
   *
   * @param ev - Expected Value do airdrop
   * @param capital - Capital investido
   * @param days - Dias até o airdrop
   * @param stableAPY - APY de lending estável (padrão 20%)
   * @returns Diferença de retorno (positivo = airdrop é melhor)
   */
  compareWithStableLending(
    ev: number,
    capital: number,
    days: number,
    stableAPY: number = 0.20
  ): number {
    // Calcular retorno de lending estável no período
    const lendingReturn = capital * stableAPY * (days / 365)

    // Retornar diferença (positivo = airdrop melhor)
    return ev - lendingReturn
  }

  /**
   * Calcula quantos pontos adicionais são necessários para atingir um ROI alvo
   */
  calculatePointsNeeded(
    project: AirdropProject,
    targetROI: number
  ): {
    additionalPoints: number
    additionalCapital: number
    feasible: boolean
  } {
    // Calcular EV alvo baseado no ROI desejado
    const targetEV = project.capitalInvested * (1 + targetROI / 100)

    // Usar cenário base para estimativa
    const airdropValue = project.fdvBase * (project.airdropPercentage / 100)
    const valuePerPoint = airdropValue / project.totalPoints

    // Pontos necessários para atingir o EV alvo
    const pointsNeeded = targetEV / valuePerPoint
    const additionalPoints = pointsNeeded - project.myPoints

    // Capital adicional necessário (assumindo mesmo custo por ponto)
    const costPerPoint = project.capitalInvested / project.myPoints
    const additionalCapital = additionalPoints * costPerPoint

    // Verificar se é feasível (não ultrapassar total de pontos)
    const feasible = pointsNeeded <= project.totalPoints

    return {
      additionalPoints: Math.max(0, additionalPoints),
      additionalCapital: Math.max(0, additionalCapital),
      feasible
    }
  }

  /**
   * Atualizar pesos para cálculo de EV
   * Útil para ajustar conforme perfil de risco
   */
  updateWeights(pessimistic: number, base: number, optimistic: number): void {
    // Validar que soma = 1
    const sum = pessimistic + base + optimistic
    if (Math.abs(sum - 1) > 0.01) {
      throw new Error('Pesos devem somar 1.0')
    }

    Object.assign(this.WEIGHTS, { pessimistic, base, optimistic })
  }
}

/**
 * DeFi Intelligence Platform - Type Definitions
 *
 * Este arquivo contém todas as interfaces e tipos utilizados no sistema.
 * Mantém a consistência de dados entre todas as calculadoras.
 */

// ==================== AIRDROP TYPES ====================

/**
 * Projeto de airdrop com pontos acumulados
 */
export interface AirdropProject {
  name: string              // Nome do projeto (ex: "Hyperliquid")
  symbol: string            // Ticker do token (ex: "HYPE")
  totalPoints: number       // Total de pontos distribuídos globalmente
  airdropPercentage: number // % do supply total para airdrop
  fdvPessimistic: number    // FDV cenário pessimista (USD)
  fdvBase: number           // FDV cenário base (USD)
  fdvOptimistic: number     // FDV cenário otimista (USD)
  myPoints: number          // Meus pontos acumulados
  capitalInvested: number   // Capital investido para ganhar pontos (USD)
}

/**
 * Resultado da análise de EV do airdrop
 */
export interface AirdropResult {
  evPessimistic: number     // Expected Value cenário pessimista
  evBase: number            // Expected Value cenário base
  evOptimistic: number      // Expected Value cenário otimista
  evWeighted: number        // EV ponderado pelos pesos configurados
  roi: number               // Return on Investment (%)
  costPerPoint: number      // Custo por ponto ($)
  recommendation: 'BUY' | 'HOLD' | 'AVOID'  // Recomendação final
}

// ==================== YT/PT TYPES ====================

/**
 * Análise de Principal Tokens (PT) e Yield Tokens (YT)
 * Baseado em Pendle Finance e similar protocols
 */
export interface YTPTAnalysis {
  impliedAPY: number        // APY implícito do PT
  arbitrageSpread: number   // Diferença YT+PT vs Underlying
  ytLeverage: number        // Alavancagem do YT
  bestStrategy: 'BUY_YT' | 'BUY_PT' | 'BUY_UNDERLYING' | 'ARBITRAGE'
  expectedReturn: number    // Retorno esperado (%)
}

/**
 * Informação de mercado para YT/PT
 */
export interface YTPTMarket {
  underlying: string        // Token base (ex: "stETH")
  underlyingPrice: number   // Preço do underlying
  ytPrice: number           // Preço do YT
  ptPrice: number           // Preço do PT
  maturityDate: Date        // Data de maturidade
  pointsRate: number        // Taxa de pontos por $ investido
}

// ==================== ARBITRAGE TYPES ====================

/**
 * Oportunidade de arbitragem identificada
 */
export interface ArbitrageOpportunity {
  type: 'SANDWICH' | 'CEX_DEX' | 'STABLECOIN_DEPEG'
  entryPrice: number        // Preço de entrada
  exitPrice: number         // Preço de saída
  spread: number            // Spread absoluto ($)
  fees: number              // Total de fees ($)
  netProfit: number         // Lucro líquido ($)
  roi: number               // ROI (%)
  volumeForPoints: number   // Volume gerado para pontos
  risk: 'LOW' | 'MEDIUM' | 'HIGH'
}

/**
 * Configuração para arbitragem CEX-DEX
 */
export interface CEXDEXConfig {
  cexPrice: number
  dexPrice: number
  size: number
  cexFee: number
  dexFee: number
  gasUSD: number
}

// ==================== LENDING TYPES ====================

/**
 * Configuração e resultado de Lending Loop
 */
export interface LendingLoop {
  protocol: string          // Nome do protocolo (Morpho, Euler, Aave)
  initialDeposit: number    // Depósito inicial ($)
  totalSupplied: number     // Total depositado após loops ($)
  totalBorrowed: number     // Total emprestado ($)
  netAPY: number            // APY líquido após custos (%)
  healthFactor: number      // Fator de saúde da posição
  liquidationPrice: number  // Preço de liquidação
  hasAutoRepay: boolean     // Protocolo tem auto-repay?
  optimalIterations: number // Número ótimo de iterações
}

/**
 * Parâmetros para calcular lending loop
 */
export interface LendingParams {
  protocol: string
  initialDeposit: number
  ltv: number               // Loan-to-Value ratio (ex: 0.75 = 75%)
  supplyAPY: number         // APY de supply (ex: 0.05 = 5%)
  borrowAPY: number         // APY de borrow (ex: 0.03 = 3%)
  iterations: number        // Número de loops desejados
}

// ==================== UTILITY TYPES ====================

/**
 * Cenários para cálculo ponderado
 */
export interface Scenario {
  pessimistic: number
  base: number
  optimistic: number
}

/**
 * Pesos para EV ponderado
 */
export interface Weights {
  pessimistic: number
  base: number
  optimistic: number
}

/**
 * Resultado genérico de comparação
 */
export interface ComparisonResult {
  strategy: string
  expectedReturn: number
  roi: number
  risk: 'LOW' | 'MEDIUM' | 'HIGH'
  recommendation: string
}

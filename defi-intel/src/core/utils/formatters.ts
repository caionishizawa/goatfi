/**
 * Utilitários de Formatação
 *
 * Funções para formatar números, moedas e percentuais
 * de forma consistente em todo o sistema
 */

/**
 * Formata valores monetários com sufixos (K, M, B)
 */
export function formatCurrency(value: number, decimals: number = 2): string {
  const absValue = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  if (absValue >= 1e9) {
    return `${sign}$${(absValue / 1e9).toFixed(decimals)}B`
  }
  if (absValue >= 1e6) {
    return `${sign}$${(absValue / 1e6).toFixed(decimals)}M`
  }
  if (absValue >= 1e3) {
    return `${sign}$${(absValue / 1e3).toFixed(decimals)}K`
  }
  return `${sign}$${absValue.toFixed(decimals)}`
}

/**
 * Formata percentuais com sinal +/-
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

/**
 * Formata números com separadores de milhar
 */
export function formatNumber(value: number, decimals: number = 0): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value)
}

/**
 * Formata números grandes de forma compacta
 */
export function formatCompact(value: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    compactDisplay: 'short'
  }).format(value)
}

/**
 * Formata ROI com cores baseadas em valor
 * (usado internamente pelos scripts)
 */
export function formatROI(roi: number): string {
  return formatPercentage(roi)
}

/**
 * Formata health factor com indicador de risco
 */
export function formatHealthFactor(hf: number): string {
  if (hf >= 2.0) return `${hf.toFixed(2)} ✅ (Safe)`
  if (hf >= 1.5) return `${hf.toFixed(2)} ⚠️  (Moderate)`
  if (hf >= 1.2) return `${hf.toFixed(2)} ⚠️  (Risky)`
  return `${hf.toFixed(2)} 🚨 (Danger)`
}

/**
 * Formata tempo até maturidade
 */
export function formatTimeToMaturity(days: number): string {
  if (days >= 365) {
    const years = Math.floor(days / 365)
    const remainingDays = days % 365
    return `${years}y ${remainingDays}d`
  }
  if (days >= 30) {
    const months = Math.floor(days / 30)
    const remainingDays = days % 30
    return `${months}m ${remainingDays}d`
  }
  return `${days}d`
}

/**
 * Formata leverage com indicador de risco
 */
export function formatLeverage(leverage: number): string {
  if (leverage >= 10) return `${leverage.toFixed(1)}x 🔥 (Extreme)`
  if (leverage >= 5) return `${leverage.toFixed(1)}x ⚠️  (High)`
  if (leverage >= 2) return `${leverage.toFixed(1)}x ⚡ (Medium)`
  return `${leverage.toFixed(1)}x ✅ (Low)`
}

/**
 * Formata spread de arbitragem
 */
export function formatSpread(spread: number, price: number): string {
  const spreadPerc = (spread / price) * 100
  return `${formatCurrency(spread)} (${formatPercentage(spreadPerc)})`
}

/**
 * Formata recomendação com emoji
 */
export function formatRecommendation(rec: 'BUY' | 'HOLD' | 'AVOID' | string): string {
  switch (rec) {
    case 'BUY': return '🟢 BUY'
    case 'HOLD': return '🟡 HOLD'
    case 'AVOID': return '🔴 AVOID'
    default: return rec
  }
}

/**
 * Formata nível de risco com emoji
 */
export function formatRisk(risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME'): string {
  switch (risk) {
    case 'LOW': return '🟢 LOW'
    case 'MEDIUM': return '🟡 MEDIUM'
    case 'HIGH': return '🟠 HIGH'
    case 'EXTREME': return '🔴 EXTREME'
    default: return risk
  }
}

/**
 * Cria tabela formatada para terminal
 */
export function createTable(headers: string[], rows: string[][]): string {
  // Calcular largura de cada coluna
  const columnWidths = headers.map((header, i) => {
    const maxRowWidth = Math.max(...rows.map(row => (row[i] || '').length))
    return Math.max(header.length, maxRowWidth)
  })

  // Criar separador
  const separator = '─'.repeat(columnWidths.reduce((a, b) => a + b + 3, 1))

  // Criar header
  const headerRow = headers
    .map((header, i) => header.padEnd(columnWidths[i]))
    .join(' │ ')

  // Criar rows
  const dataRows = rows.map(row =>
    row.map((cell, i) => (cell || '').padEnd(columnWidths[i])).join(' │ ')
  )

  return [
    separator,
    headerRow,
    separator,
    ...dataRows,
    separator
  ].join('\n')
}

/**
 * Objeto exportado com todos os formatters
 */
export const formatters = {
  currency: formatCurrency,
  percentage: formatPercentage,
  number: formatNumber,
  compact: formatCompact,
  roi: formatROI,
  healthFactor: formatHealthFactor,
  timeToMaturity: formatTimeToMaturity,
  leverage: formatLeverage,
  spread: formatSpread,
  recommendation: formatRecommendation,
  risk: formatRisk,
  table: createTable
}

export default formatters

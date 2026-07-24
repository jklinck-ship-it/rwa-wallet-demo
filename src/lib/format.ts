export const cadx = (n: number) => '$' + Math.round(n).toLocaleString('en-CA')

export const cadxCompact = (n: number) => {
  if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1) + 'M'
  if (n >= 1_000) return '$' + (n / 1_000).toFixed(0) + 'k'
  return '$' + Math.round(n)
}

export const pct = (n: number) => n.toFixed(1) + '%'

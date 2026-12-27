/* Rolling one-step model selection on local numeric input. No remote model calls. */
export function forecastSales(values, compare = false) {
  const average = (a) => a.reduce((s, v) => s + v, 0) / a.length
  const models = [
    [
      'Linear regression',
      (a) => {
        const m = (a.length - 1) / 2,
          mu = average(a)
        const rate =
          a.reduce((s, v, i) => s + (i - m) * (v - mu), 0) / a.reduce((s, _, i) => s + (i - m) ** 2, 0)
        return Math.max(0, mu + rate * (a.length - m))
      },
    ],
    [
      'Nearest neighbours',
      (a) => {
        // Two-week lag vectors. The closest historical matches vote on the next value.
        const rows = a
          .slice(2)
          .map((v, i) => [Math.hypot(a[i] - a.at(-2), a[i + 1] - a.at(-1)), v])
          .sort((a, b) => a[0] - b[0])
          .slice(0, 3)
        if (rows[0][0] === 0) return average(rows.filter((r) => r[0] === 0).map((r) => r[1]))
        const w = rows.map((r) => 1 / r[0])
        return rows.reduce((s, r, i) => s + w[i] * r[1], 0) / w.reduce((s, v) => s + v, 0)
      },
    ],
  ]
  const test = Math.min(5, Math.floor(values.length / 3))
  const ranked = models
    .map(([name, fn]) => {
      const errors = values
        .slice(-test)
        .map((v, i) => Math.abs(v - fn(values.slice(0, values.length - test + i))))
      return { name, value: fn(values), error: average(errors), test }
    })
    .sort((a, b) => a.error - b.error)
  return compare ? ranked : ranked[0]
}

export function scoreInstruments(score: { instrumento: string; instrumentos?: string[] | null }): string[] {
  return score.instrumentos?.length ? [...new Set(score.instrumentos)] : [score.instrumento];
}

// Vermeulen (1999) calculated free & bioavailable testosterone.
// This is the widely used ISSAM implementation. It is an estimate; equilibrium
// dialysis remains the reference method. Inputs must be in SI-consistent units.

const Kt = 1.0e9 // association constant, testosterone–SHBG (M^-1)
const Ka = 3.6e4 // association constant, testosterone–albumin (M^-1)
const ALB_MW = 69000 // g/mol (approx)
const T_MW = 288.4 // g/mol testosterone
const NGDL_PER_NMOLL = 1 / 0.03467 // ng/dL per nmol/L

export interface BioInput {
  totalTnmolL: number // total testosterone, nmol/L
  shbgNmolL: number // SHBG, nmol/L
  albuminGL: number // albumin, g/L
}

export interface BioResult {
  freeTnmolL: number
  freeTngdl: number
  freeTpct: number
  bioTnmolL: number
  bioTngdl: number
  bioTpct: number
}

export function ngdlToNmol(ngdl: number): number {
  return ngdl * 0.03467
}

export function calcBioavailableT({ totalTnmolL, shbgNmolL, albuminGL }: BioInput): BioResult {
  const Tmol = totalTnmolL * 1e-9
  const SHBGmol = shbgNmolL * 1e-9
  const albMol = albuminGL / ALB_MW // mol/L
  const N = Ka * albMol + 1

  const a = N * Kt
  const b = N + Kt * (SHBGmol - Tmol)
  const c = -Tmol

  const disc = b * b - 4 * a * c
  const FT = (-b + Math.sqrt(Math.max(disc, 0))) / (2 * a) // mol/L free testosterone
  const bioMol = N * FT // mol/L bioavailable (free + albumin-bound)

  const freeTnmolL = FT * 1e9
  const bioTnmolL = bioMol * 1e9

  return {
    freeTnmolL,
    freeTngdl: freeTnmolL * NGDL_PER_NMOLL,
    freeTpct: Tmol > 0 ? (FT / Tmol) * 100 : 0,
    bioTnmolL,
    bioTngdl: bioTnmolL * NGDL_PER_NMOLL,
    bioTpct: Tmol > 0 ? (bioMol / Tmol) * 100 : 0,
  }
}

// Free testosterone in pg/mL from nmol/L (handy display unit).
export function freeTpgml(freeTnmolL: number): number {
  // nmol/L * T_MW (g/mol) = ng/L? nmol/L * 288.4 = ng/L; /1000 = ... use direct:
  // 1 nmol/L testosterone = 288.4 ng/L = 0.2884 ng/mL = 288.4 pg/mL
  return freeTnmolL * T_MW
}

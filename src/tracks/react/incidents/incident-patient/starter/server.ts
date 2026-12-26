export type Doctor = { id: string; name: string }
export type Patient = { name: string; reason: string; room: number }

export const doctors: Doctor[] = [
  { id: 'sen', name: 'Dr. Sen' },
  { id: 'iyer', name: 'Dr. Iyer' },
]

const NEXT: Record<string, Patient> = {
  sen: { name: 'Rohan Kapoor', reason: 'Results of the blood test', room: 4 },
  iyer: { name: 'Lena Fischer', reason: 'Stitches come out', room: 7 },
}

/** How long an answer takes, in milliseconds. Dr. Sen works in the cellar. */
const WAIT: Record<string, number> = { sen: 2500, iyer: 800 }

/** Who comes next for this doctor. */
export async function nextPatient(doctor: string): Promise<Patient> {
  await new Promise((resolve) => setTimeout(resolve, WAIT[doctor]))
  return NEXT[doctor]!
}

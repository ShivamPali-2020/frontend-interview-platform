import type { Doctor } from './server'
import { useNextPatient } from './useNextPatient'

export function NextPatient({ doctor }: { doctor: Doctor }) {
  const patient = useNextPatient(doctor)
  if (!patient) return <p className="text-slate-600">One moment …</p>
  return (
    <section aria-label="Next patient" className="space-y-1 rounded-2xl bg-teal-50 p-4 text-teal-950">
      <h2 className="text-xl font-bold">{patient.name}</h2>
      <p>{patient.reason}</p>
      <p>Room {patient.room}</p>
    </section>
  )
}

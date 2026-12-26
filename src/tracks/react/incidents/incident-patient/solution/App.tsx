import { useState } from 'react'
import { NextPatient } from './NextPatient'
import { doctors, type Doctor } from './server'
import { useNextPatient } from './useNextPatient'

export default function App() {
  const [doctor, setDoctor] = useState<Doctor>()

  return (
    <main className="mx-auto max-w-md space-y-5 p-5 text-slate-900">
      <div role="group" aria-label="Who has the tablet" className="flex flex-wrap gap-2">
        {doctors.map((one) => (
          <button key={one.id} aria-pressed={one === doctor} onClick={() => setDoctor(one)} className="rounded-full border border-slate-400 px-4 py-1.5 font-semibold aria-pressed:border-teal-700 aria-pressed:bg-teal-700 aria-pressed:text-white">
            {one.name}
          </button>
        ))}
        <button aria-pressed={!doctor} onClick={() => setDoctor(undefined)} className="rounded-full border border-slate-400 px-4 py-1.5 font-semibold aria-pressed:bg-slate-900 aria-pressed:text-white">Lock</button>
      </div>
      {doctor ? <Day key={doctor.id} doctor={doctor} /> : <p className="rounded-2xl bg-slate-100 p-8 text-center">This tablet is locked.</p>}
    </main>
  )
}

const TABS = ['Next patient', 'Messages'] as const

/** One turn at the tablet. Everything that belongs to a doctor lives in here, and is gone with the turn. The `key` begins a new one. */
function Day({ doctor }: { doctor: Doctor }) {
  const patient = useNextPatient(doctor)
  const [tab, setTab] = useState<(typeof TABS)[number]>('Next patient')
  return (
    <div className="space-y-4">
      <div role="tablist" className="flex gap-4 border-b border-slate-300">
        {TABS.map((name) => (
          <button key={name} role="tab" aria-selected={name === tab} onClick={() => setTab(name)} className="-mb-px border-b-2 border-transparent py-2 font-semibold aria-selected:border-teal-700">{name}</button>
        ))}
      </div>
      {tab === 'Next patient' ? <NextPatient patient={patient} /> : <p>No new messages for {doctor.name}.</p>}
    </div>
  )
}

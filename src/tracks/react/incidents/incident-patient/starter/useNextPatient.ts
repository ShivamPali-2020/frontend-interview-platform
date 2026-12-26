import { useEffect, useState } from 'react'
import { nextPatient, type Doctor, type Patient } from './server'

const cache = new Map<string, Patient>()

/** Who comes next. After the first time, it is there at once. */
export function useNextPatient(doctor: Doctor) {
  const [patient, setPatient] = useState(cache.get('next-patient'))

  useEffect(() => {
    if (patient) return
    void nextPatient(doctor.id).then((found) => {
      cache.set('next-patient', found)
      setPatient(found)
    })
  }, [doctor, patient])

  return patient
}

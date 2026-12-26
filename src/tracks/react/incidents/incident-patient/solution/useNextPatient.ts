import { useEffect, useState } from 'react'
import { nextPatient, type Doctor, type Patient } from './server'

/** Who comes next. It is known as long as the component lives that uses this. */
export function useNextPatient({ id }: Doctor) {
  const [patient, setPatient] = useState<Patient>()

  useEffect(() => {
    let current = true
    void nextPatient(id).then((found) => {
      if (current) setPatient(found)
    })
    return () => {
      current = false
    }
  }, [id])

  return patient
}

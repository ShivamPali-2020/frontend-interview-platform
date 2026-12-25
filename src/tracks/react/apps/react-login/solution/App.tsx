import { useState } from 'react'
import type { User } from './api'
import { LoginForm } from './LoginForm'

export default function App() {
  const [user, setUser] = useState<User>()
  return (
    <main className="mx-auto max-w-sm p-8">
      {user ? (
        <p className="text-xl">Welcome, {user.name}</p>
      ) : (
        <>
          <h1 className="text-2xl font-semibold">Welcome back</h1>
          <LoginForm onSuccess={setUser} />
        </>
      )}
    </main>
  )
}

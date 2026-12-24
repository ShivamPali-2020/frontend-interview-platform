export type User = { name: string }

/** Every email works with the password "letmein". */
export async function login(email: string, password: string): Promise<User> {
  await new Promise((resolve) => setTimeout(resolve, 900))
  if (password !== 'letmein') throw new Error('Wrong email or password')
  return { name: email.split('@')[0] ?? email }
}

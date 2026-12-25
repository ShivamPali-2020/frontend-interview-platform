import { toast } from './toasts'

export const ORDERS = ['Order 1', 'Order 2', 'Order 3', 'Order 4', 'Order 5']

/** Far away from every component: the server has answered, and people want to know. */
export async function ship(order: string) {
  await new Promise((resolve) => setTimeout(resolve, 20))
  toast(`${order} is on its way`)
}

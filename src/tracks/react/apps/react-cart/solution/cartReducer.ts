type Line = {
  quantity: number // what the person wants to see
  change: number // number of the latest change
  failed: boolean // whether that change was refused
  accepted: { quantity: number; change: number } // the last word of the server
}

export type CartState = { lines: Record<string, Line>; failedId: string | null }

export type CartAction =
  | { type: 'changed'; id: string; quantity: number; change: number }
  | { type: 'accepted'; id: string; quantity: number; change: number }
  | { type: 'refused'; id: string; change: number }

export const emptyCart: CartState = { lines: {}, failedId: null }
const newLine: Line = { quantity: 0, change: 0, failed: false, accepted: { quantity: 0, change: 0 } }

export function cartReducer(state: CartState, action: CartAction): CartState {
  const line = state.lines[action.id] ?? newLine
  const withLine = (next: Line, failedId = state.failedId) => ({ lines: { ...state.lines, [action.id]: next }, failedId })

  switch (action.type) {
    case 'changed':
      return withLine({ ...line, quantity: action.quantity, change: action.change, failed: false }, null)

    case 'accepted': {
      if (action.change < line.accepted.change) return state
      // If the latest change has already failed, this late answer is what we return to.
      return withLine({ ...line, accepted: action, quantity: line.failed ? action.quantity : line.quantity })
    }

    case 'refused':
      if (action.change !== line.change) return state
      return withLine({ ...line, failed: true, quantity: line.accepted.quantity }, action.id)
  }
}

export type Action = { label: string; run: () => void }

/** Shows a message in the corner. Everybody may call it, from everywhere. */
export function toast(text: string, action?: Action) {
  // TODO
}

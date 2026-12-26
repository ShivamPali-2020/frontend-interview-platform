export type Named = { id: number; name: string }

/** What Divya and Arnav have entered so far. */
export const plan: { guests: Named[]; tables: Named[] } = {
  guests: [
    { id: 11, name: 'Asha' },
    { id: 12, name: 'Uncle Vikram' },
    { id: 13, name: '' },
  ],
  tables: [
    { id: 21, name: 'Family' },
    { id: 22, name: 'Friends' },
  ],
}

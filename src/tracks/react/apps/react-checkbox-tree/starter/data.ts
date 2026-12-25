/** A group has `children`, a door has none. */
export type Place = { id: string; name: string; children?: Place[]; fixed?: boolean }

export const hospital: Place[] = [
  {
    id: 'main', name: 'Main building', children: [
      {
        id: 'first', name: 'First floor', children: [
          { id: 'reception', name: 'Reception' },
          { id: 'xray', name: 'X-ray' },
          { id: 'canteen', name: 'Canteen' },
        ],
      },
      {
        id: 'second', name: 'Second floor', children: [
          { id: 'or1', name: 'Operating room 1' },
          { id: 'or2', name: 'Operating room 2' },
          { id: 'pharmacy', name: 'Pharmacy', fixed: true },
          { id: 'nurses', name: 'Nurses' },
        ],
      },
      { id: 'third', name: 'Third floor (being built)', children: [] },
    ],
  },
  {
    id: 'children', name: 'Children’s clinic', children: [
      { id: 'play', name: 'Playroom' },
      { id: 'ward', name: 'Ward', children: [{ id: 'ward1', name: 'Room 1' }, { id: 'ward2', name: 'Room 2' }] },
    ],
  },
  { id: 'garage', name: 'Garage' },
]

/** The doors that this card opens today. */
export const opened = ['reception', 'canteen', 'garage']

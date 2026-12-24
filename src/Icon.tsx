const paths = {
  thought: 'M8 18H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-5l-5 4zM7 8h10M7 12h6',
  person: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-1a8 6 0 0 1 16 0v1',
  history: 'M3 4v5h5M3 9a9 9 0 1 1 1 9M12 7v5l4 2',
  run: 'M17 4a1.6 1.6 0 1 1-3.2 0A1.6 1.6 0 1 1 17 4M5 10l3-4 5 1 3 5h5M13 7l-4 7 6 2 1 6M9 14l-3 5H2',
  book: 'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
  archive: 'M2 4h20v5H2zM4 9v12h16V9M9 13h6',
  shuffle: 'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4m4-5q2-3 4-3h3m-3-3 3 3-3 3',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
}

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

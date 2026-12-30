// Centralized configuration for The Subhajit Museum (Grand World Collection Edition).
// Edit titles, dedication wording, or outfit presets here.
export const MUSEUM_CONFIG = {
  title: 'The Subhajit Museum',
  subtitle: 'Dedicated to Subhajit — Friendship, Memories & World Treasures',
  honoreeName: 'Subhajit',
  dedication: {
    kicker: 'Founder Dedication Plaque',
    title: 'For Subhajit',
    body: [
      'This grand gallery is dedicated to Subhajit and to the unforgettable friendships captured across these walls—school days, open bridges, river trips, festive celebrations, quiet mornings, and late-night lights from 2020 to 2022.',
      'Between the friendship halls sits the World Treasures Hall, pairing iconic global heritage with personal memories. Every visitor who steps inside becomes the main character—switch between first-person and third-person view, stroll beside fellow visitors, and watch the entire museum live from the Security Control Room.'
    ].join('\n\n'),
    foot: 'Dedicated to Subhajit · Permanent Collection'
  },
  visitorColors: [
    { name: 'Midnight Navy', hex: '#263e5c' },
    { name: 'Gallery Burgundy', hex: '#7a3134' },
    { name: 'Forest Sage', hex: '#355748' },
    { name: 'Warm Camel', hex: '#b08448' },
    { name: 'Slate Charcoal', hex: '#34383f' },
    { name: 'Oxford Blue', hex: '#496b8c' }
  ],
  outfitStyles: [
    { id: 'blazer', label: 'Blazer' },
    { id: 'coat', label: 'Trench' },
    { id: 'casual', label: 'Casual' }
  ]
};

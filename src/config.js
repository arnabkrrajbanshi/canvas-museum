// Edit this file to customize the museum title, dedication message, or visitor colors.
export const MUSEUM_CONFIG = {
  title: 'The Subhajit Museum',
  subtitle: 'Dedicated to Subhajit — Friendship & Memories',
  honoreeName: 'Subhajit',
  dedication: {
    kicker: 'Dedication Plaque',
    title: 'For Subhajit',
    body: [
      'This gallery is dedicated to Subhajit and to the shared moments captured across these walls—school days, open bridges, festive gatherings, quiet mornings, and late-night lights from 2020 to 2022.',
      'Every visitor who steps inside becomes part of the story. Walk at your own pace, switch between first-person and third-person view, explore both gallery wings, and visit the Security Control Room to watch the entire museum live.'
    ].join('\n\n'),
    foot: 'Dedicated to Subhajit · Friendship & Memories'
  },
  // Palette of tasteful museum visitor jacket colors selectable at entry
  visitorColors: [
    { name: 'Slate Navy', hex: '#2f4b6e' },
    { name: 'Terracotta', hex: '#a84d3b' },
    { name: 'Forest Sage', hex: '#3d6352' },
    { name: 'Ochre Gold', hex: '#b38333' },
    { name: 'Charcoal', hex: '#383b40' },
    { name: 'Dusty Blue', hex: '#587899' }
  ]
};

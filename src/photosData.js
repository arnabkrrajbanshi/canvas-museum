// All 15 provided friendship photographs + 4 world-famous masterpiece tribute canvases
// hung in aspect-accurate museum frames across Main Hall, World Treasures Hall, and Memory Wing.

export const PHOTOS = [
  // ======================== MAIN HALL — SUBHAJIT HALL (8 personal photos) ========================
  {
    id: 'photo-01',
    file: './photos/01_school_days.jpg',
    width: 720, height: 521,
    title: 'School Days Crew',
    date: 'Early Days',
    room: 'main',
    roomLabel: 'Main Hall · Friendship & Early Days',
    description: 'Five friends in school uniforms leaning in beside their bicycles after class.',
    wall: { x: -9.86, y: 2.1, z: -4.2, rotY: Math.PI / 2, maxH: 1.55, maxW: 2.35 },
    frameStyle: 'walnut'
  },
  {
    id: 'photo-02',
    file: './photos/02_green_lights.jpg',
    width: 712, height: 534,
    title: 'Green Lights',
    date: 'July 2020',
    room: 'main',
    roomLabel: 'Main Hall · Friendship & Early Days',
    description: 'A glowing green evening hangout captured on camera with the trio.',
    wall: { x: -9.86, y: 2.1, z: 0.0, rotY: Math.PI / 2, maxH: 1.55, maxW: 2.35 },
    frameStyle: 'walnut'
  },
  {
    id: 'photo-03',
    file: './photos/03_bridge_outing.jpg',
    width: 1280, height: 960,
    title: 'Bridge Outing',
    date: 'August 15, 2020',
    room: 'main',
    roomLabel: 'Main Hall · Friendship & Early Days',
    description: 'Stopping along the open bridge with bicycles and friends under wide August skies.',
    wall: { x: -9.86, y: 2.1, z: 4.1, rotY: Math.PI / 2, maxH: 1.65, maxW: 2.4 },
    frameStyle: 'brass'
  },
  {
    id: 'photo-04',
    file: './photos/04_riverfront_trio.jpg',
    width: 960, height: 1280,
    title: 'Riverfront Trio',
    date: 'August 15, 2020',
    room: 'main',
    roomLabel: 'Main Hall · Friendship & Early Days',
    description: 'Three friends smiling by the water railing during the August 2020 river trip.',
    wall: { x: -6.2, y: 2.15, z: -7.86, rotY: 0, maxH: 2.0, maxW: 1.6 },
    frameStyle: 'brass'
  },
  {
    id: 'photo-05',
    file: './photos/05_horizon_gaze.jpg',
    width: 960, height: 1280,
    title: 'Horizon Gaze',
    date: 'August 15, 2020',
    room: 'main',
    roomLabel: 'Main Hall · Friendship & Early Days',
    description: 'A quiet profile overlooking the broad river and drifting afternoon clouds.',
    wall: { x: 6.2, y: 2.15, z: -7.86, rotY: 0, maxH: 2.0, maxW: 1.6 },
    frameStyle: 'walnut'
  },
  {
    id: 'photo-06',
    file: './photos/06_festive_gathering.jpg',
    width: 1280, height: 960,
    title: 'Festive Gathering',
    date: 'October 23, 2020',
    room: 'main',
    roomLabel: 'Main Hall · Friendship & Early Days',
    description: 'Five friends together before the bright festive backdrop during the autumn celebration.',
    wall: { x: 9.86, y: 2.1, z: -5.2, rotY: -Math.PI / 2, maxH: 1.75, maxW: 2.45 },
    frameStyle: 'brass'
  },
  {
    id: 'photo-07',
    file: './photos/07_morning_bench.jpg',
    width: 1280, height: 960,
    title: 'Morning Bench',
    date: 'November 9, 2020',
    room: 'main',
    roomLabel: 'Main Hall · Friendship & Early Days',
    description: 'Three friends catching up side by side against the green wall.',
    wall: { x: 9.86, y: 2.1, z: 5.2, rotY: -Math.PI / 2, maxH: 1.65, maxW: 2.35 },
    frameStyle: 'walnut'
  },
  {
    id: 'photo-08',
    file: './photos/08_checking_the_shot.jpg',
    width: 960, height: 1280,
    title: 'Checking the Shot',
    date: 'November 14, 2020',
    room: 'main',
    roomLabel: 'Main Hall · Friendship & Early Days',
    description: 'A candid morning moment reviewing photos together outdoors.',
    wall: { x: -3.6, y: 2.15, z: 7.86, rotY: Math.PI, maxH: 1.95, maxW: 1.55 },
    frameStyle: 'walnut'
  },

  // ======================== WORLD TREASURES HALL — MASTERPIECE STUDIES (4 canvases) ========================
  {
    id: 'master-01',
    file: './masterpieces/renaissance_portrait.jpg',
    width: 768, height: 1024,
    title: 'La Gioconda Study',
    date: 'Tribute after Leonardo da Vinci · c. 1503',
    room: 'treasures',
    roomLabel: 'World Treasures Hall · Italian Renaissance',
    description: 'Sfumato half-length oil portrait study honoring one of the most recognized paintings in human history (Louvre, Paris).',
    wall: { x: 14.8, y: 2.25, z: -7.86, rotY: 0, maxH: 2.25, maxW: 1.75 },
    frameStyle: 'ornate'
  },
  {
    id: 'master-02',
    file: './masterpieces/starry_sky.jpg',
    width: 1024, height: 768,
    title: 'Nocturnal Sky Study',
    date: 'Tribute after Vincent van Gogh · 1889',
    room: 'treasures',
    roomLabel: 'World Treasures Hall · Post-Impressionism',
    description: 'Swirling cobalt and golden impasto night sky above cypress trees and a quiet hillside steeple (inspired by MoMA, New York).',
    wall: { x: 26.6, y: 2.25, z: -7.86, rotY: 0, maxH: 2.0, maxW: 2.75 },
    frameStyle: 'ornate'
  },
  {
    id: 'master-03',
    file: './masterpieces/great_wave.jpg',
    width: 1024, height: 768,
    title: 'The Great Wave Study',
    date: 'Tribute after Katsushika Hokusai · c. 1831',
    room: 'treasures',
    roomLabel: 'World Treasures Hall · Ukiyo-e Woodblock',
    description: 'Prussian-blue cresting wave framing distant Mount Fuji in the spirit of Japan’s celebrated Thirty-six Views series.',
    wall: { x: 25.8, y: 2.2, z: 7.86, rotY: Math.PI, maxH: 1.95, maxW: 2.65 },
    frameStyle: 'walnut'
  },
  {
    id: 'master-04',
    file: './masterpieces/pearl_portrait.jpg',
    width: 768, height: 1024,
    title: 'Pearl Earring Study',
    date: 'Tribute after Johannes Vermeer · c. 1665',
    room: 'treasures',
    roomLabel: 'World Treasures Hall · Dutch Golden Age',
    description: 'Chiaroscuro tronie portrait catching soft side window light on ultramarine fabric and a single luminous pearl (Mauritshuis, The Hague).',
    wall: { x: 10.94, y: 2.25, z: -5.2, rotY: Math.PI / 2, maxH: 2.15, maxW: 1.65 },
    frameStyle: 'ornate'
  },

  // ======================== MEMORY WING — 2021–2022 (7 personal photos) ========================
  {
    id: 'photo-09',
    file: './photos/09_new_year_bridge.jpg',
    width: 1280, height: 960,
    title: 'New Year Under the Bridge',
    date: 'January 1, 2021',
    room: 'wing',
    roomLabel: 'Memory Wing · 2021–2022',
    description: 'Kicking off 2021 together beneath the flyover in cool winter air.',
    wall: { x: 35.8, y: 2.1, z: -7.86, rotY: 0, maxH: 1.75, maxW: 2.45 },
    frameStyle: 'brass'
  },
  {
    id: 'photo-10',
    file: './photos/10_corridor_frame.jpg',
    width: 960, height: 1280,
    title: 'Framed in the Corridor',
    date: 'November 5, 2021',
    room: 'wing',
    roomLabel: 'Memory Wing · 2021–2022',
    description: 'Full-length portrait framed by warm lit panels and doorway reflections.',
    wall: { x: 40.8, y: 2.15, z: -7.86, rotY: 0, maxH: 2.0, maxW: 1.6 },
    frameStyle: 'walnut'
  },
  {
    id: 'photo-11',
    file: './photos/11_winter_evening.jpg',
    width: 1280, height: 720,
    title: 'Winter Evening Squad',
    date: 'December 13, 2021',
    room: 'wing',
    roomLabel: 'Memory Wing · 2021–2022',
    description: 'Wide-frame December gathering with all five friends in jackets.',
    wall: { x: 45.6, y: 2.1, z: -7.86, rotY: 0, maxH: 1.65, maxW: 2.85 },
    frameStyle: 'brass'
  },
  {
    id: 'photo-12',
    file: './photos/12_savin_kingdom.jpg',
    width: 1280, height: 960,
    title: 'Savin Kingdom Gate',
    date: 'April 15, 2022',
    room: 'wing',
    roomLabel: 'Memory Wing · 2021–2022',
    description: 'A sunny afternoon outing right in front of the Savin Kingdom archway.',
    wall: { x: 49.46, y: 2.1, z: -2.8, rotY: -Math.PI / 2, maxH: 1.75, maxW: 2.45 },
    frameStyle: 'brass'
  },
  {
    id: 'photo-13',
    file: './photos/13_viewfinder.jpg',
    width: 960, height: 1280,
    title: 'Through the Viewfinder',
    date: 'June 2, 2022',
    room: 'wing',
    roomLabel: 'Memory Wing · 2021–2022',
    description: 'A portrait captured inside the glowing screen of a DSLR camera.',
    wall: { x: 31.74, y: 2.15, z: -5.2, rotY: Math.PI / 2, maxH: 1.95, maxW: 1.6 },
    frameStyle: 'brass'
  },
  {
    id: 'photo-14',
    file: './photos/14_floodlights_night.jpg',
    width: 1280, height: 960,
    title: 'Under the Floodlights',
    date: 'June 4, 2022',
    room: 'wing',
    roomLabel: 'Memory Wing · 2021–2022',
    description: 'Standing out on the field at night with warm stadium lights glowing behind.',
    wall: { x: 49.46, y: 2.1, z: 2.8, rotY: -Math.PI / 2, maxH: 1.75, maxW: 2.45 },
    frameStyle: 'walnut'
  },
  {
    id: 'photo-15',
    file: './photos/15_indoors_snapshot.jpg',
    width: 621, height: 1280,
    title: 'Indoors Snapshot',
    date: 'Friendship Archive',
    room: 'wing',
    roomLabel: 'Memory Wing · 2021–2022',
    description: 'Tall candid snapshot catching all three friends indoors.',
    wall: { x: 43.2, y: 2.2, z: 7.86, rotY: Math.PI, maxH: 2.2, maxW: 1.2 },
    frameStyle: 'walnut'
  }
];

export function getCanvasDimensions(photo) {
  const aspect = photo.width / photo.height;
  let w = photo.wall.maxW;
  let h = w / aspect;
  if (h > photo.wall.maxH) {
    h = photo.wall.maxH;
    w = h * aspect;
  }
  return { w, h };
}

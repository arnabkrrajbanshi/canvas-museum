// All 15 provided photographs mapped to gallery wall canvases with exact aspect ratios.
// Frame dimensions are computed directly from width/height so zero cropping or stretching occurs.

export const PHOTOS = [
  // ======================== MAIN HALL (8 canvases) ========================
  {
    id: 'photo-01',
    file: './photos/01_school_days.jpg',
    width: 720, height: 521,
    title: 'School Days Crew',
    date: 'Early Days',
    room: 'main',
    roomLabel: 'Main Hall · Friendship & Early Days',
    description: 'Five friends in school uniforms leaning in beside their bicycles after class.',
    wall: { x: -9.88, y: 2.05, z: -4.2, rotY: Math.PI / 2, maxH: 1.55, maxW: 2.35 },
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
    wall: { x: -9.88, y: 2.05, z: 0.0, rotY: Math.PI / 2, maxH: 1.55, maxW: 2.35 },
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
    wall: { x: -9.88, y: 2.05, z: 4.1, rotY: Math.PI / 2, maxH: 1.65, maxW: 2.4 },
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
    wall: { x: -6.2, y: 2.1, z: -7.88, rotY: 0, maxH: 1.95, maxW: 1.6 },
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
    wall: { x: 6.2, y: 2.1, z: -7.88, rotY: 0, maxH: 1.95, maxW: 1.6 },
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
    wall: { x: 9.88, y: 2.05, z: -5.2, rotY: -Math.PI / 2, maxH: 1.75, maxW: 2.45 },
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
    wall: { x: 9.88, y: 2.05, z: 5.2, rotY: -Math.PI / 2, maxH: 1.65, maxW: 2.35 },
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
    wall: { x: -3.6, y: 2.1, z: 7.88, rotY: Math.PI, maxH: 1.9, maxW: 1.55 },
    frameStyle: 'walnut'
  },

  // ======================== MEMORY WING (7 canvases) ========================
  {
    id: 'photo-09',
    file: './photos/09_new_year_bridge.jpg',
    width: 1280, height: 960,
    title: 'New Year Under the Bridge',
    date: 'January 1, 2021',
    room: 'wing',
    roomLabel: 'Memory Wing · 2021–2022',
    description: 'Kicking off 2021 together beneath the flyover in cool winter air.',
    wall: { x: 15.0, y: 2.05, z: -7.88, rotY: 0, maxH: 1.75, maxW: 2.45 },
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
    wall: { x: 20.0, y: 2.1, z: -7.88, rotY: 0, maxH: 2.0, maxW: 1.6 },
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
    wall: { x: 24.8, y: 2.05, z: -7.88, rotY: 0, maxH: 1.65, maxW: 2.85 },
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
    wall: { x: 28.68, y: 2.05, z: -2.8, rotY: -Math.PI / 2, maxH: 1.75, maxW: 2.45 },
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
    wall: { x: 10.92, y: 2.1, z: -5.2, rotY: Math.PI / 2, maxH: 1.95, maxW: 1.6 },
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
    wall: { x: 28.68, y: 2.05, z: 2.8, rotY: -Math.PI / 2, maxH: 1.75, maxW: 2.45 },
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
    wall: { x: 22.4, y: 2.15, z: 7.88, rotY: Math.PI, maxH: 2.2, maxW: 1.2 },
    frameStyle: 'walnut'
  }
];

// Compute exact canvas geometry dimensions matching image aspect ratio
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

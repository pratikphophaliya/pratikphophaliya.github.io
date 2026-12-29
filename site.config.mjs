// Everything about you that isn't a blog post. The intro text is in home.md.
export const site = {
  url: 'https://pratikphophaliya.github.io',
  name: 'Pratik Phophaliya',
  description: 'B.Tech IT student at IIIT Allahabad. I like building things from scratch.',
  email: 'pratikphophaliya@gmail.com',
  location: 'Pune, Maharashtra',
  links: [
    { icon: 'github', label: 'GitHub', url: 'https://github.com/pratikphophaliya' },
    { icon: 'codeforces', label: 'Codeforces', url: 'https://codeforces.com/profile/binanamakkaaalu' },
    { icon: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/pratik-phophaliya/' },
  ],
};

// image: a file in static/images (4:3 looks best). Leave it out to show the name on a plain tile.
export const projects = [
  {
    title: 'NoteForces',
    url: 'https://github.com/pratikphophaliya/NoteForces',
    image: 'noteforces.png',
    fit: 'contain',
    text: 'A browser extension for annotating Codeforces problems while you solve them. Highlight the statement, draw on it and keep notes, all saved offline.',
    tech: 'JavaScript',
  },
  {
    title: 'ASCII Animals Screensaver',
    url: 'https://github.com/pratikphophaliya/ascii-animals-screensaver',
    image: 'screensaver.jpg',
    text: 'Pixel koi, crabs, butterflies and friends wander across your Windows desktop when you step away.',
    tech: 'JavaScript, Electron',
    links: [{ label: 'download', url: 'https://github.com/pratikphophaliya/ascii-animals-screensaver/releases/latest' }],
  },
  {
    title: 'Krude',
    url: 'https://github.com/pratikphophaliya/Krude',
    text: "Turns live news into disruption risk for the sea routes India's crude oil depends on, then simulates a disruption and suggests which suppliers to switch to.",
    tech: 'Python, FastAPI, DuckDB',
  },
  {
    title: 'Ray Tracer',
    url: 'https://github.com/pratikphophaliya/ray-tracer-cpp',
    image: 'ray-tracer.jpg',
    text: 'A CPU ray tracer built from scratch, with diffuse, metal and glass materials and depth of field.',
    tech: 'C++',
  },
  {
    title: 'OOPs Chess',
    url: 'https://github.com/pratikphophaliya/oops-chess',
    image: 'chess.jpg',
    text: 'A two-player chess game made for my object-oriented programming course. The rules, move generation and check detection are all written by hand.',
    tech: 'Java, Swing',
  },
];

export const moreProjects = [
  { title: 'Chitthi', url: 'https://github.com/pratikphophaliya/Chitthi' },
  { title: 'rotating-donut', url: 'https://github.com/pratikphophaliya/rotating-donut' },
  { title: 'pong-game', url: 'https://github.com/pratikphophaliya/pong-game' },
];

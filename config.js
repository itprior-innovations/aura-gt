// NOCTIS - tunable site configuration
const CONFIG = {
  frames: {
    hero: { count: 430, path: 'assets/frames/hero/frame_%04d.webp', mobilePath: 'assets/frames/hero-mobile/frame_%04d.webp' },
    dismantle: { count: 144, path: 'assets/frames/dismantle/frame_%04d.webp', mobilePath: 'assets/frames/dismantle-mobile/frame_%04d.webp' }
  },
  sections: {
    hero: { height: '600vh' },
    dismantle: { height: '350vh' }
  },
  heroChapters: [
    { from: 0.00, to: 0.12 },
    { from: 0.22, to: 0.40 },
    { from: 0.50, to: 0.68 },
    { from: 0.80, to: 1.00 }
  ],
  hud: { speedMax: 118, distMax: 4.2 },
  // callout positions as % of stage (x, y), fade-in start (progress)
  callouts: [
    { key: 'BODY', text: 'Carbon composite monocoque', x: 30, y: 26, at: 0.70 },
    { key: 'BATTERY', text: '110 kWh structural pack', x: 62, y: 68, at: 0.78 },
    { key: 'DRIVE', text: 'Dual axial-flux motors, 680 kW', x: 24, y: 60, at: 0.86 },
    { key: 'LIGHT', text: 'Single-line LED signature', x: 70, y: 34, at: 0.94 }
  ]
};

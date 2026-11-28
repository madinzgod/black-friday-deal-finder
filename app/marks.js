// DealHunt's product marks: small original line-art silhouettes, one per product
// type, drawn as inline SVG so the board shows what each deal is without a
// photo (retailer photos would hotlink and break the no-network gate). Each
// mark is a few strokes on a 64x64 grid in the card's amber; `mark(deal)`
// picks by deal id, falling back to the deal's category.

const open =
  '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" ' +
  'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const close = '</svg>';

const shapes = {
  // Two earbuds over their charging case.
  earbuds:
    '<circle cx="22" cy="20" r="8"/><path d="M22 28v10"/>' +
    '<circle cx="42" cy="20" r="8"/><path d="M42 28v10"/>' +
    '<rect x="14" y="40" width="36" height="12" rx="6"/>',
  // A flat screen on a stand.
  tv:
    '<rect x="8" y="12" width="48" height="32" rx="3"/>' +
    '<path d="M26 44v6M38 44v6M18 50h28"/><circle cx="32" cy="28" r="2" fill="currentColor" stroke="none"/>',
  // Headband with two earcups.
  headphones:
    '<path d="M14 40v-6a18 18 0 0 1 36 0v6"/>' +
    '<rect x="10" y="38" width="10" height="16" rx="4"/>' +
    '<rect x="44" y="38" width="10" height="16" rx="4"/>',
  // A laptop, screen open over its base.
  laptop:
    '<rect x="14" y="12" width="36" height="26" rx="2"/>' +
    '<path d="M6 44h52l-5 8H11l-5-8z"/>',
  // A solid-state drive with its connector edge.
  ssd:
    '<rect x="12" y="20" width="42" height="26" rx="3"/>' +
    '<path d="M20 28h12M20 36h20"/><path d="M12 27H7M12 33H7M12 39H7"/>',
  // A handheld console: screen with a controller half each side.
  console:
    '<rect x="8" y="18" width="48" height="28" rx="5"/>' +
    '<path d="M18 18v28M46 18v28"/>' +
    '<circle cx="13" cy="28" r="2" fill="currentColor" stroke="none"/>' +
    '<circle cx="51" cy="28" r="2" fill="currentColor" stroke="none"/>',
  // A VR headset: goggles with two lenses.
  vr:
    '<path d="M10 22h44v14a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10z"/>' +
    '<path d="M10 28h44"/>' +
    '<circle cx="24" cy="38" r="4"/><circle cx="40" cy="38" r="4"/>',
  // A game controller.
  controller:
    '<path d="M18 22h28a10 10 0 0 1 10 10v8a8 8 0 0 1-14 5l-4-4H26l-4 4a8 8 0 0 1-14-5v-8a10 10 0 0 1 10-10z"/>' +
    '<path d="M23 30h8M27 26v8"/>' +
    '<circle cx="40" cy="29" r="1.8" fill="currentColor" stroke="none"/>' +
    '<circle cx="45" cy="34" r="1.8" fill="currentColor" stroke="none"/>',
  // A streaming stick beside its remote.
  stick:
    '<rect x="12" y="14" width="12" height="30" rx="3"/><path d="M18 44v6"/>' +
    '<rect x="38" y="10" width="14" height="40" rx="4"/>' +
    '<circle cx="45" cy="20" r="3"/><path d="M42 30h6"/>',
  // A video doorbell: camera lens over its button.
  doorbell:
    '<rect x="20" y="10" width="24" height="44" rx="8"/>' +
    '<circle cx="32" cy="26" r="6"/><circle cx="32" cy="44" r="3"/>',
  // A smart speaker: a cylinder with its light ring.
  speaker:
    '<ellipse cx="32" cy="16" rx="14" ry="5"/>' +
    '<path d="M18 16v28a14 5 0 0 0 28 0V16"/>' +
    '<ellipse cx="32" cy="32" rx="8" ry="3"/>',
  // An e-reader: a slab with lines of text.
  ereader:
    '<rect x="14" y="10" width="36" height="44" rx="3"/>' +
    '<path d="M20 20h24M20 27h24M20 34h16"/>',
  // A phone with its camera dot.
  phone:
    '<rect x="20" y="8" width="24" height="48" rx="4"/>' +
    '<circle cx="32" cy="16" r="2.5" fill="currentColor" stroke="none"/>' +
    '<path d="M26 48h12"/>',
  // A watch: round face, straps, hands at ten past ten.
  watch:
    '<circle cx="32" cy="32" r="13"/>' +
    '<path d="M26 21l-3-11h18l-3 11M26 43l-3 11h18l-3-11"/>' +
    '<path d="M32 27v5l4 3"/>',
  // A pressure cooker: lidded pot with handles.
  cooker:
    '<path d="M14 22h36v10a18 14 0 0 1-36 0z"/>' +
    '<path d="M24 22v-4h16v4"/><path d="M14 28h36"/>',
  // An air fryer oven: a box with a basket drawer and a dial.
  airfryer:
    '<rect x="16" y="12" width="32" height="40" rx="4"/>' +
    '<rect x="22" y="30" width="20" height="12" rx="2"/><path d="M24 36h8"/>' +
    '<circle cx="32" cy="21" r="3"/>',
  // A coffee maker: brew box over a carafe with a handle.
  coffee:
    '<rect x="18" y="10" width="28" height="12" rx="2"/>' +
    '<path d="M24 26h16l-2 14a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3z"/>' +
    '<path d="M40 30h4a3 3 0 0 1 0 8h-5"/>',
  // A stick vacuum: long tube, motor head, floor head.
  vacuumStick:
    '<path d="M40 10L26 44"/><circle cx="42" cy="14" r="5"/>' +
    '<path d="M22 44h20l3 6H19l-3-6z"/>',
  // An upright vacuum: handle, body, floor head.
  vacuumUpright:
    '<path d="M32 8v28"/><path d="M24 12h16"/>' +
    '<path d="M26 36h12l3 12H23l3-12z"/><path d="M18 52h28"/>',
  // A slow cooker: pot with a glass lid and knob.
  slowcooker:
    '<path d="M14 26h36v6a16 12 0 0 1-32 0z"/>' +
    '<path d="M22 26a10 6 0 0 1 20 0"/><path d="M32 20v-4"/><path d="M14 32h36"/>',
  // A building brick with three studs.
  lego:
    '<rect x="12" y="24" width="40" height="22" rx="2"/>' +
    '<rect x="18" y="16" width="8" height="8" rx="1"/>' +
    '<rect x="28" y="16" width="8" height="8" rx="1"/>' +
    '<rect x="38" y="16" width="8" height="8" rx="1"/>',
};

const byId = {
  'airpods-pro-3': 'earbuds',
  'hisense-65-h5r1': 'tv',
  'tcl-65-s4cf': 'tv',
  'lg-65-c6-oled': 'tv',
  'sony-wh1000xm5': 'headphones',
  'beats-studio-pro': 'headphones',
  'beats-solo-4': 'headphones',
  'bose-qc-2nd-gen': 'headphones',
  'macbook-air-m5': 'laptop',
  'hp-omnibook-5': 'laptop',
  'samsung-9100-pro-2tb': 'ssd',
  'switch-2-mario-kart': 'console',
  'meta-quest-3s': 'vr',
  'dualsense-controller': 'controller',
  'fire-tv-stick-4k': 'stick',
  'ring-battery-doorbell-2k': 'doorbell',
  'echo-studio': 'speaker',
  'kindle-paperwhite': 'ereader',
  'galaxy-s26-ultra': 'phone',
  'apple-watch-se-3': 'watch',
  'apple-watch-series-12': 'watch',
  'instant-pot-6qt-bundle': 'cooker',
  'cuisinart-air-fryer-oven': 'airfryer',
  'keurig-k-express': 'coffee',
  'dyson-v9-motorbar': 'vacuumStick',
  'shark-detect-lift-away': 'vacuumUpright',
  'crock-pot-7qt': 'slowcooker',
  'lego-koenigsegg': 'lego',
  'lego-majestic-rhino': 'lego',
};

const byCategory = {
  Audio: 'headphones',
  TVs: 'tv',
  Computing: 'laptop',
  Gaming: 'controller',
  'Smart home': 'speaker',
  'Phones & wearables': 'phone',
  Kitchen: 'cooker',
  Home: 'vacuumUpright',
  Toys: 'lego',
};

export function mark(deal) {
  const key = byId[deal.id] ?? byCategory[deal.category] ?? 'tv';
  return open + shapes[key] + close;
}

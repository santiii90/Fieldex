// Extra field-guide helpers: family blurbs, lookalike pairs, and which months a bird is around.
// All text here is written for Fieldex in plain words; nothing is copied from a guide book.

// One short line per family, shown in the family browse view.
export const FAMILY_BLURB = {
  'Ducks and geese': 'Dabblers, divers and whistlers. Most arrive for winter.',
  'Turkey and quail': 'Ground birds of open woods and fields.',
  'Grebes': 'Small diving birds that sink out of sight.',
  'Pigeons and doves': 'Soft coos on wires, lawns and sandy trails.',
  'Cuckoos': 'Slim, secretive birds of thickets and mangroves.',
  'Nightjars, swifts and hummingbirds': 'Night callers, sky racers and tiny hoverers.',
  'Rails, cranes and Limpkin': 'Marsh walkers, from hidden rails to tall cranes.',
  'Shorebirds': 'Plovers and sandpipers running the tide line.',
  'Gulls, terns and skimmers': 'Beach and harbor birds, diving and calling.',
  'Loons, seabirds and pelicans': 'Big swimmers and divers of coast and open sea.',
  'Herons and egrets': 'Patient waders that stalk fish in the shallows.',
  'Ibises, storks and flamingos': 'Long-legged waders with special bills.',
  'Vultures, hawks and eagles': 'Soaring hunters and scavengers.',
  'Owls': 'Night hunters. Listen at dusk.',
  'Kingfishers': 'Rattling fishers that dive from a perch.',
  'Woodpeckers': 'Drummers and tree climbers.',
  'Falcons and caracaras': 'Fast, sharp-winged hunters, and one odd cousin.',
  'Parakeets': 'Noisy flocks of introduced parrots.',
  'Flycatchers': 'Sit, sally out, snap up an insect, return.',
  'Vireos and shrikes': 'Persistent singers and a small "butcher bird".',
  'Crows and jays': 'Clever, loud and social.',
  'Chickadees and titmice': 'Busy little birds of oak woods and feeders.',
  'Swallows': 'Graceful fliers catching insects on the wing.',
  'Kinglets, wrens and other small songbirds': 'Tiny, quick and often heard first.',
  'Mockingbirds and thrashers': 'Mimics and loud songsters.',
  'Starlings and mynas': 'Introduced city birds, bold and chatty.',
  'Bluebirds and thrushes': 'Sweet singers of woods and open fields.',
  'Waxwings': 'Sleek winter flocks that feast on berries.',
  'Finches and House Sparrow': 'Seed eaters of yards and towns.',
  'Sparrows and towhees': 'Little brown birds worth a closer look.',
  'Blackbirds and orioles': 'Marsh chorus singers and bright orioles.',
  'Warblers': 'Small, colorful and always moving. Best in migration.',
  'Tanagers, cardinals and buntings': 'The brightest colors in the woods.'
};

// Birds people often mix up, with one plain tip on telling them apart.
const PAIRS = [
  ['grbher', 'greegr', 'Great Egret is all white with black legs. Great Blue Heron is gray-blue (the rare white form in the Keys has pale legs).'],
  ['greegr', 'snoegr', 'Snowy Egret is smaller, with a black bill and yellow "slippers". Great Egret has a yellow bill and black feet.'],
  ['snoegr', 'categr', 'Cattle Egret is stocky with a short yellow bill and often stands in fields, not water.'],
  ['libher', 'triher', 'Tricolored Heron has a clean white belly. Little Blue Heron is dark all over.'],
  ['libher', 'snoegr', 'Young Little Blue Herons are white, but have a two-tone gray bill and greenish legs.'],
  ['bcnher', 'ycnher', 'Yellow-crowned has a striped black-and-white face and a thicker bill. Black-crowned has a black cap and back.'],
  ['whiibi', 'gloibi', 'White Ibis is white with a red bill. Glossy Ibis is dark with a shiny green-bronze sheen.'],
  ['woosto', 'whiibi', 'Wood Stork is much bigger, with a bare gray head and a thick bill.'],
  ['rosspo', 'amefla', 'Spoonbill has a flat spoon bill and shorter legs. Flamingo has a bent bill and very long legs.'],
  ['anhing', 'doccor', 'Anhinga has a thin pointed bill and a long fan tail. Cormorant has a hooked bill and orange face skin.'],
  ['blkvul', 'turvul', 'Turkey Vulture has a red head and rocks in flight. Black Vulture has a gray head and white wingtips.'],
  ['osprey', 'baleag', 'Osprey is white below with a dark eye stripe. Adult Bald Eagle has a white head and tail and dark body.'],
  ['reshaw', 'rethaw', 'Red-shouldered has a barred orange chest and a banded tail. Red-tailed has a pale chest and a plain rusty tail.'],
  ['coohaw', 'shshaw', 'Very hard. Cooper\'s is bigger with a rounded tail; Sharp-shinned is smaller with a square tail.'],
  ['amekes', 'merlin', 'Kestrel is small and colorful with two face stripes. Merlin is darker and stockier with one faint stripe.'],
  ['fiscro', 'amecro', 'Best told by voice: Fish Crow says a nasal "uh-uh". American Crow says "caw".'],
  ['comgra', 'botgra', 'Boat-tailed is bigger with a long keel-shaped tail and sticks near water. Common Grackle is smaller with a shorter tail.'],
  ['rewbla', 'bnhcow', 'Male Red-winged Blackbird has red shoulder patches. Male cowbird has a brown head.'],
  ['moudov', 'eucdov', 'Collared-Dove is bigger and paler with a black collar. Mourning Dove has a long pointed tail.'],
  ['moudov', 'whwdov', 'White-winged Dove shows a white wing stripe and a square tail.'],
  ['cogdov', 'moudov', 'Ground Dove is sparrow-sized and flashes rusty wings when it flies.'],
  ['blkski', 'royter', 'Skimmer has a red-and-black bill with a longer lower half. Royal Tern has an orange bill and a shaggy crest.'],
  ['royter', 'caster', 'Caspian Tern is bulkier with a thick blood-red bill. Royal Tern\'s bill is thinner and orange.'],
  ['laugul', 'ribgul', 'Laughing Gull has dark gray wings and a dark bill. Ring-billed has pale wings and a ringed yellow bill.'],
  ['ribgul', 'hergul', 'Herring Gull is bigger with pink legs. Ring-billed has yellow legs and a black ring on the bill.'],
  ['greyel', 'lesyel', 'Greater Yellowlegs has a longer, slightly upturned bill. Lesser\'s bill is short and straight.'],
  ['willet', 'greyel', 'Willet is plainer and stockier, and flashes bold black-and-white wings in flight.'],
  ['sander', 'dunlin', 'Sanderling is the pale one racing the waves. Dunlin has a longer, drooping bill.'],
  ['leasan', 'wessan', 'Least has yellowish legs. Western has black legs and a longer, drooping bill.'],
  ['semplo', 'pipplo', 'Piping Plover is as pale as dry sand. Semipalmated is darker, like wet sand.'],
  ['killde', 'semplo', 'Killdeer is bigger with two black breast bands and calls its name.'],
  ['comgal', 'amecoo', 'Coot has a white bill. Gallinule has a red-and-yellow bill.'],
  ['purgal', 'comgal', 'Purple Gallinule is bright purple-blue with a pale blue forehead.'],
  ['sancra', 'whocra', 'Whooping Crane is white with black wingtips. Sandhill is gray with a red cap.'],
  ['limpki', 'whiibi', 'Limpkin is brown with white spots. Young White Ibis is brown too, but with a pink curved bill.'],
  ['motduc', 'mallar', 'Female Mallard has a blue wing patch with white edges. Mottled Duck\'s patch has no white front edge.'],
  ['lessca', 'rinduc', 'Ring-necked Duck has a white ring near the bill tip and a peaked head.'],
  ['rebwoo', 'rehwoo', 'Red-headed has a fully red head. Red-bellied has a red cap and a zebra back.'],
  ['dowwoo', 'haiwoo', 'Hairy is bigger with a bill as long as its head. Downy\'s bill is tiny.'],
  ['grakin', 'easkin', 'Gray Kingbird is pale gray with a big bill. Eastern Kingbird is black and white.'],
  ['blujay', 'flsjay', 'Florida Scrub-Jay has no crest and no white spots. It lives only in Florida scrub.'],
  ['normoc', 'logshr', 'Shrike has a black mask and a hooked bill. Mockingbird has no mask.'],
  ['brnthr', 'grycat', 'Thrasher is rusty with a streaked chest. Catbird is plain gray with a black cap.'],
  ['purmar', 'treswa', 'Purple Martin is bigger; males are glossy dark all over. Tree Swallow is white below.'],
  ['amegol', 'pinwar', 'Goldfinch has a short cone bill. Pine Warbler has a thin bill and wing bars.'],
  ['palwar', 'yerwar', 'Palm Warbler pumps its tail and has yellow under the tail. Yellow-rumped shows a yellow rump patch.'],
  ['norcar', 'sumtan', 'Cardinal has a crest and a black face. Summer Tanager is all red with no crest.'],
  ['indbun', 'blugrb', 'Blue Grosbeak is bigger with rusty wing bars and a heavy bill.'],
  ['comnig', 'chwwid', 'Nighthawk flies high at dusk with white wing bars. Chuck-will\'s-widow is heard more than seen.'],
  ['brdowl', 'grhowl', 'Barred Owl has no ear tufts and dark eyes. Great Horned has tufts and yellow eyes.'],
  ['amwpel', 'brnpel', 'White Pelican is white and scoops while swimming. Brown Pelican dives from the air.'],
  ['magfri', 'swtkit', 'Frigatebird is huge and black over the sea. Swallow-tailed Kite is black and white over woods.'],
  ['blbwhd', 'fuwhdu', 'Black-bellied has a red bill and a black belly. Fulvous is tawny with a gray bill.']
];
export const LOOKALIKES = {};
for (const [a, b, tip] of PAIRS) {
  (LOOKALIKES[a] ||= []).push({ id: b, tip });
  (LOOKALIKES[b] ||= []).push({ id: a, tip });
}

// Which months (1-12) a bird is usually around, read from the plain "when" text.
const SPANS = [
  [/fall to spring/, [10, 11, 12, 1, 2, 3, 4]],
  [/spring to fall/, [3, 4, 5, 6, 7, 8, 9, 10]],
  [/spring migration/, [3, 4, 5]],
  [/fall migration/, [8, 9, 10, 11]],
  [/migration/, [3, 4, 5, 8, 9, 10, 11]],
  [/winter/, [11, 12, 1, 2, 3]],
  [/spring/, [3, 4, 5]],
  [/summer/, [5, 6, 7, 8, 9]],
  [/fall/, [8, 9, 10, 11]]
];
export function monthsFor(when = '') {
  let w = when.toLowerCase();
  if (w.startsWith('year-round') || !w) return new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const out = new Set();
  for (const [re, months] of SPANS) {
    if (re.test(w)) { months.forEach((m) => out.add(m)); w = w.replace(re, ''); }
  }
  return out;
}
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

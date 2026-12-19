// Florida bird list for the test version: regularly seen Florida species plus a few
// famous rarities, in field-guide order. Rarity tiers are PROVISIONAL (best judgement)
// until eBird frequency data replaces them. "where"/"when" are short general hints.
// sensitive: true = protected or easily disturbed; only a general area is ever shown.
// sexes: true = males and females look clearly different, so cards record which.
import { NC, NC_NEW } from './nc.js';

// Every bird in every stocked book, in field-guide order. Florida's details are the base.
export const MASTER = [
  { id: "blbwhd", name: "Black-bellied Whistling-Duck", sci: "Dendrocygna autumnalis", tier: 'common', when: "Year-round", where: "Ponds, lakes and golf courses in central and south Florida, often perched in trees. Listen for the whistled call." },
  { id: "fuwhdu", name: "Fulvous Whistling-Duck", sci: "Dendrocygna bicolor", tier: 'rare', when: "Mostly winter", where: "Flooded farm fields and stormwater marshes south of Lake Okeechobee." },
  { id: "snogoo", name: "Snow Goose", sci: "Anser caerulescens", tier: 'rare', when: "Winter", where: "A few lakes and fields in north Florida; strays elsewhere." },
  { id: "cangoo", name: "Canada Goose", sci: "Branta canadensis", tier: 'uncommon', when: "Year-round", where: "Park ponds and lakes in north and central Florida; many are local resident birds." },
  { id: "egygoo", name: "Egyptian Goose", sci: "Alopochen aegyptiaca", tier: 'common', when: "Year-round", where: "Ponds, golf courses and lawns in south Florida. Introduced." },
  { id: "muscdu", name: "Muscovy Duck", sci: "Cairina moschata", tier: 'common', when: "Year-round", where: "Park ponds and neighbourhood lakes. Introduced." },
  { id: "wooduc", name: "Wood Duck", sci: "Aix sponsa", tier: 'uncommon', sexes: true, when: "Year-round", where: "Wooded swamps, rivers and quiet ponds with trees along the edge." },
  { id: "bwteal", name: "Blue-winged Teal", sci: "Spatula discors", tier: 'common', sexes: true, when: "Fall to spring", where: "Shallow marshes and flooded fields, in flocks." },
  { id: "norsho", name: "Northern Shoveler", sci: "Spatula clypeata", tier: 'uncommon', sexes: true, when: "Winter", where: "Shallow marsh ponds and wetland parks. Look for the huge spoon-shaped bill." },
  { id: "gadwal", name: "Gadwall", sci: "Mareca strepera", tier: 'uncommon', sexes: true, when: "Winter", where: "Marsh ponds and lakes." },
  { id: "amewig", name: "American Wigeon", sci: "Mareca americana", tier: 'uncommon', sexes: true, when: "Winter", where: "Marsh ponds and lakes, often grazing on the bank." },
  { id: "motduc", name: "Mottled Duck", sci: "Anas fulvigula", tier: 'common', when: "Year-round", where: "Marshes, ditches and ponds. A Florida and Gulf Coast specialty." },
  { id: "mallar", name: "Mallard", sci: "Anas platyrhynchos", tier: 'common', sexes: true, when: "Year-round", where: "Park ponds and lakes. Most Florida Mallards are released or feral birds." },
  { id: "norpin", name: "Northern Pintail", sci: "Anas acuta", tier: 'uncommon', sexes: true, when: "Winter", where: "Shallow marsh ponds, like Merritt Island and Viera Wetlands." },
  { id: "gnwtea", name: "Green-winged Teal", sci: "Anas crecca", tier: 'uncommon', sexes: true, when: "Winter", where: "Shallow muddy ponds and marshes." },
  { id: "redhea", name: "Redhead", sci: "Aythya americana", tier: 'uncommon', sexes: true, when: "Winter", where: "Coastal bays and big lakes, in rafts." },
  { id: "rinduc", name: "Ring-necked Duck", sci: "Aythya collaris", tier: 'common', sexes: true, when: "Winter", where: "Lakes and deeper ponds, often in big rafts." },
  { id: "lessca", name: "Lesser Scaup", sci: "Aythya affinis", tier: 'common', sexes: true, when: "Winter", where: "Big lakes, bays and the Indian River Lagoon." },
  { id: "buffle", name: "Bufflehead", sci: "Bucephala albeola", tier: 'uncommon', sexes: true, when: "Winter", where: "Coastal bays and lakes. Small and bouncy." },
  { id: "hoomer", name: "Hooded Merganser", sci: "Lophodytes cucullatus", tier: 'uncommon', sexes: true, when: "Winter", where: "Quiet ponds and wooded lakes." },
  { id: "rebmer", name: "Red-breasted Merganser", sci: "Mergus serrator", tier: 'uncommon', sexes: true, when: "Winter", where: "Coastal bays, inlets and channels." },
  { id: "rudduc", name: "Ruddy Duck", sci: "Oxyura jamaicensis", tier: 'uncommon', sexes: true, when: "Winter", where: "Open water on lakes and wastewater ponds." },
  { id: "wiltur", name: "Wild Turkey", sci: "Meleagris gallopavo", tier: 'uncommon', sexes: true, when: "Year-round", where: "Open woods, pastures and roadsides, especially at dawn." },
  { id: "norbob", name: "Northern Bobwhite", sci: "Colinus virginianus", tier: 'uncommon', sexes: true, when: "Year-round", where: "Pine flatwoods and grassy fields. Heard (\"bob-WHITE\") more often than seen." },
  { id: "piegre", name: "Pied-billed Grebe", sci: "Podilymbus podiceps", tier: 'common', when: "Year-round", where: "Ponds and lakes, diving often." },
  { id: "horgre", name: "Horned Grebe", sci: "Podiceps auritus", tier: 'uncommon', when: "Winter", where: "Coastal bays and big lakes." },
  { id: "rocpig", name: "Rock Pigeon", sci: "Columba livia", tier: 'common', when: "Year-round", where: "Cities, bridges and parking lots. Introduced." },
  { id: "whcpig", name: "White-crowned Pigeon", sci: "Patagioenas leucocephala", tier: 'rare', sensitive: true, when: "Mostly spring to fall", where: "Hardwood hammocks and mangroves in the Keys and around Miami." },
  { id: "eucdov", name: "Eurasian Collared-Dove", sci: "Streptopelia decaocto", tier: 'common', when: "Year-round", where: "Towns, farms and wires. Introduced." },
  { id: "whwdov", name: "White-winged Dove", sci: "Zenaida asiatica", tier: 'common', when: "Year-round", where: "Neighbourhoods and feeders, especially in south Florida." },
  { id: "cogdov", name: "Common Ground Dove", sci: "Columbina passerina", tier: 'common', when: "Year-round", where: "Sandy open ground, trails and yards. Tiny and quick." },
  { id: 'moudov', name: 'Mourning Dove', sci: 'Zenaida macroura', tier: 'common', when: 'Year-round', where: 'Open fields, farmland and neighbourhoods, often on wires.' },
  { id: "smbani", name: "Smooth-billed Ani", sci: "Crotophaga ani", tier: 'legendary', when: "Year-round, very local", where: "Brushy fields in a few spots in south Florida. Now very scarce." },
  { id: "yebcuc", name: "Yellow-billed Cuckoo", sci: "Coccyzus americanus", tier: 'uncommon', when: "Spring to fall", where: "Leafy woods and thickets. Hard to see, listen for its knocking call." },
  { id: "mancuc", name: "Mangrove Cuckoo", sci: "Coccyzus minor", tier: 'rare', when: "Year-round", where: "Mangroves in the Keys and along the southwest coast. Very shy." },
  { id: "comnig", name: "Common Nighthawk", sci: "Chordeiles minor", tier: 'uncommon', when: "Spring and summer", where: "Over fields and towns at dusk, often nesting on flat gravel roofs." },
  { id: "antnig", name: "Antillean Nighthawk", sci: "Chordeiles gundlachii", tier: 'rare', when: "Summer", where: "The Florida Keys at dusk. Best told from Common Nighthawk by its call." },
  { id: "chwwid", name: "Chuck-will's-widow", sci: "Antrostomus carolinensis", tier: 'uncommon', when: "Mostly spring and summer", where: "Woods at night. Heard far more often than seen." },
  { id: "chiswi", name: "Chimney Swift", sci: "Chaetura pelagica", tier: 'uncommon', when: "Spring and summer", where: "Over towns in north and central Florida." },
  { id: "rthhum", name: "Ruby-throated Hummingbird", sci: "Archilochus colubris", tier: 'uncommon', sexes: true, when: "Year-round, varies by region", where: "Flowering gardens and feeders; nests in north Florida, winters in the south." },
  { id: "clarai", name: "Clapper Rail", sci: "Rallus crepitans", tier: 'uncommon', when: "Year-round", where: "Salt marshes and mangrove edges, often heard calling at dusk." },
  { id: "kinrai", name: "King Rail", sci: "Rallus elegans", tier: 'rare', when: "Year-round", where: "Freshwater marsh edges. Rarely leaves cover." },
  { id: "sora", name: "Sora", sci: "Porzana carolina", tier: 'uncommon', when: "Winter", where: "Dense marsh edges, often heard whinnying." },
  { id: "comgal", name: "Common Gallinule", sci: "Gallinula galeata", tier: 'common', when: "Year-round", where: "Ponds and marsh edges. Look for the red forehead shield." },
  { id: "amecoo", name: "American Coot", sci: "Fulica americana", tier: 'common', when: "Mostly winter", where: "Lakes, ponds and golf courses, often in flocks." },
  { id: "purgal", name: "Purple Gallinule", sci: "Porphyrio martinica", tier: 'uncommon', when: "Year-round", where: "Lily pads and floating plants in marshes, like the Wakodahatchee Wetlands." },
  { id: "limpki", name: "Limpkin", sci: "Aramus guarauna", tier: 'uncommon', when: "Year-round", where: "Spring-fed rivers and lake edges where apple snails live. Famous wailing call." },
  { id: 'sancra', name: 'Sandhill Crane', sci: 'Antigone canadensis', tier: 'uncommon', when: 'Year-round, more in winter', where: 'Open pastures, lake edges and even suburban lawns in central Florida.' },
  { id: 'whocra', name: 'Whooping Crane', sci: 'Grus americana', tier: 'legendary', sensitive: true, when: 'Very rare, mostly winter', where: 'A handful of birds in open marshes and pastures. Give them lots of space.' },
  { id: "bknsti", name: "Black-necked Stilt", sci: "Himantopus mexicanus", tier: 'uncommon', when: "Spring and summer", where: "Shallow marsh ponds and wetland parks." },
  { id: "ameavo", name: "American Avocet", sci: "Recurvirostra americana", tier: 'uncommon', when: "Winter", where: "Shallow coastal ponds and impoundments, in flocks." },
  { id: "amoyst", name: "American Oystercatcher", sci: "Haematopus palliatus", tier: 'uncommon', sensitive: true, when: "Year-round", where: "Oyster bars and beaches on the Gulf and Atlantic coasts." },
  { id: "bkbplo", name: "Black-bellied Plover", sci: "Pluvialis squatarola", tier: 'common', when: "Fall to spring", where: "Beaches and mudflats." },
  { id: "killde", name: "Killdeer", sci: "Charadrius vociferus", tier: 'common', when: "Year-round", where: "Fields, parking lots and lawns. Noisy." },
  { id: "semplo", name: "Semipalmated Plover", sci: "Charadrius semipalmatus", tier: 'common', when: "Fall to spring", where: "Beaches and mudflats." },
  { id: "pipplo", name: "Piping Plover", sci: "Charadrius melodus", tier: 'rare', sensitive: true, when: "Winter", where: "Quiet beaches and sandflats, such as Honeymoon Island. Protected." },
  { id: "wilplo", name: "Wilson's Plover", sci: "Anarhynchus wilsonia", tier: 'uncommon', sensitive: true, when: "Spring and summer", where: "Upper beaches and sandy flats on both coasts." },
  { id: "snoplo", name: "Snowy Plover", sci: "Anarhynchus nivosus", tier: 'rare', sensitive: true, when: "Year-round", where: "White sand beaches on the Gulf coast and Panhandle." },
  { id: "whimbr", name: "Whimbrel", sci: "Numenius hudsonicus", tier: 'uncommon', when: "Fall to spring", where: "Beaches, mudflats and mangrove edges." },
  { id: "lobcur", name: "Long-billed Curlew", sci: "Numenius americanus", tier: 'rare', when: "Winter", where: "A few Gulf coast flats and beaches." },
  { id: "margod", name: "Marbled Godwit", sci: "Limosa fedoa", tier: 'uncommon', when: "Winter", where: "Gulf coast mudflats and beaches." },
  { id: "rudtur", name: "Ruddy Turnstone", sci: "Arenaria interpres", tier: 'common', when: "Fall to spring", where: "Beaches, jetties and piers." },
  { id: "redkno", name: "Red Knot", sci: "Calidris canutus", tier: 'uncommon', sensitive: true, when: "Migration and winter", where: "Gulf and Atlantic beaches. Protected." },
  { id: "sander", name: "Sanderling", sci: "Calidris alba", tier: 'common', when: "Fall to spring", where: "Running with the waves on sandy beaches." },
  { id: "dunlin", name: "Dunlin", sci: "Calidris alpina", tier: 'common', when: "Winter", where: "Mudflats and beaches, in big flocks." },
  { id: "leasan", name: "Least Sandpiper", sci: "Calidris minutilla", tier: 'common', when: "Winter", where: "Muddy pond edges and flats." },
  { id: "wessan", name: "Western Sandpiper", sci: "Calidris mauri", tier: 'common', when: "Winter", where: "Mudflats and beaches." },
  { id: "shbdow", name: "Short-billed Dowitcher", sci: "Limnodromus griseus", tier: 'common', when: "Fall to spring", where: "Mudflats and shallow coastal ponds." },
  { id: "sesand", name: "Semipalmated Sandpiper", sci: "Calidris pusilla", tier: 'uncommon', when: "Migration", where: "Mudflats and beaches in spring and fall." },
  { id: "pecsan", name: "Pectoral Sandpiper", sci: "Calidris melanotos", tier: 'uncommon', when: "Migration", where: "Wet grassy fields and muddy pond edges." },
  { id: "stisan", name: "Stilt Sandpiper", sci: "Calidris himantopus", tier: 'uncommon', when: "Fall to spring", where: "Shallow marsh ponds." },
  { id: "wilsni", name: "Wilson's Snipe", sci: "Gallinago delicata", tier: 'uncommon', when: "Winter", where: "Wet grassy fields and marsh edges." },
  { id: "amewoo", name: "American Woodcock", sci: "Scolopax minor", tier: 'rare', when: "Winter", where: "Damp woods and fields at dusk." },
  { id: "sposan", name: "Spotted Sandpiper", sci: "Actitis macularius", tier: 'common', when: "Fall to spring", where: "Pond edges, seawalls and riverbanks, bobbing its tail." },
  { id: "greyel", name: "Greater Yellowlegs", sci: "Tringa melanoleuca", tier: 'common', when: "Fall to spring", where: "Shallow ponds and marshes." },
  { id: "lesyel", name: "Lesser Yellowlegs", sci: "Tringa flavipes", tier: 'common', when: "Fall to spring", where: "Shallow ponds and marshes." },
  { id: "willet", name: "Willet", sci: "Tringa semipalmata", tier: 'common', when: "Year-round", where: "Beaches and mudflats. Flashes bold white wing stripes in flight." },
  { id: "laugul", name: "Laughing Gull", sci: "Leucophaeus atricilla", tier: 'common', when: "Year-round", where: "Beaches, parking lots and piers everywhere on the coast." },
  { id: "bongul", name: "Bonaparte's Gull", sci: "Chroicocephalus philadelphia", tier: 'uncommon', when: "Winter", where: "Inlets and coastal bays." },
  { id: "ribgul", name: "Ring-billed Gull", sci: "Larus delawarensis", tier: 'common', when: "Winter", where: "Beaches, lakes and parking lots." },
  { id: "hergul", name: "Herring Gull", sci: "Larus argentatus", tier: 'uncommon', when: "Winter", where: "Beaches and inlets." },
  { id: "lbbgul", name: "Lesser Black-backed Gull", sci: "Larus fuscus", tier: 'uncommon', when: "Winter", where: "Atlantic beaches." },
  { id: "gbbgul", name: "Great Black-backed Gull", sci: "Larus marinus", tier: 'uncommon', when: "Winter", where: "Atlantic beaches and inlets. The biggest gull." },
  { id: "brnnod", name: "Brown Noddy", sci: "Anous stolidus", tier: 'rare', when: "Spring and summer", where: "Dry Tortugas National Park, far west of Key West." },
  { id: "sooter", name: "Sooty Tern", sci: "Onychoprion fuscatus", tier: 'rare', when: "Spring and summer", where: "Dry Tortugas National Park, where thousands nest." },
  { id: "leater", name: "Least Tern", sci: "Sternula antillarum", tier: 'uncommon', sensitive: true, when: "Spring and summer", where: "Beaches and gravel rooftops where they nest. Protected." },
  { id: "gubter", name: "Gull-billed Tern", sci: "Gelochelidon nilotica", tier: 'uncommon', when: "Spring and summer", where: "Over marshes and fields near the coast." },
  { id: "caster", name: "Caspian Tern", sci: "Hydroprogne caspia", tier: 'common', when: "Year-round", where: "Beaches, bays and big lakes." },
  { id: "blkter", name: "Black Tern", sci: "Chlidonias niger", tier: 'uncommon', when: "Migration", where: "Over coasts and lakes in late summer and fall." },
  { id: "comter", name: "Common Tern", sci: "Sterna hirundo", tier: 'uncommon', when: "Migration", where: "Beaches and inlets." },
  { id: "blkski", name: "Black Skimmer", sci: "Rynchops niger", tier: 'uncommon', sensitive: true, when: "Year-round", where: "Beaches and calm bays, skimming the water at dusk. Protected." },
  { id: "forter", name: "Forster's Tern", sci: "Sterna forsteri", tier: 'common', when: "Winter", where: "Beaches, bays and lakes." },
  { id: "royter", name: "Royal Tern", sci: "Thalasseus maximus", tier: 'common', when: "Year-round", where: "Beaches and piers." },
  { id: "santer", name: "Sandwich Tern", sci: "Thalasseus sandvicensis", tier: 'uncommon', when: "Spring to fall", where: "Beaches and inlets." },
  { id: "comloo", name: "Common Loon", sci: "Gavia immer", tier: 'uncommon', when: "Winter", where: "Coastal bays and just offshore." },
  { id: "norgan", name: "Northern Gannet", sci: "Morus bassanus", tier: 'uncommon', when: "Winter", where: "Plunge-diving just off Atlantic and Gulf beaches." },
  { id: "magfri", name: "Magnificent Frigatebird", sci: "Fregata magnificens", tier: 'uncommon', sexes: true, when: "Year-round, more in summer", where: "Soaring over the Keys and south Florida coasts." },
  { id: "brnboo", name: "Brown Booby", sci: "Sula leucogaster", tier: 'rare', when: "Year-round", where: "Offshore and around the Dry Tortugas; sometimes on channel markers." },
  { id: "anhing", name: "Anhinga", sci: "Anhinga anhinga", tier: 'common', sexes: true, when: "Year-round", where: "Ponds and canals, often drying its wings in the sun." },
  { id: "doccor", name: "Double-crested Cormorant", sci: "Nannopterum auritum", tier: 'common', when: "Year-round", where: "Lakes, bays and piers." },
  { id: "amwpel", name: "American White Pelican", sci: "Pelecanus erythrorhynchos", tier: 'uncommon', when: "Winter", where: "Big lakes, Merritt Island and Florida Bay, in flocks." },
  { id: 'brnpel', name: 'Brown Pelican', sci: 'Pelecanus occidentalis', tier: 'common', when: 'Year-round', where: 'Coasts, bays, piers and marinas.' },
  { id: "amebit", name: "American Bittern", sci: "Botaurus lentiginosus", tier: 'rare', when: "Winter", where: "Dense marsh grass. Stands still with bill pointed up." },
  { id: "leabit", name: "Least Bittern", sci: "Botaurus exilis", tier: 'uncommon', when: "Year-round", where: "Cattail and sawgrass marshes. Tiny and hard to spot." },
  { id: 'grbher', name: 'Great Blue Heron', sci: 'Ardea herodias', tier: 'common', when: 'Year-round', where: 'Almost any shallow water, from lakes to beaches and piers.' },
  { id: 'greegr', name: 'Great Egret', sci: 'Ardea alba', tier: 'common', when: 'Year-round', where: 'Marshes, pond edges and roadside ditches.' },
  { id: "snoegr", name: "Snowy Egret", sci: "Egretta thula", tier: 'common', when: "Year-round", where: "Marshes and beaches. Black legs with bright yellow feet." },
  { id: "libher", name: "Little Blue Heron", sci: "Egretta caerulea", tier: 'common', when: "Year-round", where: "Marshes and pond edges." },
  { id: "triher", name: "Tricolored Heron", sci: "Egretta tricolor", tier: 'common', when: "Year-round", where: "Marshes and mangrove edges." },
  { id: "redegr", name: "Reddish Egret", sci: "Egretta rufescens", tier: 'rare', sensitive: true, when: "Year-round", where: "Shallow coastal flats, dancing to catch fish. Protected." },
  { id: "categr", name: "Cattle Egret", sci: "Ardea ibis", tier: 'common', when: "Year-round", where: "Pastures and roadsides, often near cows or mowers." },
  { id: "grnher", name: "Green Heron", sci: "Butorides virescens", tier: 'common', when: "Year-round", where: "Pond and canal edges, hunched low." },
  { id: "bcnher", name: "Black-crowned Night Heron", sci: "Nycticorax nycticorax", tier: 'uncommon', when: "Year-round", where: "Marshes and wetland parks, most active at dusk." },
  { id: "ycnher", name: "Yellow-crowned Night Heron", sci: "Nyctanassa violacea", tier: 'uncommon', when: "Year-round", where: "Mangroves, canals and neighbourhood lakes. Eats crabs." },
  { id: 'whiibi', name: 'White Ibis', sci: 'Eudocimus albus', tier: 'common', when: 'Year-round', where: 'Wet lawns, marshes and mangroves, often in flocks.' },
  { id: "gloibi", name: "Glossy Ibis", sci: "Plegadis falcinellus", tier: 'uncommon', when: "Year-round", where: "Marshes and flooded fields." },
  { id: 'rosspo', name: 'Roseate Spoonbill', sci: 'Platalea ajaja', tier: 'uncommon', when: 'Year-round', where: 'Mangroves and shallow coastal water, such as Merritt Island and the Everglades.' },
  { id: 'woosto', name: 'Wood Stork', sci: 'Mycteria americana', tier: 'uncommon', sensitive: true, when: 'Year-round', where: 'Marshes, swamps and drying ponds where fish gather.' },
  { id: "amefla", name: "American Flamingo", sci: "Phoenicopterus ruber", tier: 'legendary', when: "Year-round, very few", where: "Florida Bay and remote Everglades flats. A handful of wild birds." },
  { id: "blkvul", name: "Black Vulture", sci: "Coragyps atratus", tier: 'common', when: "Year-round", where: "Soaring overhead almost everywhere." },
  { id: "turvul", name: "Turkey Vulture", sci: "Cathartes aura", tier: 'common', when: "Year-round", where: "Soaring overhead, wings in a shallow V." },
  { id: 'osprey', name: 'Osprey', sci: 'Pandion haliaetus', tier: 'common', when: 'Year-round', where: 'Lakes, rivers and coasts. Look for big stick nests on poles.' },
  { id: "swtkit", name: "Swallow-tailed Kite", sci: "Elanoides forficatus", tier: 'uncommon', when: "Spring and summer", where: "Gliding over swamps, rivers and woods. Leaves by late summer." },
  { id: 'snakit', name: 'Snail Kite', sci: 'Rostrhamus sociabilis', tier: 'rare', sensitive: true, when: 'Year-round', where: 'Freshwater marshes and big lakes like Lake Tohopekaliga and Lake Okeechobee.' },
  { id: "miskit", name: "Mississippi Kite", sci: "Ictinia mississippiensis", tier: 'uncommon', when: "Summer", where: "Over woods and towns in north Florida." },
  { id: "norhar", name: "Northern Harrier", sci: "Circus hudsonius", tier: 'uncommon', sexes: true, when: "Winter", where: "Gliding low over marshes and fields." },
  { id: "shshaw", name: "Sharp-shinned Hawk", sci: "Accipiter striatus", tier: 'uncommon', when: "Winter", where: "Woods and backyards with bird feeders." },
  { id: "coohaw", name: "Cooper's Hawk", sci: "Astur cooperii", tier: 'uncommon', when: "Year-round", where: "Woods and neighbourhoods." },
  { id: 'baleag', name: 'Bald Eagle', sci: 'Haliaeetus leucocephalus', tier: 'uncommon', when: 'Most often fall to spring', where: 'Tall pines near lakes, rivers and coasts.' },
  { id: "reshaw", name: "Red-shouldered Hawk", sci: "Buteo lineatus", tier: 'common', when: "Year-round", where: "Perched on wires and trees almost everywhere. Very vocal." },
  { id: "brwhaw", name: "Broad-winged Hawk", sci: "Buteo platypterus", tier: 'rare', when: "Migration and winter", where: "South Florida woods; also in fall migration." },
  { id: "swahaw", name: "Swainson's Hawk", sci: "Buteo swainsoni", tier: 'rare', when: "Winter", where: "Farm fields in south Florida, often in small groups." },
  { id: "shthaw", name: "Short-tailed Hawk", sci: "Buteo brachyurus", tier: 'rare', when: "Year-round", where: "Soaring high over woods and towns; winters mostly in south Florida." },
  { id: "rethaw", name: "Red-tailed Hawk", sci: "Buteo jamaicensis", tier: 'common', when: "Year-round", where: "Open country, perched on poles along roads." },
  { id: "barowl", name: "Barn Owl", sci: "Tyto alba", tier: 'uncommon', when: "Year-round", where: "Farmland and open country at night." },
  { id: "easowl", name: "Eastern Screech-Owl", sci: "Megascops asio", tier: 'common', when: "Year-round", where: "Woods and yards at night. Small, uses tree holes and nest boxes." },
  { id: "grhowl", name: "Great Horned Owl", sci: "Bubo virginianus", tier: 'uncommon', when: "Year-round", where: "Woods and open country, often at dusk." },
  { id: "burowl", name: "Burrowing Owl", sci: "Athene cunicularia", tier: 'uncommon', sensitive: true, when: "Year-round", where: "Open grassy lots, sports fields and Cape Coral neighbourhoods. Protected." },
  { id: "brdowl", name: "Barred Owl", sci: "Strix varia", tier: 'common', when: "Year-round", where: "Swamps and wet woods. \"Who cooks for you?\"" },
  { id: "belkin", name: "Belted Kingfisher", sci: "Megaceryle alcyon", tier: 'common', sexes: true, when: "Fall to spring", where: "Perched over ponds, canals and coasts." },
  { id: "rehwoo", name: "Red-headed Woodpecker", sci: "Melanerpes erythrocephalus", tier: 'uncommon', when: "Year-round", where: "Open pine woods and dead trees." },
  { id: "rebwoo", name: "Red-bellied Woodpecker", sci: "Melanerpes carolinus", tier: 'common', sexes: true, when: "Year-round", where: "Woods, parks and yards." },
  { id: "yebsap", name: "Yellow-bellied Sapsucker", sci: "Sphyrapicus varius", tier: 'uncommon', sexes: true, when: "Winter", where: "Woods and parks. Look for rows of little holes in bark." },
  { id: "dowwoo", name: "Downy Woodpecker", sci: "Dryobates pubescens", tier: 'common', sexes: true, when: "Year-round", where: "Woods and yards." },
  { id: "haiwoo", name: "Hairy Woodpecker", sci: "Dryobates villosus", tier: 'uncommon', sexes: true, when: "Year-round", where: "Larger woods and pine forests." },
  { id: "recwoo", name: "Red-cockaded Woodpecker", sci: "Dryobates borealis", tier: 'rare', sensitive: true, when: "Year-round", where: "Old longleaf pine forests, such as Apalachicola National Forest. Endangered." },
  { id: "norfli", name: "Northern Flicker", sci: "Colaptes auratus", tier: 'uncommon', sexes: true, when: "Year-round", where: "Open woods and lawns, often on the ground." },
  { id: "pilwoo", name: "Pileated Woodpecker", sci: "Dryocopus pileatus", tier: 'common', sexes: true, when: "Year-round", where: "Big woods and swamps. Crow-sized with a red crest." },
  { id: "crecar", name: "Crested Caracara", sci: "Caracara plancus", tier: 'uncommon', sensitive: true, when: "Year-round", where: "Open ranch land around Lake Okeechobee and central Florida. Protected." },
  { id: "amekes", name: "American Kestrel", sci: "Falco sparverius", tier: 'common', sexes: true, when: "Mostly winter", where: "Wires and poles over open fields." },
  { id: "merlin", name: "Merlin", sci: "Falco columbarius", tier: 'uncommon', when: "Fall to spring", where: "Open coasts and fields; chases small birds." },
  { id: "perfal", name: "Peregrine Falcon", sci: "Falco peregrinus", tier: 'uncommon', when: "Fall to spring", where: "Coasts, tall buildings and bridges." },
  { id: "monpar", name: "Monk Parakeet", sci: "Myiopsitta monachus", tier: 'uncommon', when: "Year-round", where: "Big stick nests on light poles in south Florida. Introduced." },
  { id: "nanpar", name: "Nanday Parakeet", sci: "Aratinga nenday", tier: 'uncommon', when: "Year-round", where: "Neighbourhoods around Tampa Bay and St. Petersburg. Introduced." },
  { id: "easpho", name: "Eastern Phoebe", sci: "Sayornis phoebe", tier: 'common', when: "Winter", where: "Wood edges near water, pumping its tail." },
  { id: "grcfly", name: "Great Crested Flycatcher", sci: "Myiarchus crinitus", tier: 'common', when: "Mostly spring and summer", where: "Woods and parks. Loud \"wheep!\" call." },
  { id: "eawpew", name: "Eastern Wood-Pewee", sci: "Contopus virens", tier: 'uncommon', when: "Spring to fall", where: "Open woods, sallying from branches." },
  { id: "acafly", name: "Acadian Flycatcher", sci: "Empidonax virescens", tier: 'uncommon', when: "Spring and summer", where: "Shady stream and swamp woods in north Florida." },
  { id: "grakin", name: "Gray Kingbird", sci: "Tyrannus dominicensis", tier: 'uncommon', when: "Spring and summer", where: "Wires along the coasts and in the Keys." },
  { id: "easkin", name: "Eastern Kingbird", sci: "Tyrannus tyrannus", tier: 'uncommon', when: "Spring to fall", where: "Open country and fence lines." },
  { id: "weskin", name: "Western Kingbird", sci: "Tyrannus verticalis", tier: 'uncommon', when: "Winter", where: "Wires and fences in open south Florida farmland." },
  { id: "sctfly", name: "Scissor-tailed Flycatcher", sci: "Tyrannus forficatus", tier: 'rare', when: "Winter", where: "A few open farm fields in south Florida, like around Homestead." },
  { id: "whevir", name: "White-eyed Vireo", sci: "Vireo griseus", tier: 'common', when: "Year-round", where: "Thickets and brushy woods. Snappy, chattering song." },
  { id: "buhvir", name: "Blue-headed Vireo", sci: "Vireo solitarius", tier: 'uncommon', when: "Winter", where: "Woods with oaks and pines." },
  { id: "reevir", name: "Red-eyed Vireo", sci: "Vireo olivaceus", tier: 'uncommon', when: "Spring to fall", where: "Leafy woods, singing all day in summer." },
  { id: "bkwvir", name: "Black-whiskered Vireo", sci: "Vireo altiloquus", tier: 'uncommon', when: "Spring and summer", where: "Mangroves and hammocks in south Florida and the Keys." },
  { id: "logshr", name: "Loggerhead Shrike", sci: "Lanius ludovicianus", tier: 'uncommon', when: "Year-round", where: "Fences and wires in open country." },
  { id: "fiscro", name: "Fish Crow", sci: "Corvus ossifragus", tier: 'common', when: "Year-round", where: "Towns, coasts and parking lots. Nasal \"uh-uh\" call." },
  { id: "amecro", name: "American Crow", sci: "Corvus brachyrhynchos", tier: 'common', when: "Year-round", where: "Farmland and open woods." },
  { id: 'blujay', name: 'Blue Jay', sci: 'Cyanocitta cristata', tier: 'common', when: 'Year-round', where: 'Oak woods, parks and suburbs.' },
  { id: 'flsjay', name: 'Florida Scrub-Jay', sci: 'Aphelocoma coerulescens', tier: 'legendary', sensitive: true, when: 'Year-round', where: 'Only in Florida\'s oak scrub on old sandy ridges, such as Merritt Island and the Ocala National Forest.' },
  { id: "carchi", name: "Carolina Chickadee", sci: "Poecile carolinensis", tier: 'common', when: "Year-round", where: "Woods in north and central Florida." },
  { id: "tuftit", name: "Tufted Titmouse", sci: "Baeolophus bicolor", tier: 'common', when: "Year-round", where: "Woods and yards in north and central Florida." },
  { id: "purmar", name: "Purple Martin", sci: "Progne subis", tier: 'common', sexes: true, when: "Spring and summer", where: "Around martin houses and gourds, often near water." },
  { id: "treswa", name: "Tree Swallow", sci: "Tachycineta bicolor", tier: 'common', when: "Winter", where: "Huge flocks over marshes and lakes." },
  { id: "barswa", name: "Barn Swallow", sci: "Hirundo rustica", tier: 'common', when: "Spring to fall", where: "Over fields and water, nesting under bridges." },
  { id: "nrwswa", name: "Northern Rough-winged Swallow", sci: "Stelgidopteryx serripennis", tier: 'uncommon', when: "Year-round", where: "Over rivers and lakes." },
  { id: "ruckin", name: "Ruby-crowned Kinglet", sci: "Corthylio calendula", tier: 'common', when: "Winter", where: "Woods and yards, flicking its wings." },
  { id: "gockin", name: "Golden-crowned Kinglet", sci: "Regulus satrapa", tier: 'rare', when: "Winter", where: "Pine and oak woods in north Florida." },
  { id: "bhnuth", name: "Brown-headed Nuthatch", sci: "Sitta pusilla", tier: 'uncommon', when: "Year-round", where: "Pine woods in north and central Florida. Squeaky-toy call." },
  { id: "buggna", name: "Blue-gray Gnatcatcher", sci: "Polioptila caerulea", tier: 'common', when: "Year-round", where: "Woods and parks, constantly moving." },
  { id: "houwre", name: "House Wren", sci: "Troglodytes aedon", tier: 'uncommon', when: "Winter", where: "Brushy edges and gardens." },
  { id: "marwre", name: "Marsh Wren", sci: "Cistothorus palustris", tier: 'uncommon', when: "Year-round", where: "Salt and freshwater marshes." },
  { id: "carwre", name: "Carolina Wren", sci: "Thryothorus ludovicianus", tier: 'common', when: "Year-round", where: "Yards and woods. Very loud for its size." },
  { id: "grycat", name: "Gray Catbird", sci: "Dumetella carolinensis", tier: 'common', when: "Winter", where: "Thickets and gardens. Mews like a cat." },
  { id: "brnthr", name: "Brown Thrasher", sci: "Toxostoma rufum", tier: 'common', when: "Year-round", where: "Thickets and yards, digging in leaves." },
  { id: 'normoc', name: 'Northern Mockingbird', sci: 'Mimus polyglottos', tier: 'common', when: 'Year-round', where: 'Yards, parks and open areas with shrubs. Florida\'s state bird.' },
  { id: "eursta", name: "European Starling", sci: "Sturnus vulgaris", tier: 'common', when: "Year-round", where: "Towns and farms. Introduced." },
  { id: "commyn", name: "Common Myna", sci: "Acridotheres tristis", tier: 'uncommon', when: "Year-round", where: "Shopping centers and gas stations in south Florida. Introduced." },
  { id: "easblu", name: "Eastern Bluebird", sci: "Sialia sialis", tier: 'uncommon', sexes: true, when: "Year-round", where: "Open pine woods, pastures and golf courses." },
  { id: "herthr", name: "Hermit Thrush", sci: "Catharus guttatus", tier: 'uncommon', when: "Winter", where: "Shady woods, on the ground." },
  { id: "swathr", name: "Swainson's Thrush", sci: "Catharus ustulatus", tier: 'uncommon', when: "Migration", where: "Shady woods in spring and fall." },
  { id: "woothr", name: "Wood Thrush", sci: "Hylocichla mustelina", tier: 'uncommon', when: "Spring to fall", where: "Shady woods; a few nest in north Florida." },
  { id: "amerob", name: "American Robin", sci: "Turdus migratorius", tier: 'common', when: "Winter", where: "Lawns and fruiting trees, often in big flocks." },
  { id: "cedwax", name: "Cedar Waxwing", sci: "Bombycilla cedrorum", tier: 'common', when: "Winter and spring", where: "Flocks in fruiting trees." },
  { id: "houspa", name: "House Sparrow", sci: "Passer domesticus", tier: 'common', sexes: true, when: "Year-round", where: "Towns and shopping centers. Introduced." },
  { id: "houfin", name: "House Finch", sci: "Haemorhous mexicanus", tier: 'uncommon', sexes: true, when: "Year-round", where: "Feeders and towns, mostly north and central Florida." },
  { id: "amegol", name: "American Goldfinch", sci: "Spinus tristis", tier: 'uncommon', sexes: true, when: "Winter", where: "Feeders and weedy fields." },
  { id: "chispa", name: "Chipping Sparrow", sci: "Spizella passerina", tier: 'common', when: "Winter", where: "Lawns and open pine woods, in flocks." },
  { id: "daejun", name: "Dark-eyed Junco", sci: "Junco hyemalis", tier: 'rare', when: "Winter", where: "Woods and feeders in north Florida." },
  { id: "whtspa", name: "White-throated Sparrow", sci: "Zonotrichia albicollis", tier: 'uncommon', when: "Winter", where: "Brushy edges and feeders in north and central Florida." },
  { id: "bacspa", name: "Bachman's Sparrow", sci: "Peucaea aestivalis", tier: 'rare', when: "Year-round", where: "Open pine flatwoods with grassy ground. Sings from low branches." },
  { id: "flgspa", name: "Florida Grasshopper Sparrow", sci: "Ammodramus savannarum floridanus", tier: 'legendary', sensitive: true, when: "Year-round", where: "Only a few protected dry prairies in central Florida, mostly closed to visitors. Endangered." },
  { id: "savspa", name: "Savannah Sparrow", sci: "Passerculus sandwichensis", tier: 'common', when: "Winter", where: "Grassy fields and marsh edges." },
  { id: "seaspa", name: "Seaside Sparrow", sci: "Ammospiza maritima", tier: 'uncommon', when: "Year-round", where: "Salt marshes on the coasts." },
  { id: "sonspa", name: "Song Sparrow", sci: "Melospiza melodia", tier: 'uncommon', when: "Winter", where: "Brushy edges in north Florida." },
  { id: "swaspa", name: "Swamp Sparrow", sci: "Melospiza georgiana", tier: 'uncommon', when: "Winter", where: "Marsh edges and wet thickets." },
  { id: "eastow", name: "Eastern Towhee", sci: "Pipilo erythrophthalmus", tier: 'common', sexes: true, when: "Year-round", where: "Scrub and thickets, scratching in leaves. \"Drink your tea!\"" },
  { id: "boboli", name: "Bobolink", sci: "Dolichonyx oryzivorus", tier: 'uncommon', sexes: true, when: "Spring and fall", where: "Farm fields and marshes during migration." },
  { id: "easmea", name: "Eastern Meadowlark", sci: "Sturnella magna", tier: 'common', when: "Year-round", where: "Pastures and prairies, singing from fence posts." },
  { id: "orcori", name: "Orchard Oriole", sci: "Icterus spurius", tier: 'uncommon', sexes: true, when: "Spring and fall", where: "Leafy trees during migration." },
  { id: "balori", name: "Baltimore Oriole", sci: "Icterus galbula", tier: 'uncommon', sexes: true, when: "Winter", where: "Flowering trees and feeders, mostly south Florida." },
  { id: "spbori", name: "Spot-breasted Oriole", sci: "Icterus pectoralis", tier: 'rare', when: "Year-round", where: "A few Miami-area neighbourhoods. Introduced." },
  { id: "rewbla", name: "Red-winged Blackbird", sci: "Agelaius phoeniceus", tier: 'common', sexes: true, when: "Year-round", where: "Marshes and ditches. Males flash red shoulders." },
  { id: "bnhcow", name: "Brown-headed Cowbird", sci: "Molothrus ater", tier: 'uncommon', sexes: true, when: "Year-round", where: "Fields, farms and feeders." },
  { id: "comgra", name: "Common Grackle", sci: "Quiscalus quiscula", tier: 'common', when: "Year-round", where: "Lawns, parks and parking lots." },
  { id: "botgra", name: "Boat-tailed Grackle", sci: "Quiscalus major", tier: 'common', sexes: true, when: "Year-round", where: "Marshes, beaches and parking lots. Males have huge tails." },
  { id: "ovenbi", name: "Ovenbird", sci: "Seiurus aurocapilla", tier: 'uncommon', when: "Fall to spring", where: "Walking on the floor of shady woods." },
  { id: "norwat", name: "Northern Waterthrush", sci: "Parkesia noveboracensis", tier: 'uncommon', when: "Migration and winter", where: "Wet woods and mangroves, bobbing its tail." },
  { id: "bawwar", name: "Black-and-white Warbler", sci: "Mniotilta varia", tier: 'common', sexes: true, when: "Fall to spring", where: "Creeping along tree trunks like a nuthatch." },
  { id: "prowar", name: "Prothonotary Warbler", sci: "Protonotaria citrea", tier: 'uncommon', when: "Spring and summer", where: "Cypress swamps and wooded streams. Golden yellow." },
  { id: "comyel", name: "Common Yellowthroat", sci: "Geothlypis trichas", tier: 'common', sexes: true, when: "Year-round", where: "Marsh edges and thickets. \"Witchety-witchety.\"" },
  { id: "hoowar", name: "Hooded Warbler", sci: "Setophaga citrina", tier: 'uncommon', sexes: true, when: "Spring to fall", where: "Shady swamp woods in north Florida." },
  { id: "amered", name: "American Redstart", sci: "Setophaga ruticilla", tier: 'common', sexes: true, when: "Spring and fall", where: "Woods during migration, fanning its tail." },
  { id: "camwar", name: "Cape May Warbler", sci: "Setophaga tigrina", tier: 'uncommon', sexes: true, when: "Spring migration", where: "Flowering and fruiting trees in spring." },
  { id: "norpar", name: "Northern Parula", sci: "Setophaga americana", tier: 'common', when: "Year-round", where: "Woods with Spanish moss." },
  { id: "magwar", name: "Magnolia Warbler", sci: "Setophaga magnolia", tier: 'uncommon', sexes: true, when: "Fall migration", where: "Woods and parks in fall." },
  { id: "yelwar", name: "Yellow Warbler", sci: "Setophaga petechia", tier: 'uncommon', sexes: true, when: "Year-round in the Keys", where: "Mangroves in the Keys and Florida Bay; others pass through in migration." },
  { id: "bkpwar", name: "Blackpoll Warbler", sci: "Setophaga striata", tier: 'uncommon', sexes: true, when: "Spring migration", where: "Woods and parks in spring." },
  { id: "btbwar", name: "Black-throated Blue Warbler", sci: "Setophaga caerulescens", tier: 'uncommon', sexes: true, when: "Spring and fall", where: "Woods and hammocks during migration." },
  { id: "palwar", name: "Palm Warbler", sci: "Setophaga palmarum", tier: 'common', when: "Winter", where: "Lawns, parks and parking lots, pumping its tail." },
  { id: "pinwar", name: "Pine Warbler", sci: "Setophaga pinus", tier: 'common', when: "Year-round", where: "Pine woods and feeders." },
  { id: "yerwar", name: "Yellow-rumped Warbler", sci: "Setophaga coronata", tier: 'common', sexes: true, when: "Winter", where: "Woods and yards everywhere, in flocks." },
  { id: "yetwar", name: "Yellow-throated Warbler", sci: "Setophaga dominica", tier: 'common', when: "Year-round", where: "Pines, palms and live oaks with moss." },
  { id: "prawar", name: "Prairie Warbler", sci: "Setophaga discolor", tier: 'common', when: "Year-round", where: "Scrub, young pines and mangroves." },
  { id: "sumtan", name: "Summer Tanager", sci: "Piranga rubra", tier: 'uncommon', sexes: true, when: "Spring to fall", where: "Open oak and pine woods. Males are all red." },
  { id: "scatan", name: "Scarlet Tanager", sci: "Piranga olivacea", tier: 'uncommon', sexes: true, when: "Spring and fall", where: "Woods during migration." },
  { id: 'norcar', name: 'Northern Cardinal', sci: 'Cardinalis cardinalis', tier: 'common', sexes: true, when: 'Year-round', where: 'Woodland edges, thickets and backyards across Florida.' },
  { id: "robgro", name: "Rose-breasted Grosbeak", sci: "Pheucticus ludovicianus", tier: 'uncommon', sexes: true, when: "Spring and fall", where: "Woods and feeders during migration." },
  { id: "blugrb", name: "Blue Grosbeak", sci: "Passerina caerulea", tier: 'uncommon', sexes: true, when: "Spring to fall", where: "Brushy fields and farm edges." },
  { id: "indbun", name: "Indigo Bunting", sci: "Passerina cyanea", tier: 'common', sexes: true, when: "Spring and fall, winter in the south", where: "Weedy fields and feeders." },
  { id: 'paibun', name: 'Painted Bunting', sci: 'Passerina ciris', tier: 'rare', sexes: true, when: 'Winter in central and south Florida', where: 'Brushy edges and seed feeders; some nest in northeast Florida in summer.' }
];

// Plain-English family sections for the Dex, in field-guide order (first species of each).
const GROUP_STARTS = [
  ['blbwhd', 'Ducks and geese'], ['wiltur', 'Turkey and quail'], ['piegre', 'Grebes'],
  ['rocpig', 'Pigeons and doves'], ['smbani', 'Cuckoos'], ['comnig', 'Nightjars, swifts and hummingbirds'],
  ['clarai', 'Rails, cranes and Limpkin'], ['bknsti', 'Shorebirds'], ['laugul', 'Gulls, terns and skimmers'],
  ['comloo', 'Loons, seabirds and pelicans'], ['amebit', 'Herons and egrets'], ['whiibi', 'Ibises, storks and flamingos'],
  ['blkvul', 'Vultures, hawks and eagles'], ['barowl', 'Owls'], ['belkin', 'Kingfishers'], ['rehwoo', 'Woodpeckers'],
  ['crecar', 'Falcons and caracaras'], ['monpar', 'Parakeets'], ['easpho', 'Flycatchers'], ['whevir', 'Vireos and shrikes'],
  ['fiscro', 'Crows and jays'], ['carchi', 'Chickadees and titmice'], ['purmar', 'Swallows'],
  ['ruckin', 'Kinglets, wrens and other small songbirds'], ['grycat', 'Mockingbirds and thrashers'],
  ['eursta', 'Starlings and mynas'], ['easblu', 'Bluebirds and thrushes'], ['cedwax', 'Waxwings'],
  ['houspa', 'Finches and House Sparrow'], ['chispa', 'Sparrows and towhees'], ['boboli', 'Blackbirds and orioles'],
  ['ovenbi', 'Warblers'], ['sumtan', 'Tanagers, cardinals and buntings']
];
// Each bird remembers its Florida details; North Carolina's come from nc.js. Birds only in
// North Carolina's book are slotted into field-guide order.
MASTER.forEach((s) => { s.fl = { tier: s.tier, when: s.when, where: s.where }; });
for (const [after, sp] of NC_NEW) {
  const before = after.startsWith('before:');
  const ref = before ? after.slice(7) : after;
  const i = MASTER.findIndex((x) => x.id === ref);
  sp.nc = { tier: sp.tier, when: sp.when, where: sp.where };
  MASTER.splice(before ? i : i + 1, 0, sp);
  const g = GROUP_STARTS.find((x) => x[0] === ref);
  if (before && g) g[0] = sp.id;
}
{
  const m = Object.fromEntries(MASTER.map((x) => [x.id, x]));
  for (const [id, [tier, when, where]] of Object.entries(NC)) if (m[id]) m[id].nc = { tier, when, where };
}
// Birds first added for North Carolina that Florida's book has too (checked against the
// checklist in Santi's Florida field guide).
{
  const FL_ALSO = {
    purfin: ['rare', 'Winter, some years', 'Feeders and woods in north Florida and the Panhandle, mainly in winters when many come south.']
  };
  for (const [id, [tier, when, where]] of Object.entries(FL_ALSO)) {
    const s = MASTER.find((x) => x.id === id);
    if (s) s.fl = { tier, when, where };
  }
}
// Hard-to-find birds that aren't in Santi's Florida field guide, left out of Florida's book
// (2026-12-19). Birds North Carolina's book also has stay there.
{
  const FL_DROP = ['fuwhdu', 'snogoo', 'antnig', 'kinrai', 'lobcur', 'amewoo', 'brnnod', 'sooter', 'brnboo',
    'amebit', 'brwhaw', 'swahaw', 'sctfly', 'gockin', 'swathr', 'daejun', 'bacspa'];
  for (const s of MASTER) if (FL_DROP.includes(s.id)) delete s.fl;
  for (let i = MASTER.length - 1; i >= 0; i--) if (!MASTER[i].fl && !MASTER[i].nc) MASTER.splice(i, 1);
}
{
  const starts = Object.fromEntries(GROUP_STARTS);
  let g = '';
  MASTER.forEach((s) => { if (starts[s.id]) g = starts[s.id]; s.group = g; });
}

// Full card-back facts. Only the Great Blue Heron has these so far; the rest arrive with
// the real species data. Sources: Cornell Lab All About Birds, IUCN Red List.
const FACTS = {
  grbher: {
    stats: [['4 ft', 'tall'], ['6 ft', 'wingspan'], ['5 lb', 'weight']],
    range: 'statewide',
    rows: [
      ['Lives in', 'Marshes, lakes and coasts'],
      ['In Florida', 'All year, statewide'],
      ['Status', 'Least Concern']
    ]
  }
};
for (const [id, f] of Object.entries(FACTS)) { const sp = MASTER.find((x) => x.id === id); if (sp) sp.facts = f; }

// The books with birds in them, and the state each code stands for.
export const BOOKS = { FL: 'Florida', NC: 'North Carolina' };
const KEY = { FL: 'fl', NC: 'nc' };
export const inBook = (s, st) => !!s[KEY[st]];

// A bird as it appears in one state's book: that state's rarity, season and where to look.
const views = {};
export function viewIn(id, st = 'FL') {
  const k = id + ':' + st;
  if (views[k]) return views[k];
  const base = MASTER.find((x) => x.id === id);
  if (!base) return null;
  const d = base[KEY[st]] || base.fl || base.nc;
  const v = { ...base, ...d, state: base[KEY[st]] ? st : (base.fl ? 'FL' : 'NC') };
  if (base.facts && v.state !== 'FL') {
    v.facts = { ...base.facts, range: null, rows: base.facts.rows.map((r) => (r[0] === 'In Florida' ? ['In ' + BOOKS[v.state], d.when] : r)) };
  }
  return (views[k] = v);
}
export function listFor(st) {
  return MASTER.filter((s) => inBook(s, st)).map((s, i) => Object.assign(viewIn(s.id, st), { num: i + 1 }));
}

// SPECIES is the open book's list (numbered 1..N); byId finds any bird, shown as in the open book when it's there.
export const SPECIES = [];
export const byId = {};
export let currentBook = 'FL';
export function setBook(st) {
  currentBook = st;
  SPECIES.length = 0;
  SPECIES.push(...listFor(st));
  for (const s of MASTER) byId[s.id] = viewIn(s.id, inBook(s, st) ? st : (s.fl ? 'FL' : 'NC'));
}
setBook('FL');

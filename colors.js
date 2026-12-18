// Main field-guide colors for each bird (adult, either sex), used by the color filter in the search sheet.
// r red, o orange, y yellow, g green, b blue, n brown, a gray, k black, w white, p pink.
export const COLOR_NAMES = [['r', 'Red', '#D93A2B'], ['o', 'Orange', '#E98A2E'], ['y', 'Yellow', '#F2CF2C'], ['g', 'Green', '#4E9A45'], ['b', 'Blue', '#3F72D9'],
  ['n', 'Brown', '#8A6440'], ['a', 'Gray', '#9A9CA1'], ['k', 'Black', '#1C1D20'], ['w', 'White', '#FFFFFF'], ['p', 'Pink', '#E7A3B8']];
const C = `blbwhd nkp fuwhdu nk snogoo wk cangoo nkw tunswa wk egygoo nwp muscdu kwr wooduc gnwr bwteal nab norsho gnwo gadwal an amewig anwg
motduc n mallar gna ambduc nk norpin naw gnwtea anng canvas rnw redhea rak rinduc kwa gresca kwa lessca kwa sursco kow blksco ko lotduc wkn
buffle kw comgol kw hoomer knw commer wgr rebmer anr rudduc nbw wiltur nk rufgro n norbob nwk piegre n horgre kwr rocpig ag whcpig aw eucdov a
whwdov nw cogdov n moudov n smbani k yebcuc nw bkbcuc nw mancuc nw comnig nw antnig nw chwwid n eawpwi n chiswi a rthhum gwr clarai na kinrai on
virrai on sora nak comgal kr amecoo kw purgal bgr limpki nw sancra ar whocra wkr bknsti kwp ameavo okw amoyst kwo bkbplo kwa killde nwo semplo nwo
pipplo wo wilplo nw snoplo w whimbr n lobcur n margod n rudtur okw redkno o sander w dunlin ank pursan a leasan n wessan n shbdow no sesand n
pecsan n stisan n wilsni n amewoo n sposan nw solsan n greyel a lesyel a willet a laugul akwr bongul awk ribgul aw hergul awp lbbgul kw
gbbgul kw brnnod n sooter kw leater wk gubter wk caster wr blkter ka comter wko blkski kwo forter wo royter wo santer wk retloo ar comloo kw
norgan wk magfri kr brnboo nw anhing k doccor ko amwpel wo brnpel nw amebit n leabit n grbher ab greegr w snoegr w libher b triher ba redegr w
categr wo grnher gn bcnher ak ycnher a whiibi wr gloibi n rosspo p woosto wk amefla p blkvul k turvul kr osprey nw swtkit kw snakit k miskit a
norhar aw shshaw ao coohaw ao baleag nw reshaw no brwhaw n swahaw nw shthaw nw rethaw nw barowl w easowl an grhowl n burowl n brdowl n nswowl n
belkin bw rehwoo rwk rebwoo rkw yebsap kwy dowwoo kw haiwoo kw recwoo kw norfli nky pilwoo kr crecar knr amekes onb merlin n perfal ak monpar g
nanpar gk easpho a grcfly y eawpew a acafly g leafly a grakin a easkin kw weskin ya sctfly ap whevir gy ytvire gy buhvir bgw reevir g bkwvir g
logshr ak fiscro k amecro k comrav k blujay bw flsjay ba carchi ak tuftit a purmar b treswa bw barswa bo cliswa no nrwswa n ruckin g gockin go
bhnuth n rebnut ob whbnut abw brncre n buggna ab houwre n winwre n marwre n carwre n grycat a brnthr n normoc a eursta kg commyn ny easblu bo
veery n herthr n swathr n woothr n amerob ok cedwax ny houspa n houfin rn purfin p pinsis ny redcro r amegol yk chispa n fiespa n foxspa n
daejun a whcspa nw whtspa nw bacspa n flgspa n savspa n graspa n salspa no seaspa n sonspa n swaspa n eastow kon boboli ky easmea yk orcori o
balori o yebcha y spbori o rewbla kr bnhcow k rusbla k comgra k botgra k ovenbi o woewar n louwat n norwat n gowwar ay bawwar kw prowar y
swawar n kenwar y comyel yk hoowar yk amered ko camwar y cerwar b norpar by magwar yka bkbwar o yelwar y chswar y bkpwar kw btbwar b palwar y
pinwar y yerwar yakw yetwar yakw prawar y btnwar yg canwar ya sumtan r scatan r norcar r robgro rk blugrb b indbun b paibun brg`;
export const COLORS = {};
const parts = C.split(/\s+/);
for (let i = 0; i < parts.length; i += 2) COLORS[parts[i]] = parts[i + 1];

// On-device bird ID. Model: Google AIY "Birds V1" image classifier (Apache-2.0), 964 species,
// run with MediaPipe Tasks Vision (Apache-2.0). Everything runs on the phone; no account or server.
// LABEL maps the model's output index to a Fieldex species id (277 of our birds are covered).
const LABEL = {"1":"limpki","3":"blujay","7":"ameavo","11":"sancra","12":"norwat","13":"grbher","14":"sora","15":"mallar","18":"leafly","23":"virrai","25":"botgra","36":"daejun","38":"easkin","39":"sctfly","41":"weskin","46":"amecoo","51":"gbbgul","53":"ambduc","55":"easpho","62":"gnwtea","68":"norcar","70":"piegre","71":"swaspa","72":"wiltur","79":"fiespa","81":"foxspa","82":"amefla","87":"ytvire","88":"reevir","91":"whtspa","117":"clarai","121":"eastow","122":"muscdu","130":"dowwoo","131":"norbob","133":"haiwoo","134":"sesand","136":"gresca","138":"easmea","140":"lessca","143":"brnpel","147":"comgra","150":"pilwoo","151":"blugrb","153":"comyel","159":"gowwar","161":"yerwar","167":"daejun","170":"sumtan","171":"scatan","179":"savspa","182":"rebwoo","185":"norfli","189":"burowl","193":"daejun","197":"graspa","198":"seaspa","199":"bkbcuc","200":"mancuc","201":"yebcuc","209":"paibun","213":"yebcha","221":"robgro","228":"bawwar","234":"daejun","237":"bnhcow","241":"redcro","249":"boboli","250":"osprey","254":"norhar","258":"ruckin","261":"gockin","268":"grakin","269":"blkter","277":"prowar","291":"belkin","301":"monpar","302":"eucdov","304":"leabit","307":"rocpig","308":"hoowar","309":"cerwar","312":"whcpig","315":"prawar","316":"comnig","320":"houfin","321":"purfin","324":"brnthr","332":"easowl","335":"btbwar","337":"crecar","338":"cogdov","344":"smbani","345":"easblu","347":"grhowl","349":"purmar","350":"yerwar","352":"barswa","359":"whiibi","360":"gloibi","362":"comrav","363":"nrwswa","366":"brnboo","372":"redkno","375":"wiltur","376":"wessan","377":"pursan","378":"dunlin","380":"pecsan","381":"shbdow","387":"greyel","388":"lesyel","390":"whimbr","397":"amewoo","398":"rudtur","403":"margod","407":"nswowl","411":"buggna","412":"chispa","414":"indbun","430":"horgre","435":"doccor","440":"amwpel","441":"moudov","450":"ribgul","452":"whwdov","453":"lbbgul","468":"comter","469":"forter","477":"blkski","484":"amerob","492":"rusbla","496":"comloo","497":"retloo","499":"magfri","504":"perfal","506":"amekes","507":"brdowl","508":"merlin","511":"swathr","513":"herthr","514":"veery","520":"woosto","524":"turvul","528":"blkvul","531":"bkbplo","534":"killde","535":"wilplo","536":"pipplo","542":"bknsti","560":"libher","561":"triher","562":"snoegr","568":"grbher","569":"bcnher","572":"ycnher","574":"categr","575":"grnher","576":"purgal","577":"amebit","583":"woothr","585":"shshaw","588":"redegr","589":"comgol","590":"brnnod","591":"sposan","594":"whocra","602":"rosspo","603":"shthaw","604":"greegr","605":"swahaw","607":"reshaw","608":"rethaw","609":"snoplo","611":"willet","613":"wilsni","615":"bongul","619":"laugul","621":"sooter","622":"leater","623":"caster","624":"royter","627":"egygoo","630":"baleag","635":"rufgro","637":"snakit","642":"semplo","645":"miskit","648":"tuftit","650":"sonspa","653":"brncre","658":"carchi","666":"yebsap","667":"cliswa","669":"winwre","671":"houspa","680":"blksco","687":"rthhum","690":"amered","693":"whcspa","694":"rewbla","701":"kenwar","702":"camwar","703":"norpar","704":"magwar","706":"bkbwar","707":"yelwar","708":"bkpwar","709":"palwar","710":"pinwar","711":"yerwar","712":"yetwar","719":"btnwar","720":"canwar","722":"flsjay","723":"rehwoo","726":"pinsis","730":"amegol","733":"treswa","736":"amoyst","738":"coohaw","739":"buhvir","748":"barswa","751":"norfli","764":"norhar","765":"greegr","766":"grcfly","770":"chiswi","771":"chswar","772":"logshr","773":"anhing","774":"commyn","777":"rebnut","779":"bhnuth","781":"eursta","782":"ovenbi","784":"whevir","786":"sander","788":"comgal","789":"stisan","793":"brwhaw","795":"orcori","796":"leasan","797":"grycat","801":"norfli","806":"solsan","807":"whbnut","809":"blbwhd","811":"fuwhdu","816":"tunswa","818":"balori","819":"mallar","820":"norpin","821":"gnwtea","823":"motduc","824":"bwteal","825":"gadwal","826":"norsho","829":"amewig","830":"buffle","831":"rebmer","832":"commer","840":"gubter","842":"sursco","843":"rinduc","846":"lobcur","847":"snogoo","849":"cangoo","852":"redhea","853":"wooduc","854":"hoomer","856":"nanpar","858":"muscdu","862":"canvas","867":"amecro","868":"lotduc","870":"santer","873":"wiltur","875":"swtkit","884":"willet","888":"woewar","890":"normoc","894":"cedwax","906":"brnpel","909":"carwre","911":"mallar","912":"houwre","913":"reshaw","920":"hergul","921":"louwat","927":"norgan","928":"brnpel","930":"rudduc","941":"eawpew","944":"hergul","948":"marwre","949":"barowl","952":"fiscro","958":"rocpig"};
let classifier = null;
async function load() {
  if (classifier) return classifier;
  const { FilesetResolver, ImageClassifier } = await import('./vendor/mediapipe/vision_bundle.mjs');
  const files = await FilesetResolver.forVisionTasks(new URL('vendor/mediapipe/wasm', location.href).href);
  classifier = await ImageClassifier.createFromOptions(files, {
    baseOptions: { modelAssetPath: new URL('models/birds_V1.tflite', location.href).href },
    runningMode: 'IMAGE', maxResults: -1
  });
  return classifier;
}
export function warmUpBirdId() { return load().catch(() => null); }
// Returns [{ id, score }] for birds in the given list, best first. score is 0 to 1.
export async function identifyOnDevice(blob, allowedIds) {
  const c = await load();
  const bmp = await createImageBitmap(blob);
  const res = c.classify(bmp);
  bmp.close && bmp.close();
  const sums = {};
  for (const cat of res.classifications[0].categories) {
    const id = LABEL[cat.index];
    if (!id || !allowedIds.has(id)) continue;
    sums[id] = (sums[id] || 0) + cat.score;
  }
  return Object.entries(sums).map(([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score);
}

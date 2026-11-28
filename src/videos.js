// Official music videos on YouTube, per band (and per soloist).
// Every id was checked against YouTube (official channel + title) when added.
// To add a video: copy the part after "v=" in the YouTube link, e.g.
// https://www.youtube.com/watch?v=gdZLi9oWNZg  →  'gdZLi9oWNZg'
import { GROUPS } from './data.js';

export const VIDEOS = {
  bts: [['gdZLi9oWNZg', 'Dynamite'], ['WMweEpGlu_U', 'Butter'], ['7C2z4GqqS5E', 'FAKE LOVE']],
  bp: [['ioNng23DkIM', 'How You Like That'], ['IHNzOHi8sJs', 'DDU-DU DDU-DU'], ['2S24-y0Ij3Y', 'Kill This Love']],
  skz: [['TQTlCHxyuu8', "God's Menu"], ['OvioeS1ZZ7o', 'MANIAC'], ['EaswWiwMVs8', 'Thunderous']],
  twice: [['kOHB85vDuow', 'FANCY'], ['ePpPVE-GGJw', 'TT'], ['mH0_XpSHkZo', 'MORE & MORE']],
  aespa: [['phuiiNCxRMg', 'Supernova'], ['4TWR90KJl84', 'Next Level'], ['jWQx2f-CErU', 'Whiplash'], ['ZeerrnuLi5E', 'Black Mamba']],
  ive: [['Y8JFxS1HlDo', 'LOVE DIVE'], ['6ZUIwj3FgUY', 'I AM'], ['F0B7HDiY-10', 'After LIKE']],
  enh: [['wXFLzODIdUI', 'Bite Me'], ['rDolt3jJRsM', 'No Doubt']],
  svt: [['zSQ48zyWZrY', 'God of Music'], ['gRnuFC4Ualw', 'HOT'], ['J-wFp43XOrA', 'VERY NICE']],
  cortis: [['e2OpbOv_JiQ', 'What You Want'], ['42wfEs7oIP8', 'FaSHioN'], ['U6BDbXIah-Y', 'REDRED']],
  illit: [['Vk5-c_v4gMU', 'Magnetic'], ['UCmgGZbfjmk', 'Lucky Girl Syndrome'], ['bMhDJ0S0OBA', "It's Me"]],
  lsf: [['pyf8cbqyfPs', 'ANTIFRAGILE'], ['UBURTj20HXI', 'UNFORGIVEN'], ['n6B5gQXlB-0', 'CRAZY']],
  txt: [['P9tKTxbgdkk', 'Sugar Rush Ride'], ['d5bbqKYu51w', '0X1=LOVESONG'], ['DiHUEWBRQEI', 'Deja Vu']],
  ateez: [['2HcVZm_4qAI', 'Guerrilla'], ['U0G5OA6ZH5w', 'BOUNCY'], ['5OflOlcHLb8', 'Ice On My Teeth']],
  idle: [['7HDeem-JaSY', 'Queencard'], ['Jh4QFaPmdss', 'TOMBOY'], ['fCO7f0SmrDc', 'Nxde']],
  bm: [['2wA_b6YHjqQ', 'SHEESH'], ['Zp-Jhuhq0bQ', 'DRIP'], ['naoGk-Zjc1s', 'SUGAR HONEY ICE TEA']],
  nct127: [['2OvyA2__Eas', 'Kick It'], ['WkuHLzMMTZM', 'Cherry Bomb']],
  nctdream: [['PkKnp4SdE-w', 'Hot Sauce'], ['zuoSn3ObMz4', 'Candy'], ['QPUjV7epJqE', 'Hello Future']],
  exo: [['pSudEWBAYRE', 'Love Shot'], ['I3dezFzsNss', 'Growl'], ['KSH-FVVtTf0', 'Monster']],
  rv: [['uR8Mrt1IpXg', 'Psycho'], ['WyiIGEHQP8o', 'Red Flavor'], ['J_CFBjAyPWE', 'Bad Boy']],
  itzy: [['fE2h3lGlOsk', 'WANNABE'], ['pNfTK39k55U', 'DALLA DALLA'], ['wTowEKjDGkU', 'Not Shy']],
  nmixx: [['3GWscde8rM8', 'O.O'], ['7UecFm_bSTU', 'DASH'], ['EmeW6li6bbo', 'Blue Valentine']],
  zb1: [['trzeUClQIIg', 'In Bloom'], ['AZoZbtI67Yk', 'CRUSH'], ['7QGRDC7ngpE', 'TOP 5']],
  meovv: [['jpLHg-AsQV0', 'MEOW'], ['sL0pCS6K9bc', 'HANDS UP'], ['aHM2RKeMaeM', 'DDI RO RI'], ['8aKR2Ho--5k', 'GO HARD'], ['hlULtigNNao', 'BURNING UP']],
  h2h: [['kxUA2wwYiME', 'The Chase'], ['n7kFRxFIPrI', 'STYLE'], ['F7sGJVUrkjQ', 'RUDE!'], ['Ur7aK4FvK-U', 'FOCUS'], ['gNUMxMuxH20', 'Moonride'], ['lu9GinsuyUQ', 'Next Chapter']],
  tuide: [['46h0LvDHgIs', 'SUN KISS'], ['iXVZBFIQxlU', 'SUN KISS (Debut Showcase)']],
  kiiikiii: [['hAEfi_SKTEU', 'I DO ME'], ['hnCd1RyTaOA', 'BTG'], ['UsbRoaH6y-Q', 'Pop Off Pop Off'], ['zhHB4dZTChw', '404 (New Era)'], ['u5wMLWs6LSs', 'DANCING ALONE'], ['8NpCghW0Hkw', 'GROUNDWORK'], ['UAdxlj4Cgjw', 'DEBUT SONG']],
  treasure: [['ZJaKdBBzUYk', 'JIKJIN'], ['gxeyC1cPJsA', 'BONA BONA'], ['aPd9exmH17o', 'HELLO']],
  // Soloists: key is the member key of the solo group (solo-<index>)
  'solo-0': [['jeqdYqsrsA0', 'Good Day'], ['D1PvIWdJ8xo', 'Blueming'], ['42Gtm4-Ax2U', 'Twenty-three']],
  'solo-1': [['9bZkp7q19f0', 'GANGNAM STYLE']],
  'solo-2': [['AbZH7XWDW_k', 'INVU']],
  'solo-3': [['rcEyUNeZqmY', 'MOVE'], ['sQg4VCB3bYw', 'Advice']],
  'solo-4': [['ur0hCdne2-s', 'Gashina']],
  'solo-5': [['UuV2BmJ1p_I', 'Any song']]
};

// One entry per band and per soloist (the 29 artists on the site)
export const ARTISTS = GROUPS.flatMap((g) => (g.solo
  ? g.m.map((name, i) => ({ key: `${g.id}-${i}`, gid: g.id, name, dot: g.dot, solo: true }))
  : [{ key: g.id, gid: g.id, name: g.name, dot: g.dot }]));

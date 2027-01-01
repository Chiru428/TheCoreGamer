import type { ReactNode } from 'react';
import './pixel-scenes.css';

// Original pixel-art scenes for the game tab empty states. Each character in a
// sprite is one pixel; its colour comes from the matching px- class in pixel-scenes.css,
// which the import above loads.

function Sprite({ x, y, rows }: { x: number; y: number; rows: string[] }) {
  return (
    <>
      {rows.flatMap((row, dy) =>
        // Merge horizontal runs of one colour into a single rect.
        Array.from(row.matchAll(/([^.])\1*/g), (run) => (
          <rect key={`${dy}-${run.index}`} x={x + run.index} y={y + dy} width={run[0].length} height={1} className={`px-${run[1]}`} />
        )),
      )}
    </>
  );
}

function Box({ x, y, w, h, c, className = '' }: { x: number; y: number; w: number; h: number; c: string; className?: string }) {
  return <rect x={x} y={y} width={w} height={h} className={`px-${c} ${className}`} />;
}

const BOT = [
  '......gg......',
  '......dd......',
  '..gggggggggg..',
  '.gggggggggggg.',
  '.ggkkkkkkkkgg.',
  '.ggkkkkkkkkgg.',
  '.ggkkkkkkkkgg.',
  '.ggkkkkkkkkgg.',
  '.gggggggggggg.',
  '..dddddddddd..',
  '....dddddd....',
  '..gggggggggg..',
  '.d.ggggwggg.d.',
  '.d.gggwwwgg.d.',
  '...ggggwggg...',
  '...dd....dd...',
  '..ddd....ddd..',
];

/** The mascot. 14×17 pixels, so feet rest on y + 17. */
export function Bot({ x, y, asleep = false }: { x: number; y: number; asleep?: boolean }) {
  return (
    <g>
      <Sprite x={x} y={y} rows={BOT} />
      {asleep ? (
        <>
          <Box x={x + 4} y={y + 6} w={2} h={1} c="g" />
          <Box x={x + 8} y={y + 6} w={2} h={1} c="g" />
        </>
      ) : (
        <g className="px-blink">
          <Box x={x + 4} y={y + 5} w={2} h={2} c="g" />
          <Box x={x + 8} y={y + 5} w={2} h={2} c="g" />
        </g>
      )}
    </g>
  );
}

const Z = ['llll', '..l.', '.l..', 'llll'];

// Asleep at the desk with a blank page.
function ReviewScene() {
  return (
    <>
      <Bot x={30} y={23} asleep />
      {/* desk */}
      <Box x={20} y={36} w={56} h={3} c="n" />
      <Box x={23} y={39} w={3} h={13} c="n" />
      <Box x={70} y={39} w={3} h={13} c="n" />
      {/* blank page, pencil, mug */}
      <Box x={47} y={34} w={12} h={2} c="w" />
      <Sprite x={60} y={35} rows={['yyyyyyor']} />
      <Sprite x={68} y={31} rows={['lllll.', 'lrrrll', 'lrrrll', 'lrrrl.', '.lll..']} />
      <g className="px-steam">
        <Sprite x={69} y={26} rows={['l..', '.l.', 'l..', '.l.']} />
      </g>
      <g className="px-rise"><Sprite x={46} y={19} rows={Z} /></g>
      <g className={`px-rise px-delay1`}><Sprite x={52} y={13} rows={Z} /></g>
      <g className={`px-rise px-delay2`}><Sprite x={58} y={7} rows={Z} /></g>
    </>
  );
}

const FLAME = [
  '.....o....',
  '....oo....',
  '...ooo.o..',
  '..oooooo..',
  '..ooyyoo..',
  '.ooyyyyoo.',
  '.oyywwyyo.',
  '.oyywwyyo.',
  '..oyyyyo..',
];
const SEAT = ['nnnnnnnnnn', 'nsnnnnnnsn', '.nnnnnnnn.'];

// Campfire with seats waiting.
function CommunityScene() {
  return (
    <>
      <Sprite x={10} y={5} rows={['.y.', 'yyy', '.y.']} />
      <Sprite x={80} y={10} rows={['.y.', 'yyy', '.y.']} />
      <Box x={24} y={14} w={1} h={1} c="l" className="px-twinkle" />
      <Box x={68} y={6} w={1} h={1} c="l" className={`px-twinkle px-delay1`} />
      <circle cx={48} cy={45} r={15} className="px-glow" />
      <Bot x={14} y={32} />
      <g className="px-flicker"><Sprite x={43} y={39} rows={FLAME} /></g>
      <Sprite x={41} y={48} rows={['nn..........nn', '.nnnn....nnnn.', '....nnnnnn....', '.nnnn....nnnn.']} />
      <Box x={46} y={34} w={1} h={1} c="o" className="px-spark" />
      <Box x={50} y={32} w={1} h={1} c="y" className={`px-spark px-delay1`} />
      <Sprite x={62} y={49} rows={SEAT} />
      <Sprite x={76} y={49} rows={SEAT} />
    </>
  );
}

// Old TV full of static.
function ArticlesScene() {
  const noise = Array.from({ length: 90 }, (_, i) => i);
  return (
    <>
      <Sprite x={48} y={8} rows={['l...........l', '.l.........l.', '..l.......l..', '...l.....l...', '....l...l....', '.....l.l.....']} />
      <Box x={38} y={14} w={36} h={30} c="n" />
      <Box x={41} y={17} w={24} h={22} c="k" />
      {[0, 1].map((frame) => (
        <g key={frame} className={frame ? 'px-frameB' : 'px-frameA'}>
          {noise.map((i) => (
            <Box
              key={i}
              x={41 + ((i * 7 + frame * 5) % 23)}
              y={17 + ((i * 13 + frame * 11 + Math.floor(i / 9)) % 22)}
              w={i % 4 === 0 ? 2 : 1}
              h={1}
              c={i % 3 === 0 ? 'w' : 's'}
            />
          ))}
        </g>
      ))}
      <Box x={68} y={19} w={3} h={3} c="y" />
      <Box x={68} y={25} w={3} h={3} c="s" />
      <Box x={68} y={33} w={3} h={1} c="k" />
      <Box x={68} y={35} w={3} h={1} c="k" />
      <Box x={42} y={44} w={3} h={8} c="n" />
      <Box x={67} y={44} w={3} h={8} c="n" />
      {/* one arm raised to fiddle with the antenna */}
      <g className="px-bob">
        <Bot x={18} y={35} />
        <Sprite x={30} y={29} rows={['.......dd', '......d..', '.....d...', '....d....', '...d.....', '..d......', '.d.......', 'd........']} />
      </g>
    </>
  );
}

// Blank canvas, loaded brush.
function ArtworkScene() {
  return (
    <>
      <Sprite x={46} y={38} rows={['...n', '..n.', '..n.', '..n.', '.n..', '.n..', '.n..', 'n...', 'n...', 'n...', 'n...', 'n...', 'n...', 'n...']} />
      <Sprite x={70} y={38} rows={['n...', '.n..', '.n..', '.n..', '..n.', '..n.', '..n.', '...n', '...n', '...n', '...n', '...n', '...n', '...n']} />
      <Box x={59} y={4} w={2} h={5} c="n" />
      <Box x={44} y={8} w={32} h={28} c="n" />
      <Box x={46} y={10} w={28} h={24} c="w" />
      <Box x={42} y={36} w={36} h={2} c="n" />
      <Box x={52} y={16} w={2} h={1} c="g" className="px-dab" />
      <Bot x={22} y={35} />
      {/* brush */}
      <Sprite x={35} y={38} rows={['.......gg', '......ggg', '.....ss..', '....n....', '...n.....', '..n......', '.n.......', 'n........']} />
      <Box x={43} y={42} w={1} h={2} c="g" className="px-drip" />
      {/* paint tins */}
      <Sprite x={8} y={47} rows={['rrrrr', 'sssss', 'sssss', 'sssss', 'sssss']} />
      <Sprite x={15} y={49} rows={['bbbbb', 'sssss', 'sssss']} />
    </>
  );
}

// Camera out, nothing shot yet.
function ScreenshotsScene() {
  return (
    <>
      <Bot x={28} y={35} />
      <Sprite
        x={42}
        y={37}
        rows={['..ssss.......', 'sssssssssssys', 'sssskkkkkssss', 'ssskkbbbkksss', 'ssskbbwbbksss', 'ssskkbbbkksss', 'sssskkkkkssss', 'sssssssssssss']}
      />
      <g className="px-flash">
        <Sprite x={55} y={25} rows={['.....w.....', '.....w.....', '..w..w..w..', '...w...w...', '....www....', 'wwwwwwwwwww', '....www....', '...w...w...', '..w..w..w..', '.....w.....', '.....w.....']} />
      </g>
      {/* an empty frame on the wall */}
      <Box x={64} y={8} w={22} h={16} c="s" />
      <Box x={66} y={10} w={18} h={12} c="k" />
      <Sprite x={72} y={13} rows={['.lll.', 'l...l', '...l.', '..l..', '.....', '..l..']} />
    </>
  );
}

// A chest with only a moth inside.
function DlcScene() {
  return (
    <>
      <Bot x={20} y={35} />
      {/* open lid */}
      <Sprite x={46} y={23} rows={['..nnnnnnnnnnnnnnnnnnnn..', '.nnnnnnnnnnnnnnnnnnnnnn.', 'nnyynnnnnnnnnnnnnnnnyynn', 'nnyynnnnnnnnnnnnnnnnyynn', 'nnyynnnnnnnnnnnnnnnnyynn', 'yyyyyyyyyyyyyyyyyyyyyyyy']} />
      <Box x={47} y={29} w={22} h={9} c="k" />
      {/* body */}
      <Box x={46} y={38} w={24} h={14} c="n" />
      <Box x={46} y={38} w={24} h={2} c="y" />
      <Box x={48} y={40} w={2} h={12} c="y" />
      <Box x={66} y={40} w={2} h={12} c="y" />
      <Sprite x={55} y={39} rows={['yyyyyy', 'yykkyy', 'yykkyy', 'yyyyyy']} />
      <g className="px-moth">
        <g className="px-frameA"><Sprite x={58} y={30} rows={['ll...ll', 'lllslll', '.llsll.', '...s...']} /></g>
        <g className="px-frameB"><Sprite x={58} y={30} rows={['.......', '.llsll.', '.llsll.', '...s...']} /></g>
      </g>
    </>
  );
}

// Shopkeeper behind bare shelves.
function PricesScene() {
  return (
    <>
      {/* awning */}
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          <Box x={18 + i * 6} y={4} w={6} h={6} c={i % 2 ? 'w' : 'r'} />
          <Box x={19 + i * 6} y={10} w={4} h={2} c={i % 2 ? 'w' : 'r'} />
        </g>
      ))}
      <Box x={20} y={12} w={2} h={28} c="n" />
      <Box x={74} y={12} w={2} h={28} c="n" />
      {/* bare shelves and a lone cobweb */}
      <Box x={22} y={22} w={16} h={1} c="n" />
      <Box x={58} y={22} w={16} h={1} c="n" />
      <Sprite x={67} y={12} rows={['lllllll', '.l..l.l', '..lll.l', '.....ll', '......l']} />
      <Bot x={41} y={23} />
      {/* counter */}
      <Box x={16} y={38} w={64} h={3} c="y" />
      <Box x={19} y={41} w={58} h={11} c="n" />
      <g className="px-swing">
        <Box x={28} y={41} w={1} h={2} c="l" />
        <Box x={39} y={41} w={1} h={2} c="l" />
        <Box x={24} y={43} w={20} h={7} c="w" />
        {/* a row of dashes where the price should be */}
        <Box x={27} y={46} w={3} h={1} c="k" />
        <Box x={32} y={46} w={3} h={1} c="k" />
        <Box x={37} y={46} w={3} h={1} c="k" />
      </g>
    </>
  );
}

// Claw machine grabbing at nothing.
function SimilarScene() {
  return (
    <>
      <Box x={40} y={2} w={36} h={50} c="d" />
      <Box x={43} y={5} w={30} h={30} c="k" />
      <Box x={43} y={7} w={30} h={1} c="s" />
      <g className="px-claw">
        <Box x={52} y={8} w={1} h={8} c="l" />
        <Sprite x={49} y={16} rows={['..lll..', '.ll.ll.', 'll...ll', 'l.....l', '.l...l.']} />
      </g>
      <Box x={46} y={39} w={2} h={5} c="s" />
      <Box x={45} y={37} w={4} h={3} c="r" />
      <Box x={55} y={40} w={4} h={2} c="y" />
      <Box x={62} y={38} w={8} h={10} c="k" />
      <Bot x={24} y={35} />
      {/* arm reaching for the joystick */}
      <Sprite x={36} y={44} rows={['.......dd', '....ddd..', 'dddd.....']} />
    </>
  );
}

// Holding the map upside down.
function NotFoundScene() {
  return (
    <>
      {/* signpost pointing both ways */}
      <Box x={61} y={20} w={3} h={32} c="n" />
      <Sprite x={54} y={20} rows={['..nnnnnnnnnnnnnn', '.nnnwwnnwwnnnnnn', 'nnnnnnnnnnnnnnnn', '.nnnnnnnnnnnnnnn', '..nnnnnnnnnnnnnn']} />
      <Sprite x={56} y={28} rows={['nnnnnnnnnnnnnn..', 'nnnwwnnwwnnnnnn.', 'nnnnnnnnnnnnnnnn', 'nnnnnnnnnnnnnnn.', 'nnnnnnnnnnnnnn..']} />
      <g className="px-rise">
        <Sprite x={30} y={20} rows={['.yyy.', 'y...y', '...y.', '..y..', '.....', '..y..']} />
      </g>
      <Bot x={26} y={35} />
      <g className="px-swing">
        <Box x={39} y={38} w={18} h={11} c="w" />
        <Sprite x={41} y={40} rows={['..r...........', '.rrr....b.....', '..r....b......', '..r.bbb....g..', '..bb......ggg.', '...........g..']} />
      </g>
    </>
  );
}

// Pulled the plug on a smoking console.
function ErrorScene() {
  return (
    <>
      <Box x={52} y={38} w={28} h={14} c="s" />
      <Box x={55} y={41} w={14} h={2} c="k" />
      <Box x={55} y={46} w={14} h={1} c="k" />
      <Box x={73} y={42} w={3} h={3} c="r" className="px-twinkle" />
      <g className="px-steam">
        <Sprite x={58} y={28} rows={['..ll..', '.llll.', 'llllll', '.llll.']} />
      </g>
      <g className="px-steam px-delay1">
        <Sprite x={68} y={24} rows={['.ll.', 'llll', 'llll', '.ll.']} />
      </g>
      <Bot x={16} y={35} />
      {/* cable and its loose end */}
      <Sprite x={29} y={46} rows={['ll..........', '..l.........', '...l........', '....lllll...', '.........lss', '..........ss']} />
      <g className="px-spark">
        <Sprite x={43} y={48} rows={['y..y', '.yy.', '.yy.', 'y..y']} />
      </g>
    </>
  );
}

// Plug in hand, socket out of reach.
function OfflineScene() {
  return (
    <>
      <g className="px-twinkle">
        <Sprite x={40} y={8} rows={['...lllllll...', '.ll.......ll.', 'l...lllll...l', '...l.....l...', '.....lll.....', '....l...l....', '......l......']} />
      </g>
      <Sprite x={43} y={6} rows={['r......', '.r.....', '..r....', '...r...', '....r..', '.....r.', '......r', '.......r', '........r', '.........r']} />
      <Box x={72} y={34} w={14} h={14} c="s" />
      <Box x={75} y={39} w={2} h={4} c="k" />
      <Box x={81} y={39} w={2} h={4} c="k" />
      <Bot x={18} y={35} />
      <g className="px-bob">
        <Sprite x={31} y={42} rows={['.......ssss..', 'ddllllsssssyy', '.......sssss.', '.......sssssy', '.......ssss..']} />
      </g>
    </>
  );
}

// Searching with a magnifying glass.
function SearchScene() {
  return (
    <>
      <g className="px-rise">
        <Sprite x={66} y={16} rows={['.yyy.', 'y...y', '...y.', '..y..', '.....', '..y..']} />
      </g>
      {/* footprints leading away */}
      <Sprite x={64} y={49} rows={['ss......ss......ss', '.s.......s.......s']} />
      <Bot x={24} y={35} />
      <g className="px-bob">
        <Sprite
          x={36}
          y={30}
          rows={['.....llllll....', '...ll......ll..', '..l..ww......l.', '..l.w........l.', '..l..........l.', '..l..........l.', '...ll......ll..', '....nllllll....', '...n...........', '..n............', '.n.............', 'n..............']}
        />
      </g>
    </>
  );
}

// A bookshelf with almost nothing on it.
function BookmarksScene() {
  return (
    <>
      <Box x={46} y={12} w={36} h={40} c="n" />
      {[15, 27, 39].map((y) => (
        <Box key={y} x={49} y={y} w={30} h={10} c="k" />
      ))}
      <Sprite x={52} y={28} rows={['bb.......', '.bb......', '.bb......', '..bb.....', '..bb.....', '...bb....', '...bb....', '....bb...', '....bb...']} />
      <Sprite x={72} y={15} rows={['lllllll', '.l..l.l', '..lll.l', '.....ll', '......l']} />
      <Bot x={22} y={35} />
      {/* one book held up, ready to shelve */}
      <g className="px-bob">
        <Sprite x={36} y={42} rows={['rrrrrr', 'rwwwwr', 'rrrrrr', 'rrrrrr', 'rrrrrr', 'rrrrrr', 'rrrrrr']} />
      </g>
    </>
  );
}

// An unrolled list with nothing written on it.
function ScrollScene() {
  return (
    <>
      <Box x={44} y={10} w={30} h={4} c="y" />
      <Box x={47} y={14} w={24} h={32} c="w" />
      <Box x={44} y={46} w={30} h={4} c="y" />
      {[19, 26, 33, 40].map((y) => (
        <g key={y}>
          <Box x={50} y={y} w={3} h={3} c="s" />
          <Box x={55} y={y + 1} w={12} h={1} c="s" />
        </g>
      ))}
      <Bot x={22} y={35} />
      {/* quill, waiting for the first entry */}
      <g className="px-bob">
        <Sprite x={36} y={32} rows={['.......ww', '.....wwww', '....wwww.', '...wwww..', '...www...', '..ww.....', '..n......', '.n.......', 'n........']} />
      </g>
    </>
  );
}

// Mailbox with nothing in it, flag down.
function NotificationsScene() {
  return (
    <>
      <Box x={63} y={38} w={3} h={14} c="n" />
      <Sprite x={52} y={23} rows={['...bbbbbbbbbbbbbbbbbb...', '.bbbbbbbbbbbbbbbbbbbbbb.', 'bbbbbbbbbbbbbbbbbbbbbbbb']} />
      <Box x={52} y={26} w={24} h={12} c="b" />
      <Box x={54} y={28} w={9} h={8} c="k" />
      {/* lowered flag */}
      <Box x={68} y={32} w={10} h={2} c="r" />
      <Box x={74} y={34} w={4} h={3} c="r" />
      <Bot x={28} y={35} />
      <g className="px-rise">
        <Sprite x={44} y={24} rows={['....g', '...gg', 'g.gg.', 'ggg..', '.g...']} />
      </g>
      <Sprite x={16} y={49} rows={['.y.', 'yyy', '.y.']} />
    </>
  );
}

// Sharing a cookie.
function CookieScene() {
  return (
    <>
      <Bot x={28} y={35} />
      <g className="px-bob">
        <Sprite
          x={46}
          y={30}
          rows={[
            '.....yyyyyy.....',
            '...yyyyyyyy.....',
            '..yynnyyyyy.....',
            '.yyynnyyyyy..y..',
            '.yyyyyyyyyyyyyy.',
            'yyyyyyynnyyyyyyy',
            'yyyyyyynnyyyyyyy',
            'yynnyyyyyyyyyyyy',
            'yynnyyyyyyyynnyy',
            '.yyyyyyyyyyynny.',
            '.yyyyynnyyyyyyy.',
            '..yyyynnyyyyyy..',
            '...yyyyyyyyyy...',
            '.....yyyyyy.....',
          ]}
        />
      </g>
      <Sprite x={66} y={47} rows={['.y.', 'yyy']} />
      <Sprite x={72} y={50} rows={['yy']} />
    </>
  );
}

const scenes = {
  review: ReviewScene,
  community: CommunityScene,
  articles: ArticlesScene,
  artwork: ArtworkScene,
  screenshots: ScreenshotsScene,
  dlc: DlcScene,
  prices: PricesScene,
  similar: SimilarScene,
  notFound: NotFoundScene,
  error: ErrorScene,
  offline: OfflineScene,
  search: SearchScene,
  bookmarks: BookmarksScene,
  scroll: ScrollScene,
  notifications: NotificationsScene,
  cookie: CookieScene,
} satisfies Record<string, () => ReactNode>;

export type SceneName = keyof typeof scenes;

export default function PixelScene({ name, className = '' }: { name: SceneName; className?: string }) {
  const Scene = scenes[name];
  return (
    <svg
      viewBox="0 0 96 56"
      width={288}
      height={168}
      className={`px-scene ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {/* floor */}
      <rect x={6} y={52} width={84} height={1} className="px-s" />
      <Scene />
    </svg>
  );
}

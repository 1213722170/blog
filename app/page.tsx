import Link from 'next/link'
import Image from 'next/image'
import {asset} from './model'
import Portrait from './portrait'
import './cover.css'

// Coordinates follow the lettering on the 1672 × 941 cover.
function Lettering({music = false}: {music?: boolean}) {
  const center = music ? 1410 : 279
  return <svg aria-hidden="true" viewBox={music ? '1220 316 380 338' : '89 316 380 338'} fill="currentColor">
    {music ? <>
      <path d="M1303 347Q1331 345 1333 360Q1333 367 1327 370H1360L1370 357L1387 371L1385 374H1259L1258 370H1317Q1316 358 1303 347Z
        M1284 375Q1313 382 1310 399Q1308 407 1298 405Q1294 404 1293 397Q1291 384 1284 375Z
        M1343 374L1365 382L1358 385Q1347 398 1336 406H1370L1380 393L1396 407L1394 410H1251L1249 406H1332Q1339 390 1343 374Z"/>
      <path fillRule="evenodd" d="M1277 415L1297 424H1347L1357 415L1374 428L1368 432V482Q1364 488 1349 488V477H1296V483Q1292 489 1277 488Z
        M1296 428H1349V448H1296Z M1296 452H1349V473H1296Z"/>
      <path d="M1451 356L1469 363Q1511 356 1539 346L1555 362L1552 364L1546 363Q1510 367 1469 367L1459 411H1493V373L1518 377L1511 382V411H1540L1551 398L1568 413L1566 416H1511V467Q1511 488 1486 488Q1486 474 1468 470V468H1489Q1493 468 1493 464V416H1458L1452 424L1434 412L1441 408Q1447 388 1451 356Z
        M1462 425L1484 436L1477 439Q1454 468 1426 479L1425 477Q1449 455 1462 425Z
        M1523 427Q1568 440 1568 465Q1568 477 1557 475Q1551 474 1548 466Q1540 447 1522 429Z"/>
    </> : <>
      <path d="M136 347L160 351L154 356V392H156L163 382L174 394L172 396H154V481Q151 488 136 489V396H119L117 392H136Z
        M167 368H208V347L231 350L225 355V368H248L256 357L270 369L268 372H225V430Q220 435 208 435V372H169Z
        M230 348Q250 347 252 359Q251 368 240 365Q238 356 230 348Z"/>
      <path fillRule="evenodd" d="M174 376L192 383H241L248 375L264 386L258 391V426Q253 430 242 430V422H191V430Q188 436 174 436Z
        M191 387H242V400H191Z M191 404H242V418H191Z"/>
      <path d="M161 443H226V428L249 431L243 436V443H248L256 433L270 445L268 447H243V474Q243 488 221 489Q221 476 205 473V471H222Q226 471 226 467V447H163Z
        M178 449Q207 452 205 467Q203 478 191 472Q187 457 178 449Z"/>
      <path d="M348 348Q367 348 379 359C387 370 376 383 364 376Q360 359 348 348Z
        M298 381H412L422 368L440 383L438 385H409L416 388L411 392Q400 426 379 446Q405 462 442 469V471Q428 474 424 488Q391 479 368 457Q341 479 297 487L296 485Q334 473 358 447Q337 422 329 385H299Z
        M332 385Q345 418 368 437Q386 413 392 385Z" fillRule="evenodd"/>
    </>}
    <text x={center} y="542" textAnchor="middle" textLength={music ? 224 : 310}
      lengthAdjust="spacing" fontFamily="Times New Roman, serif" fontWeight="600" fontSize="38">
      {music ? 'MUSIC' : 'JOURNAL'}
    </text>
    <path className="arrow" d={`M${center-106} 610h210m-14 -15l14 15 -14 15`} fill="none" stroke="currentColor" strokeWidth="3"/>
  </svg>
}

export default function Home() {
  const cover = asset('/images/home-cover.8b95fc0ca88d.avif')
  return <main className="cover">
    <link rel="preload" as="image" type="image/avif" href={cover} fetchPriority="high" />
    <svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}>
      <filter id="ink" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feConvolveMatrix order="3" kernelMatrix="0 -1 0 -1 10 -1 0 -1 0" divisor="6" preserveAlpha="true"/>
      </filter>
    </svg>
    <div className="scene">
      <picture>
        <source type="image/avif" srcSet={cover} />
        <Image src={asset('/images/home-cover.d3d324302b1d.webp')} width={1672} height={941} alt="丰川祥子" loading="eager" unoptimized fetchPriority="high" />
      </picture>
      <Portrait/>
      <Link href="/archives" aria-label="博文"><Lettering/><span>博文</span></Link>
      <Link href="/music" aria-label="音乐"><Lettering music/><span>音乐</span></Link>
    </div>
  </main>
}

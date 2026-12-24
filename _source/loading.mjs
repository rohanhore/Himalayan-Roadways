// The opening illustration is drawn once at build time, before WebGL is available.
export function loadingScene(){
 const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const use=(id,x,y,w=1,h=w)=>`<use href="#hr${id}" transform="translate(${x} ${y}) scale(${w} ${h})"/>`
 const grove=(x,y,width,slope,n)=>row(n,i=>use('Fir',x+Math.round(i*width/n),Math.round(y+slope*i),(.6+(i*13%7)/10).toFixed(1)))
 const cluster=(x,y,z=1)=>use('Bloom',x,y,z)
 return `<div id="loader" role="status">
 <div class="travelArt">
 <svg aria-hidden="true" viewBox="0 0 1440 820" preserveAspectRatio="none">
 <defs>
  <linearGradient id="hrSky" x2="0" y2="1"><stop stop-color="#131e3f"/><stop offset=".29" stop-color="#40567e"/><stop offset=".49" stop-color="#ee9892"/><stop offset=".61" stop-color="#ffce9c"/></linearGradient>
  <linearGradient id="hrNight" x2="0" y2="1"><stop stop-color="#090f26"/><stop offset=".3" stop-color="#192c58"/><stop offset=".68" stop-color="#9dbbe3"/></linearGradient>
  <linearGradient id="hrSlope" x2="0" y2="1"><stop stop-color="#565882"/><stop offset="1" stop-color="#abb2cf"/></linearGradient>
  <linearGradient id="hrPine" x2="0" y2="1"><stop stop-color="#243e59"/><stop offset="1" stop-color="#101830"/></linearGradient>
  <radialGradient id="hrFog"><stop stop-color="white" stop-opacity=".65"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
  <g id="hrFir"><path d="M-3 10 -2 -45 -21 -32 -13 -47 -25 -42 -9 -62 -18 -57 -7 -76 -14 -71 0 -113 14 -71 7 -76 19 -57 10 -62 23 -42 14 -47 22 -32 2 -45 3 10Z"/></g>
  <g id="hrBloom">
   <path fill="#b95072" d="M-66 3q-16 2-12-16t27-19q-4-25 22-24 15-33 46-12 22-11 30 15 29-9 28 20 25 14 4 29-3 22-33 20-17 16-42 4-22 18-36-2-32 9-34-15Z"/>
   <path fill="#ef8292" d="M-70-15q-4-18 18-21 5-25 25-22 21-25 47-9 21-6 25 14 22-6 26 16 21 27-15 29-12-15-26 0-13-24-42-3-13-13-28-2-10-8-30-2Z"/>
   <path fill="#ffc5b0" d="M-52-33q-3-24 27-26-6-16 24-16 11-14 29 6 18-7 22 22-10-4-19 2-14-16-36-3-19-7-21 7-9-4-26 8Z"/>
   ${row(19,i=>`<circle cx="${(i*43)%131-65}" cy="${(i*17)%56-50}" r="${1+i%4}" fill="${i%3?'#ffe4c2':'#f69694'}"/>`)}
  </g>
  <g id="hrCherry">
   ${cluster(-70,-234,1.2)}${cluster(86,-248)}${cluster(157,-167,.87)}
   <path d="M-30 6Q7-104-16-162L-72-202-101-258-66-209-23-193-39-248-22-251 7-180 47-227 62-295 67-229 105-267 118-285 111-252 26-162 22-119 106-151 145-196 126-156 189-177 146-144 26-89 27-50 53 6Z" fill="#22213a"/>
   ${cluster(10,-292,1.2)}${cluster(104,-239,.91)}${cluster(-124,-198,.98)}${cluster(164,-180,.83)}${cluster(202,-152,.53)}${cluster(-42,-177,.77)}${cluster(70,-171,.39)}
  </g>
  <g id="hrTyre"><circle r="14" fill="#0f1628"/><circle r="7.8" fill="#c5dada"/><path stroke="#5d7086" stroke-width="4" d="M-5 0h10M0-5V5"/><circle r="2" fill="#26305a"/></g>
 </defs>
 <rect width="1440" height="820" fill="url(#hrSky)" class="firstSky"/><rect width="1440" height="820" fill="url(#hrNight)" class="lastSky"/>
 ${row(62,i=>`<circle cx="${(i*491+44)%1440}" cy="${(i*i*61+38)%315}" r="${i%4===1?1.8:1}" fill="#fff5e0" opacity=".${2+i%7}"/>`)}
 <circle cx="1010" cy="339" r="56" fill="#fff6d9"/><circle cx="1010" cy="339" r="72" stroke-width="1" stroke="#fff5d780" fill="none"/>
 <g class="farPeaks">
 <path fill="#ab8294" d="M0 365 207 399 283 321 308 332 393 261 412 280 439 286 542 390 677 432 750 375 771 378 858 264 895 319 925 304 1002 375 1136 290 1440 411V805H0Z"/>
 <path fill="#ffe7cf" d="m308 332 85-71 19 19 27 6 86 91-120-67-8 21-29-26Zm442 43 21 3 87-114 37 55 30-15 77 71-82-46-26 8-37-35-38 61 3-31Z"/>
 </g>
 <g class="nearPeaks">
 <path fill="url(#hrSlope)" d="M0 433 145 371 235 404 332 332 400 401 532 311 613 391 679 372 716 335 793 385 839 385 869 367 1044 455 1106 366 1148 357 1185 302 1282 389 1440 337V793H0Z"/>
 <path fill="#ffdfca" d="M235 404 332 332 400 401 331 364 295 397 304 375ZM388 430 532 311 613 391 561 366 582 402 529 338 498 395 502 366 455 436 469 389ZM619 420 679 372 716 335 793 385 839 385 869 367 935 401 865 386 841 409 794 395 813 419 718 356 707 399 691 382ZM1044 455 1106 366 1148 357 1185 302 1282 389 1187 338 1170 392 1166 365 1119 393 1126 378Z"/>
 <path fill="#454d76" opacity=".7" d="M538 362 585 416 570 385 634 459 691 390 660 451 696 423 572 543 520 550 560 511 486 524 556 439ZM932 402 1044 455 1106 366 1072 450 1126 408 1073 529 873 523 977 464 887 410Z"/>
 </g>
 <path fill="#545c7b" d="M0 360 235 413 267 435 336 441 413 493 488 505 675 585 994 478 1028 482 1070 458 1242 435 1440 330V770H0Z"/>
 <g class="loadCloud" fill="url(#hrFog)"><ellipse cx="752" cy="498" rx="559" ry="68"/><ellipse cx="1186" cy="453" rx="412" ry="38"/><ellipse cx="685" cy="554" rx="421" ry="45"/></g>
 <g fill="#364b67">${grove(0,404,617,8,29)}${grove(960,577,501,-7,25)}
 <path d="M0 352 686 609 979 548 1440 369V738H0Z"/></g>
 <path fill="url(#hrPine)" d="M0 466 333 527 539 604 719 648 900 588 1019 550 1440 443V820H0Z"/>
 <g fill="#172b44">${grove(151,636,350,1,15)}${grove(796,681,532,-5,24)}</g>
 <g fill="#0f1b32">${grove(0,521,325,9,17)}${grove(1140,610,320,-3,18)}</g>
 <g fill="#142139">${row(9,i=>`<path transform="translate(${810+i*32} ${622-i*9})" d="M0 18V0L16-10 33 0V18Z"/><path fill="#ffbc88" transform="translate(${814+i*32} ${625-i*9})" d="M0 0h4v6H0Zm12 0h6v6h-6Z"/>`)}</g>
 <path fill="#10182f" d="M0 680 1440 633V820H0Z"/>
 <g transform="translate(0 716) rotate(-2)">
 <path d="M0 -4H1450V35H0" fill="#30405a"/><path d="M0 16H1450" stroke="#fff1cf" stroke-width="4" stroke-dasharray="45 48"/>
 <g class="littleCoach">
 <g class="bob">
 <path d="M-72 -64V-80H62V-64M-70-72H58" stroke="#0e1d36" stroke-width="3" fill="none"/>
 <path fill="#b56553" d="M-49-83H-4V-65H-49Z"/><path fill="#dea75b" d="M-64-79H-44V-65H-64Z"/><path fill="#233953" d="M0-76H48V-65H0Z"/>
 <rect x="-85" y="-66" width="170" height="57" rx="9" fill="#fce5b7"/>
 <path fill="#198483" d="M-85-33H85V-10H-85Z"/><path fill="#e57957" d="M-85-30H85V-25H-85Z"/>
 ${row(7,i=>`<rect x="${-80+19*i}" y="-59" width="16" height="23" rx="2" fill="#172d43"/><path fill="#5c8393" d="M${-78+19*i} -56h12l-12 12Z"/>`)}
 <path fill="#142a43" d="M55-59H81L84-36H55Z"/><path fill="#ffffff" d="M77-23H86V-16H77Z"/><path fill="#ffc2a6" d="M-83-22H-77V-15H-83Z"/>
 <path fill="#ffe6aa" opacity=".24" d="M86-23 245-38 245 3 86-16Z"/>
 <path stroke="#b3c3cb" stroke-width="4" d="M-87-10H86"/>
 </g>
 <g transform="translate(-54 -12)"><use class="roll" href="#hrTyre"/></g><g transform="translate(51 -12)"><use class="roll" href="#hrTyre"/></g></g></g>
 <g class="flowerBoughs">${use('Cherry',93,690,1.31)}${use('Cherry',1358,649,-1.16,1.16)}${use('Cherry',1464,643,-.65,.65)}</g>
 <path fill="#0b1427" d="M0 647 84 631 214 710 365 776 590 820H0ZM1440 606 1295 640 1207 690 989 820H1440Z"/>
 ${row(18,i=>`<g transform="translate(${i%2?1230+(i*37%190):i*47%249} ${346+i*53%290})"><ellipse class="petal" rx="5" ry="2.7" fill="#ffa8a1" style="animation-delay:-${i*.37}s"/></g>`)}
 </svg></div>
 <div class="loadType"><strong>Himalayan Roadways</strong>
 <div>Preparing the road to <span class="firstSky">Kalpa</span><span class="lastSky">Shimla</span>…</div>
 <div class="loadLine"><i></i></div><small id="loadStatus">Setting out…</small></div>
 </div>`
}

// Print blocks used on both the dispatch slip and the matching vehicles.
import {colour} from './news-case.mjs'
export const glyph={
 Sun:'M50 4 57 21 73 10 72 30 93 27 81 43 99 50 81 57 93 73 72 70 73 90 57 79 50 96 43 79 27 90 28 70 7 73 19 57 1 50 19 43 7 27 28 30 27 10 43 21Z',
 Crescent:'M78 10A44 44 0 1 0 86 83A42 42 0 0 1 78 10Z',
 Kite:'M50 3 86 34 50 74 14 34ZM50 71 66 96 50 90 34 96Z',
 Star:'M50 3 64 34 99 37 72 59 81 94 50 75 19 94 28 59 1 37 36 34Z',
 Pine:'M50 3 22 38H34L12 62H29L5 86H44V97H56V86H95L71 62H88L66 38H78Z',
 Lotus:'M50 7Q25 35 50 72Q75 35 50 7M12 24Q11 63 44 77Q34 34 12 24M88 24Q89 63 56 77Q66 34 88 24M0 58Q19 96 50 85Q81 96 100 58L50 81Z',
 Fish:'M3 50Q34 6 73 42L97 21V79L73 58Q34 94 3 50M21 46a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
 Mountain:'M1 85 36 18 52 48 70 8 99 85ZM25 51 37 41 47 52 36 31ZM56 56 69 39 83 55 70 24Z'
}
export function seal(name){
 return '<svg class="newsSeal" aria-hidden="true" viewBox="0 0 100 100"><path fill-rule="evenodd" fill="currentColor" d="'+glyph[name]+'"/></svg>'
}
export function satchel(ed){
 return `<svg class="newsSeal" aria-hidden="true" viewBox="0 0 100 100"><g fill="none" stroke="#31251b" stroke-width="5"><rect x="35" y="10" width="30" height="24" rx="10"/><rect x="10" y="25" width="80" height="62" rx="9" fill="${colour[ed.colour]}"/><path d="M11 40 47 59H53L89 40"/><path fill="#fbecbe" d="M43 49H57V67H43z"/></g></svg>`
}
export function timepiece(h=4,m=0){
 let ticks=''
 for(let i=0;i<60;i++)ticks+='<path transform="rotate('+i*6+' 80 80)" stroke-width="'+(i%5?.9:2.7)+'" d="M80 13v'+(i%5?3:8)+'"/>'
 return `<svg class="timepiece" aria-hidden="true" viewBox="0 0 160 160"><circle r="78" cx="80" cy="80" fill="#292524" stroke="#b8894f" stroke-width="3"/><circle r="71" cx="80" cy="80" fill="#f6e7be" stroke="#c9985c" stroke-width="4"/><g stroke="#50392b">${ticks}</g><g font-family="Georgia" text-anchor="middle" fill="#292421" font-size="17"><text x="80" y="38">12</text><text x="131" y="86">3</text><text x="80" y="133">6</text><text x="30" y="86">9</text></g><g stroke="#312722" stroke-linecap="round"><path transform="rotate(${30*h+m*.5} 80 80)" d="M80 87V45" stroke-width="6"/><path transform="rotate(${6*m} 80 80)" d="M80 89V27" stroke-width="3.7"/></g><circle cx="80" cy="80" r="4" fill="#b94a2d"/></svg>`
}
export function valley(){
 let trees=''
 for(let i=0;i<37;i++){
  const x=(i*143)%720,y=192-(x<400?(400-x)*.17:(x-400)*.22)-i%8*2
  trees+='<path transform="translate('+x+' '+y+') scale('+(.4+((i*39)%93)/89)+')" d="M0-45l-7 17 4-1-9 17 6-2-11 20 14-4v12h5V2l15 4-11-20 6 2-8-17 4 1Z"/>'
 }
 return `<svg class="newsWoodcut" viewBox="0 0 720 222" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <rect width="720" height="222" fill="#c9bfa4"/><circle cx="493" cy="71" r="47" fill="#eadcbb"/>
 <path fill="#948d78" d="M0 145 135 14 209 74 246 42 306 94 367 76 425 100 525 60 624 16 720 120V222H0Z"/>
 <path fill="#474b42" d="M0 133 98 82 148 96 291 5 417 129 482 102 528 109 610 57 720 130V222H0Z"/>
 <path fill="#ebe2c7" d="m135 14-62 66 66-46-6 19 28-4 35 18zm20 82L291 5l101 106-82-67 21 40-46-47-20 31 3-21-61 41 19-25zm385 4 70-43 76 50-69-34-28 25 2-17Z"/>
 <path fill="#727567" d="M0 122 181 103 253 127 312 108 461 150 627 97 720 121V222H0Z"/>
 <path fill="#d9d1b2" d="M462 150q-101 19-33 30t37 42H217q198-21 146-35t99-37"/>
 <g fill="#292e28"><path d="M0 107 335 192 372 222H0ZM720 89 506 155 421 222H720Z"/>${trees}</g>
 <g fill="none" stroke="#1d2622"><path stroke-width="9" d="M133 141h527"/><path stroke-width="6" d="M235 198Q395-37 565 198"/>
 ${Array.from({length:17},(_,i)=>'<path stroke-width="2" d="M'+(235+i*20.625)+' 141V'+(198-470*i/16*(1-i/16))+'"/>').join('')}</g>
 <g transform="translate(290 110)" fill="#212520"><rect width="75" height="27" rx="4"/><rect x="8" y="-4" width="52" height="5"/><g fill="#e2d1a6">${Array.from({length:7},(_,i)=>'<rect x="'+(3+i*10)+'" y="4" width="8" height="9"/>').join('')}</g><circle cx="13" cy="26" r="6"/><circle cx="61" cy="26" r="6"/></g>
 <path fill="none" stroke="#41372a" stroke-width="2" d="M405 33q9-3 13 4 3-8 11-9m-46 19q5-3 10 3 2-5 9-6"/>
 </svg>`
}

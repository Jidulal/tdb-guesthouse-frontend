export const houses=[{id:'sannidhanam',name:'Sannidhanam',ml:'സന്നിധാനം',location:'Sabarimala'},{id:'pamba',name:'Pamba',ml:'പമ്പ',location:'Pathanamthitta'},{id:'nilakkal',name:'Nilakkal',ml:'നിലയ്ക്കൽ',location:'Pathanamthitta'}];
export const dates=Array.from({length:7},(_,i)=>new Date(Date.now()+19800000+i*86400000).toISOString().slice(0,10));
export type Room={id:string;house:string;date:string;name:string;ml:string;total:number;remaining:number;checkIn:string};
export type Request={roomId:string;name:string;phone:string;email:string;wheelchair?:boolean;count:number;key:string;promo?:string;payment?:string;wakeTime?:string};
export type Booking=Request & {id:string;room:Room;status:'Confirmed'|'Cancelled'};
const seedRooms:Room[]=houses.flatMap(h=>dates.flatMap((date,d)=>['Standard','Deluxe','Family'].map((name,i)=>({id:`${h.id}-${date}-${i}`,house:h.id,date,name,ml:['സാധാരണ','ഡീലക്സ്','കുടുംബ മുറി'][i],total:12,remaining:(d+i)%5===4?0:8-i,checkIn:`${date}T${d===0&&i===0?'00':'18'}:00:00+05:30`}))));
let rooms=structuredClone(seedRooms); let bookings:Booking[]=[];
export const storageKey="tdb-reservations-v1";
function sync(){if(typeof localStorage==="undefined")return;const raw=localStorage.getItem(storageKey);if(!raw)return;const saved=JSON.parse(raw) as {rooms:Room[];bookings:Booking[]};bookings=saved.bookings;rooms=[...seedRooms.map(r=>saved.rooms.find(x=>x.id===r.id)||r),...saved.rooms.filter(r=>!seedRooms.some(x=>x.id===r.id))];}
function persist(){if(typeof localStorage!=="undefined")localStorage.setItem(storageKey,JSON.stringify({rooms,bookings}));}
 let failureRate=.2; let delay=true;
export function configure(rate:number,networkDelay=true){failureRate=rate;delay=networkDelay;}
export async function network<T>(fn:()=>T,after=false):Promise<T>{if(delay)await new Promise(r=>setTimeout(r,200+Math.random()*1300));if(!after&&Math.random()<failureRate)throw Error('Network error');sync();const result=fn();if(after&&Math.random()<failureRate)throw Error('Response lost');return structuredClone(result);}
export const expired=(r:Room)=>Date.parse(r.checkIn)<=Date.now();
export const getGuestHouses=()=>network(()=>houses);
export const getRooms=(house:string,date:string)=>network(()=>rooms.filter(r=>(house==='all'||r.house===house)&&r.date===date));
export const getBookings=(phone:string)=>network(()=>bookings.filter(b=>b.phone===phone));
export const price=(r:Room)=>r.name==='Standard'?800:r.name==='Deluxe'?1400:2200;
export const quote=(r:Room,count:number,promo:string)=>Math.round(price(r)*count*(promo==='TEMPLE10'?0.9:1));
export const createBooking=(req:Request)=>network(()=>{const old=bookings.find(b=>b.key===req.key);if(old)return old;const r=rooms.find(r=>r.id===req.roomId);if(!r||expired(r)||!Number.isInteger(req.count)||req.count<1||req.count>r.remaining||!/^\S+@[^\s@]+\.[^\s@]+$/.test(req.email)||!req.name.trim()||!/^\d{10}$/.test(req.phone))throw Error('Invalid booking');if(req.wakeTime&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(req.wakeTime))throw Error('Invalid reminder time');if(req.promo&&req.promo!=='TEMPLE10')throw Error('Invalid promo');if(req.payment&&!['upi','card','arrival'].includes(req.payment))throw Error('Invalid payment');r.remaining-=req.count;const b:Booking={...req,id:crypto.randomUUID(),room:{...r},status:'Confirmed'};bookings.push(b);persist();return b;},true);
export const cancelBooking=(id:string)=>network(()=>{const b=bookings.find(b=>b.id===id);if(!b||expired(b.room))throw Error('Check-in has passed');if(b.status==='Confirmed'){b.status='Cancelled';const r=rooms.find(r=>r.id===b.roomId)!;r.remaining=Math.min(r.total,r.remaining+b.count);persist();}return b;});
export const adminData=()=>{sync();return structuredClone({rooms,bookings});};
export function setAvailability(id:string,n:number){sync();const r=rooms.find(r=>r.id===id);if(r&&Number.isInteger(n)&&n>=0&&n<=r.total){r.remaining=n;persist();}}

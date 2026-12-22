import { network } from './api';
export type Profile = {name:string;phone:string;email:string};
export type Session = {token:string;profile:Profile};
type Account = Profile & {salt:string;hash:string};
const accounts = new Map<string,Account>();
const sessions = new Map<string,string>();
const normalize = (email:string)=>email.trim().toLowerCase();
async function digest(password:string,salt:string){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},key,256);return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');}
function validate(p:Profile){if(!p.name.trim()||!/^\d{10}$/.test(p.phone)||!/^\S+@[^\s@]+\.[^\s@]+$/.test(p.email))throw Error('Enter valid name, phone and email.');}
function publicProfile(a:Account):Profile{return {name:a.name,phone:a.phone,email:a.email};}
function session(a:Account):Session{const token=crypto.randomUUID();sessions.set(token,a.email);return {token,profile:publicProfile(a)};}
export async function register(input:Profile & {password:string}){const p={name:input.name.trim(),phone:input.phone.trim(),email:normalize(input.email)};validate(p);if(input.password.length<8)throw Error('Password must contain at least 8 characters.');const salt=crypto.randomUUID();const hash=await digest(input.password,salt);return network(()=>{if(accounts.has(p.email)||Array.from(accounts.values()).some(a=>a.phone===p.phone))throw Error('Email or phone is already registered.');const a={...p,salt,hash};accounts.set(p.email,a);return session(a);});}
export async function login(input:{email:string;password:string}){const email=normalize(input.email);const a=accounts.get(email);const hash=await digest(input.password,a?.salt||'invalid');return network(()=>{if(!a||a.hash!==hash)throw Error('Incorrect email or password.');return session(a);});}
export function updateProfile(token:string,p:Profile){return network(()=>{const email=sessions.get(token);const a=email&&accounts.get(email);if(!a)throw Error('Please sign in again.');const next={name:p.name.trim(),phone:p.phone.trim(),email:normalize(p.email)};validate(next);if(next.email!==a.email||next.phone!==a.phone)throw Error('Email and phone cannot be changed in this local account.');Object.assign(a,next);return publicProfile(a);});}
export function logout(token:string){sessions.delete(token);}

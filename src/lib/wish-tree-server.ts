import { prisma } from '@/lib/prisma';
import { createHash, createHmac } from 'node:crypto';
import { WISH_OPEN, WISH_START } from './wish-tree-config';
export type Settings = {active:boolean;popup:boolean;banner:boolean;menu:boolean;opens_at:Date;starts_at:Date};
export const configured = () => !!process.env.DATABASE_URL && !!process.env.WISH_TREE_SECRET && process.env.WISH_TREE_SECRET.length >= 32;
export const hash = (value:string) => createHash('sha256').update(value).digest('hex');
export const opened = (s:Settings) => Date.now() >= Math.max(Date.parse(WISH_OPEN), s.opens_at.getTime());
export const started = (s:Settings) => Date.now() >= Math.max(Date.parse(WISH_START), s.starts_at.getTime());
export async function settings(){
 const [s] = await prisma.$queryRaw<Settings[]>`SELECT active,popup,banner,menu,opens_at,starts_at FROM coregen_campaign.settings WHERE id=2027`;
 if(!s) throw Error('missing settings'); return s;
}
export async function allow(request:Request,scope:string,limit:number,windowSeconds:number){
 const secret=process.env.WISH_TREE_SECRET; if(!secret || secret.length<32) return false;
 // Vercel-managed address; no raw IP retained. Local development fallback shares one bucket.
 const ip=request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
 const key=createHmac('sha256',secret).update(scope+':'+ip).digest('hex');
 const bucket=BigInt(Math.floor(Date.now()/1000/windowSeconds));
 const [row]=await prisma.$queryRaw<{hits:number}[]>`INSERT INTO coregen_campaign.rates(key,bucket) VALUES(${key},${bucket}) ON CONFLICT(key,bucket) DO UPDATE SET hits=coregen_campaign.rates.hits+1 RETURNING hits`;
 return !!row&&row.hits<=limit;
}
export function sameOrigin(request:Request){
 const origin=request.headers.get('origin'); if(!origin) return false;
 try {return new URL(origin).host===new URL(request.url).host && new URL(origin).protocol===new URL(request.url).protocol;}catch{return false;}
}
export const noStore = {'Cache-Control':'private, no-store, max-age=0'};
export function json(data:unknown,status=200){return Response.json(data,{status,headers:noStore});}
export async function body(request:Request){
 const reader=request.body?.getReader(); if(!reader) throw Error('body'); let size=0; const chunks:Uint8Array[]=[];
 try {while(true){const {done,value}=await reader.read(); if(done)break;size+=value.byteLength;if(size>12000)throw Error('size');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
 const data=JSON.parse(Buffer.concat(chunks).toString('utf8')); if(!data||typeof data!=='object'||Array.isArray(data))throw Error('body'); return data as Record<string,unknown>;
}

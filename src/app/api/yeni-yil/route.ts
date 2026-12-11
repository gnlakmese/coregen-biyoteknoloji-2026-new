import { prisma } from '@/lib/prisma';
import { randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { configured,settings,opened,started,allow,hash,sameOrigin,json,body } from '@/lib/wish-tree-server';
import { sources, type WishOrnament,type WishPublic } from '@/lib/wish-tree-config';
export const runtime='nodejs'; export const dynamic='force-dynamic';
const uuid=z.string().uuid();
const input=z.object({ornament:z.number().int().min(0).max(23),anonymous:z.boolean(),name:z.string().trim().max(100),country:z.string().trim().regex(/^(?:[A-Z]{2})?$/),wish:z.string().trim().min(1).max(500),email:z.string().trim().max(254),publicOk:z.boolean(),videoOk:z.boolean(),emailOk:z.boolean(),locale:z.enum(['tr','en']),source:z.enum(sources),website:z.string().max(0).optional()}).refine(v=>v.anonymous||v.name.length>0).refine(v=>!v.emailOk||z.string().email().safeParse(v.email).success);
export async function GET(request:Request){
 if(!configured()){console.warn('[wish-tree] GET configuration missing', {databaseConfigured:!!process.env.DATABASE_URL,secretConfigured:(process.env.WISH_TREE_SECRET?.length??0)>=32}); return json({error:'unavailable'},503);}
 try{const s=await settings();const isOpen=opened(s);const u=new URL(request.url);const lightweight=u.searchParams.get('summary')==='1'; const requested=uuid.safeParse(u.searchParams.get('id'));const offset=Math.min(100000,Math.max(0,parseInt(u.searchParams.get('offset')||'0',10)||0));
 const [counter]=await prisma.$queryRaw<{total:bigint}[]>`SELECT total FROM coregen_campaign.counter WHERE id=2027`;
 let ornaments:WishOrnament[]=[];let wishes:WishPublic[]=[];let featured:WishOrnament|null=null;
 if(!lightweight && started(s)){ ornaments=await prisma.$queryRaw<WishOrnament[]>`SELECT id,ornament FROM coregen_campaign.wishes ORDER BY created_at DESC,id LIMIT 100`;
 if(requested.success){const [row]=await prisma.$queryRaw<WishOrnament[]>`SELECT id,ornament FROM coregen_campaign.wishes WHERE id=${requested.data}::uuid`;featured=row||null;}
 if(isOpen) wishes=await prisma.$queryRaw<WishPublic[]>`SELECT id,ornament,name,wish FROM coregen_campaign.wishes WHERE public_ok AND approved ORDER BY created_at DESC,id LIMIT 25 OFFSET ${offset}`;
 }
 return json({enabled:s.active,active:s.active&&started(s)&&!isOpen,popup:s.popup,banner:s.banner,menu:s.menu,opensAt:s.opens_at.toISOString(),startsAt:s.starts_at.toISOString(),serverNow:Date.now(),opened:isOpen,total:Number(counter?.total||0),ornaments,wishes:wishes.slice(0,24),more:wishes.length>24,nextOffset:offset+24,featured});
 }catch(e){const code=typeof e==='object'&&e!==null&&'code' in e?String(e.code):'';console.warn('[wish-tree] GET database/settings unavailable', {code:/^P[0-9]{4}$/.test(code)?code:'unknown',missingSettings:e instanceof Error&&e.message==='missing settings'});return json({error:'unavailable'},503);}
}
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:'forbidden'},403);if(!configured())return json({error:'unavailable'},503);
 try{if(!await allow(request,'submit',8,600))return json({error:'rate'},429);const s=await settings();if(!s.active||!started(s)||opened(s))return json({error:'closed'},409);
 const parsed=input.safeParse(await body(request));if(!parsed.success)return json({error:'invalid'},400);const v=parsed.data;const id=randomUUID();const token=randomBytes(32).toString('base64url');const tokenHash=hash(token);
 await prisma.$transaction(async tx=>{const [current]=await tx.$queryRaw<{active:boolean;opens_at:Date;starts_at:Date}[]>`SELECT active,opens_at,starts_at FROM coregen_campaign.settings WHERE id=2027 FOR SHARE`;if(!current||!current.active||current.starts_at.getTime()>Date.now()||current.opens_at.getTime()<=Date.now())throw Error('closed');
 await tx.$executeRaw`INSERT INTO coregen_campaign.wishes(id,token_hash,ornament,name,country,wish,email,public_ok,video_ok,email_ok,source,locale) VALUES(${id}::uuid,${tokenHash},${v.ornament},${v.anonymous?null:v.name},${v.country||null},${v.wish},${v.emailOk?v.email:null},${v.publicOk},${v.videoOk},${v.emailOk},${v.source},${v.locale})`;await tx.$executeRaw`UPDATE coregen_campaign.counter SET total=total+1 WHERE id=2027`;});
 return json({id,token,ornament:v.ornament},201);
 }catch(e){return json({error:e instanceof Error&&e.message==='closed'?'closed':'unavailable'},e instanceof Error&&e.message==='closed'?409:503);}
}
export async function DELETE(request:Request){
 if(!sameOrigin(request))return json({error:'forbidden'},403);if(!configured())return json({error:'unavailable'},503);
 try{if(!await allow(request,'delete',12,600))return json({error:'rate'},429);const v=z.object({token:z.string().regex(/^[A-Za-z0-9_-]{43}$/),withdrawOnly:z.boolean().optional()}).safeParse(await body(request));if(!v.success)return json({error:'invalid'},400);const h=hash(v.data.token);
 const changed=await prisma.$transaction(async tx=>{if(v.data.withdrawOnly)return tx.$executeRaw`UPDATE coregen_campaign.wishes SET public_ok=false,video_ok=false,email_ok=false,email=NULL,approved=false WHERE token_hash=${h}`;const n=await tx.$executeRaw`DELETE FROM coregen_campaign.wishes WHERE token_hash=${h}`;if(n)await tx.$executeRaw`UPDATE coregen_campaign.counter SET total=total-${n} WHERE id=2027`;return n;});return changed?json({ok:true}):json({error:'notfound'},404);
 }catch{return json({error:'unavailable'},503);}
}

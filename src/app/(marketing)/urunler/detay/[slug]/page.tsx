"use client";
import {useState} from "react";
import {useParams,notFound} from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {getProductBySlug} from "@/content/products";
import {useProductQuoteCart,ProductCartLink,normalizeQuantity} from "@/components/quote/product-quote-cart";
export default function ProductDetailPage(){
 const {slug}=useParams<{slug:string}>();
 const product=getProductBySlug(slug);
 const [qty,setQty]=useState(1);
 const [added,setAdded]=useState(false);
 const {addItem}=useProductQuoteCart();
 if(!product) notFound();
 const url=`https://wa.me/905522207270?text=${encodeURIComponent(`*YENİ ÜRÜN TEKLİF TALEBİ*\n\n*Ürün:* ${product.name}\n*Marka:* ${product.brand||"Belirtilmedi"}\n*Katalog No:* ${product.catalogCode||"Belirtilmedi"}\n*Ambalaj:* ${product.packaging||"Belirtilmedi"}\n*Miktar:* ${qty} satış birimi\n\nFiyat ve teslimat süresi hakkında bilgi rica ederim.`)}`;
 return <section className="container mx-auto px-4 pb-20 pt-28">
 <Link className="text-sm text-[#db2775] font-semibold" href={`/urunler/kategori/${product.categorySlug}`}>← {product.categoryName}</Link>
 <div className="mt-6 grid gap-8 md:grid-cols-2">
 <div><div className="relative h-80 rounded-2xl border bg-white overflow-hidden">{product.image&&<Image src={product.image} alt={product.name} fill unoptimized={product.image.startsWith("https://")} sizes="(max-width:768px) 100vw, 50vw" className="object-contain" onError={e=>{e.currentTarget.style.visibility="hidden";}}/>}</div>{product.imageNote&&<p className="mt-2 text-xs text-slate-500">{product.imageNote}</p>}</div>
 <div className="space-y-4"><p className="text-sm font-semibold text-[#db2775]">{[product.brand,product.catalogCode,product.subCategory].filter(Boolean).join(" · ")}</p><h1 className="text-3xl font-bold text-slate-900">{product.name}</h1><p>{product.description}</p><p className="text-sm">Ambalaj: {product.packaging||"Teklif sırasında belirlenir"}</p><p className="font-semibold">Fiyat için teklif isteyiniz.</p><label className="block">Miktar <input type="number" min={1} max={999999} value={qty} onChange={e=>setQty(normalizeQuantity(Number(e.target.value)))} className="ml-2 w-24 rounded border p-2"/></label>
 <div className="flex flex-wrap gap-2"><button className="rounded-lg bg-[#db2775] px-4 py-3 text-sm font-semibold text-white" onClick={()=>{addItem({id:product.id,slug:product.slug,title:product.name,category:product.categoryName,quantity:qty,image:product.image,catalogCode:product.catalogCode});setAdded(true);}}>Teklif Sepetine Ekle</button><a href={url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-green-700 px-4 py-3 text-sm font-semibold text-white">WhatsApp ile Teklif Al</a></div>{added&&<p role="status" className="text-sm text-green-700">Teklif sepeti güncellendi.</p>}<ProductCartLink/></div></div>
 <div className="mt-10 rounded-2xl border bg-white p-6"><h2 className="text-xl font-bold">Teknik özellikler</h2><ul className="mt-4 list-disc pl-5 space-y-2">{product.features.map((f,i)=><li key={i}>{f}</li>)}</ul>{product.whatIsIt&&<p className="mt-4">{product.whatIsIt}</p>}{product.whyUsed&&<p className="mt-4">{product.whyUsed}</p>}{product.source&&<p className="mt-4 text-xs text-slate-500">Kaynak: {product.source}</p>}</div></section>;
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { notFound, useParams } from "next/navigation";
import { MessageCircle, FileText, CheckCircle2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getProductCategoryBySlug, getProductsByCategory } from "@/content/products";
import { useProductQuoteCart, ProductCartLink, normalizeQuantity } from "@/components/quote/product-quote-cart";

export default function CategoryDetailPage() {
  const params = useParams<{ slug: string }>();
  const category = getProductCategoryBySlug(params.slug);
  const rawProducts = useMemo(() => getProductsByCategory(params.slug), [params.slug]);
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const subCategories = useMemo(() => Array.from(new Set(rawProducts.flatMap(p => p.subCategory ? [p.subCategory] : []))).sort((a,b)=>a.localeCompare(b,"tr")), [rawProducts]);
  const [page, setPage] = useState(1);
  const pageSize = 24;
  const brands = useMemo(() => Array.from(new Set(rawProducts.flatMap(p => p.brand ? [p.brand] : []))).sort(), [rawProducts]);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return rawProducts.filter(p => (!brand || p.brand === brand) && (!subCategory || p.subCategory === subCategory) && (!q || [p.name,p.brand,p.catalogCode,p.subCategory,p.description].filter(Boolean).join(" ").toLocaleLowerCase("tr-TR").includes(q)));
  }, [rawProducts, query, brand, subCategory]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleProducts = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);



  const { items, addItem, storageWarning } = useProductQuoteCart();
  const [addedProducts, setAddedProducts] = useState<Record<string, boolean>>({});
  const addedTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    setAddedProducts({});
    setQuery(""); setBrand(""); setSubCategory(""); setPage(1);
    return () => {
      Object.values(addedTimers.current).forEach(clearTimeout);
      addedTimers.current = {};
    };
  }, [params.slug]);

  const showAdded = (id: string) => {
    if (addedTimers.current[id]) clearTimeout(addedTimers.current[id]);
    setAddedProducts(previous => ({ ...previous, [id]: true }));
    addedTimers.current[id] = setTimeout(() => {
      setAddedProducts(previous => ({ ...previous, [id]: false }));
      delete addedTimers.current[id];
    }, 2500);
  };
  const [quantities, setQuantities] = useState<{ [key: string]: number }>(
    Object.fromEntries(rawProducts.map((p) => [p.id, 1]))
  );

  const handleQuantityChange = (id: string, val: number) => {
    setQuantities((prev) => ({ ...prev, [id]: normalizeQuantity(val) }));
  };

  if (!category) notFound();

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Üst Banner Alanı */}
      <section className="border-b border-slate-200 bg-white pt-24 pb-12 lg:pt-28 lg:pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumb
            items={[
              { label: "Ürünler", href: "/urunler" },
              { label: category.title },
            ]}
          />
          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {category.title}
            </h1>
            <p className="text-base text-slate-600">
              {category.description || "Bu kategorideki profesyonel ürünleri inceleyip teklif sepetine ekleyebilir ve WhatsApp üzerinden hızlıca teklif talep edebilirsiniz."}
            </p>
          </div>
          <ProductCartLink />
          {storageWarning && <p role="status" className="text-sm text-slate-600">Sepet bu tarayıcıda kalıcı kaydedilemiyor; sayfayı yenilemeyin.</p>}
        </div>
      </section>

      {/* Ürün listesi ve teklif sepeti */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <label className="min-w-48 flex-1 text-sm font-medium text-slate-700">Ürün, marka veya katalog numarası
              <input type="search" value={query} onChange={e => {setQuery(e.target.value);setPage(1);}} placeholder="Örn. DLAB, 025.01.100" className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
            {brands.length > 0 && <label className="text-sm font-medium text-slate-700">Marka
              <select value={brand} onChange={e => {setBrand(e.target.value);setPage(1);}} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"><option value="">Tüm markalar</option>{brands.map(b => <option key={b} value={b}>{b}</option>)}</select>
            </label>}
            <label className="text-sm font-medium text-slate-700">Alt kategori<select value={subCategory} onChange={e=>{setSubCategory(e.target.value);setPage(1);}} className="mt-1 block max-w-full rounded-lg border border-slate-300 px-3 py-2"><option value="">Tümü</option>{subCategories.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
            <p role="status" className="py-2 text-sm text-slate-600">{filtered.length} ürün seçeneği</p>
          </div>
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-slate-500">Aramanıza uygun ürün bulunamadı.</p>
              <Link
                href="/urunler"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#db2775] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" /> Tüm Ürünlere Dön
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {visibleProducts.map((product) => {
                const qty = quantities[product.id] || 1;
                const cartQuantity = items.find(item => item.id === product.id)?.quantity || 0;
                const justAdded = !!addedProducts[product.id] && cartQuantity > 0;
                const atLimit = cartQuantity >= 999999;
                const whatsappUrl = `https://wa.me/905522207270?text=${encodeURIComponent(
                  `*YENİ ÜRÜN TEKLİF TALEBİ*\n\n*Ürün:* ${product.name}\n*Marka:* ${product.brand || "Belirtilmedi"}\n*Katalog No:* ${product.catalogCode || "Belirtilmedi"}\n*Miktar:* ${qty} ${product.packaging ? `satış birimi (${product.packaging})` : "adet"}\n\nFiyat ve teslimat süresi hakkında bilgi rica ederim.`
                )}`;

                return (
                  <div
                    key={product.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md"
                  >
                    <div>
                      {/* Ürün Görseli */}
                      <div className="relative mb-4 h-44 w-full overflow-hidden rounded-xl bg-slate-100 border border-slate-100">
                        {product.image ? <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="z-10 object-contain bg-white"
                          unoptimized={product.image.startsWith("https://")}
                          onError={e => { e.currentTarget.style.visibility = "hidden"; }}
                        /> : null}
                        <span className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center text-xs text-slate-500">Görsel henüz eklenmedi</span>
                      </div>

                      {(product.brand || product.catalogCode) && <p className="mb-1 text-xs font-semibold text-[#db2775]">{[product.brand,product.catalogCode].filter(Boolean).join(" · ")}</p>}
                      <h3 className="font-display text-base font-bold text-slate-900">
                        <Link className="hover:text-[#db2775]" href={`/urunler/detay/${encodeURIComponent(product.slug)}`}>{product.name}</Link>
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                        {product.description}
                      </p>

                      {product.packaging && <p className="mt-2 text-xs text-slate-500">Ambalaj: {product.packaging}</p>}
                      {(product.imageNote || (product.source && product.source !== "Shopify CSV")) && <p className="mt-1 text-xs text-slate-500">{product.imageNote || "Katalog görseli ürün ailesini temsil edebilir."}</p>}
                      {/* Nedir / Neden Kullanılır */}
                      {(product.whatIsIt || product.whyUsed) && (
                        <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 space-y-1.5 border border-slate-100">
                          {product.whatIsIt && (
                            <p><strong>Nedir?</strong> {product.whatIsIt}</p>
                          )}
                          {product.whyUsed && (
                            <p><strong>Neden Kullanılır?</strong> {product.whyUsed}</p>
                          )}
                        </div>
                      )}

                      {/* Özellikler */}
                      {product.features && product.features.length > 0 && (
                        <div className="mt-4 space-y-1">
                          {product.features.slice(0, 3).map((feat, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-700">
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#db2775] shrink-0" />
                              <span className="line-clamp-1">{feat}</span>
                            </div>
                          ))}
                          {product.features.length > 3 && (
                            <details className="pt-1 text-xs text-slate-700">
                              <summary className="cursor-pointer font-medium text-[#db2775]">Diğer teknik özellikler</summary>
                              <ul className="mt-2 space-y-1 pl-4 list-disc">
                                {product.features.slice(3).map((feat, idx) => <li key={idx}>{feat}</li>)}
                              </ul>
                            </details>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 space-y-4">
                      {cartQuantity > 0 && (
                        <Link href="/teklif-sepeti" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#db2775] hover:underline">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Sepetinizde {cartQuantity} adet var · Sepeti Gör
                        </Link>
                      )}
                      {/* Manuel Adet Girişi */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700">Adet:</span>
                        <input
                          type="number"
                          min="1"
                          max="999999"
                          step="1"
                          aria-label={`${product.name} adedi`}
                          value={qty}
                          onChange={(e) => handleQuantityChange(product.id, parseInt(e.target.value) || 1)}
                          className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-center text-sm font-medium text-slate-900 focus:border-[#db2775] focus:outline-none"
                        />
                      </div>

                      {/* Butonlar: Teklif Sepetine Ekle + WhatsApp */}
                      <div className="grid gap-2">
                        <button
                          type="button"
                          disabled={atLimit}
                          aria-label={`${product.name}: ${atLimit ? "Adet sınırına ulaşıldı" : `${qty} adet teklif sepetine ekle`}`}
                          onClick={() => {
                            addItem({
                              id: product.id,
                              slug: product.slug,
                              title: product.name,
                              category: product.categoryName,
                              quantity: qty,
                              image: product.image,
                              catalogCode: product.catalogCode,
                            });
                            showAdded(product.id);
                          }}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#db2775] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#be185d]"
                        >
                          {justAdded
                            ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            : <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />}
                          {atLimit ? "Adet Sınırına Ulaşıldı" : justAdded ? "Sepete Eklendi" : "Teklif Sepetine Ekle"}
                        </button>

                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
                          title="WhatsApp ile Teklif Al"
                          aria-label={`${product.name}: WhatsApp ile teklif al`}
                        >
                          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                          Teklif Al
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {pageCount > 1 && <nav aria-label="Ürün sayfaları" className="mt-8 flex items-center justify-center gap-4">
            <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40">Önceki</button>
            <span className="text-sm text-slate-600">{currentPage} / {pageCount}</span>
            <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40">Sonraki</button>
          </nav>}
        </section>
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Search, SlidersHorizontal, ShoppingCart, Star, Heart, ArrowLeft } from 'lucide-react';

const sectionTheme: Record<string, {
  gradient: string; accent: string; badge: string;
  btn: string; dot: string; border: string;
}> = {
  men: {
    gradient: 'from-blue-900 via-indigo-900 to-slate-900',
    accent: 'text-blue-400',
    badge: 'bg-blue-900/50 text-blue-300 border border-blue-700',
    btn: 'bg-blue-600 hover:bg-blue-500',
    dot: 'bg-blue-500',
    border: 'border-blue-500',
  },
  women: {
    gradient: 'from-rose-900 via-pink-900 to-purple-900',
    accent: 'text-rose-400',
    badge: 'bg-rose-900/50 text-rose-300 border border-rose-700',
    btn: 'bg-rose-600 hover:bg-rose-500',
    dot: 'bg-rose-500',
    border: 'border-rose-500',
  },
  kids: {
    gradient: 'from-amber-800 via-orange-800 to-yellow-900',
    accent: 'text-amber-400',
    badge: 'bg-amber-900/50 text-amber-300 border border-amber-700',
    btn: 'bg-amber-600 hover:bg-amber-500',
    dot: 'bg-amber-500',
    border: 'border-amber-500',
  },
};

export default function CategoryProductsPage() {
  const params = useParams();
  const router = useRouter();
  const section  = (params.section  as string) || 'men';
  const category = (params.category as string) || '';

  const [products,  setProducts]  = useState<any[]>([]);
  const [filtered,  setFiltered]  = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [sort,      setSort]      = useState('newest');
  const [priceMax,  setPriceMax]  = useState(100000);
  const [adding,    setAdding]    = useState<string | null>(null);
  const [addedMap,  setAddedMap]  = useState<Record<string, boolean>>({});
  const [wished,    setWished]    = useState<Record<string, boolean>>({});

  const theme = sectionTheme[section] || sectionTheme.men;
  const categoryLabel = category.charAt(0).toUpperCase() + category.slice(1);
  const sectionLabel  = section.charAt(0).toUpperCase() + section.slice(1);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?section=${section}&category=${categoryLabel}`)
      .then(r => r.json())
      .then(d => { setProducts(Array.isArray(d) ? d : []); setLoading(false); });
  }, [section, category]);

  useEffect(() => {
    let result = [...products];
    if (search) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.brand?.toLowerCase().includes(search.toLowerCase()) ||
        p.tags?.some((t: string) => t.toLowerCase().includes(search.toLowerCase()))
      );
    }
    result = result.filter(p => {
      const final = p.price * (1 - (p.discountPercent || 0) / 100);
      return final <= priceMax;
    });
    if (sort === 'price-low')  result.sort((a, b) => a.price*(1-a.discountPercent/100) - b.price*(1-b.discountPercent/100));
    if (sort === 'price-high') result.sort((a, b) => b.price*(1-b.discountPercent/100) - a.price*(1-a.discountPercent/100));
    if (sort === 'rating')     result.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
    if (sort === 'discount')   result.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
    if (sort === 'newest')     result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setFiltered(result);
  }, [products, search, sort, priceMax]);

  async function addToCart(e: React.MouseEvent, product: any) {
    e.preventDefault();
    e.stopPropagation();
    setAdding(product._id);
    const discountedPrice = product.price * (1 - (product.discountPercent || 0) / 100);
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: product._id,
        name: product.name,
        image: product.images?.[0] || '',
        price: discountedPrice,
        quantity: 1,
      }),
    });
    setAdding(null);
    if (res.status === 401) { router.push('/login'); return; }
    setAddedMap(p => ({ ...p, [product._id]: true }));
    setTimeout(() => setAddedMap(p => ({ ...p, [product._id]: false })), 2000);
    window.dispatchEvent(new Event('cartUpdated'));
  }

  function toggleWish(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    setWished(p => ({ ...p, [id]: !p[id] }));
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      {/* Hero Banner */}
      <div className={`bg-gradient-to-br ${theme.gradient} py-12 px-6 relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-10">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="absolute rounded-full bg-white"
              style={{ width: 60+i*50, height: 60+i*50, top: `${i*18}%`, right: `${i*12}%` }} />
          ))}
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm mb-4 opacity-70">
            <Link href="/home" className="hover:opacity-100 transition-opacity">Home</Link>
            <span>/</span>
            <Link href={`/shop/${section}`} className="hover:opacity-100 transition-opacity capitalize">{sectionLabel}</Link>
            <span>/</span>
            <span className="opacity-100 font-medium">{categoryLabel}</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => router.back()}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-4xl font-black">
                {sectionLabel}'s <span className={theme.accent}>{categoryLabel}</span>
              </h1>
              <p className="text-white/60 mt-1">
                {loading ? 'Loading...' : `${filtered.length} product${filtered.length !== 1 ? 's' : ''} found`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters Bar */}
        <div className="flex flex-wrap gap-3 mb-8 bg-gray-800/50 rounded-2xl p-4">
          {/* Search */}
          <div className="relative flex-1 min-w-56">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder={`Search ${categoryLabel.toLowerCase()}...`}
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors" />
          </div>
          {/* Sort */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-gray-400 flex-shrink-0" />
            <select value={sort} onChange={e => setSort(e.target.value)}
              className="bg-gray-700 border border-gray-600 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500">
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low → High</option>
              <option value="price-high">Price: High → Low</option>
              <option value="rating">Top Rated</option>
              <option value="discount">Best Discount</option>
            </select>
          </div>
          {/* Price Filter */}
          <div className="flex items-center gap-3 bg-gray-700 rounded-xl px-4 py-2">
            <span className="text-gray-400 text-sm whitespace-nowrap">Max ₹{priceMax.toLocaleString()}</span>
            <input type="range" min={500} max={100000} step={500} value={priceMax}
              onChange={e => setPriceMax(Number(e.target.value))}
              className="w-28 accent-indigo-500" />
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-gray-800 rounded-2xl overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-700" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-gray-700 rounded w-1/2" />
                  <div className="h-4 bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-gray-700 rounded w-1/3" />
                  <div className="h-9 bg-gray-700 rounded-xl mt-2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-24 bg-gray-800/30 rounded-3xl">
            <div className="text-7xl mb-4">🛍️</div>
            <h3 className="text-2xl font-bold text-white mb-2">No products found</h3>
            <p className="text-gray-400 mb-2">
              {products.length === 0
                ? 'Admin has not added products in this category yet.'
                : 'Try adjusting your search or filters.'}
            </p>
            {search && (
              <button onClick={() => setSearch('')} className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm underline">
                Clear search
              </button>
            )}
          </div>
        )}

        {/* Products Grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filtered.map((product: any) => {
              const discountedPrice = product.price * (1 - (product.discountPercent || 0) / 100);
              const isWished = wished[product._id];
              const isAdded  = addedMap[product._id];
              const isAdding = adding === product._id;
              return (
                <Link key={product._id} href={`/product/${product._id}`}
                  className="group bg-gray-800 rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-black/40 transition-all duration-300 hover:-translate-y-1 block">
                  {/* Image */}
                  <div className="relative aspect-square bg-gray-700 overflow-hidden">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-6xl opacity-30">🛍️</span>
                      </div>
                    )}
                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1">
                      {(product.discountPercent || 0) > 0 && (
                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                          -{product.discountPercent}%
                        </span>
                      )}
                      {product.isNewArrival && (
                        <span className="bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">NEW</span>
                      )}
                      {product.isFeatured && (
                        <span className="bg-yellow-500 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full">HOT</span>
                      )}
                    </div>
                    {/* Wishlist */}
                    <button onClick={e => toggleWish(e, product._id)}
                      className={`absolute top-3 right-3 p-1.5 rounded-full transition-all ${isWished ? 'bg-red-500 text-white' : 'bg-gray-900/70 text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100'}`}>
                      <Heart size={14} fill={isWished ? 'currentColor' : 'none'} />
                    </button>
                    {/* Quick view overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    {/* Stars */}
                    <div className="flex items-center gap-1 mb-1.5">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={11}
                          className={s <= Math.round(product.avgRating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'} />
                      ))}
                      <span className="text-gray-500 text-xs ml-1">({product.ratings?.length || 0})</span>
                    </div>
                    {/* Brand */}
                    {product.brand && <p className="text-xs text-gray-500 mb-0.5">{product.brand}</p>}
                    {/* Name */}
                    <h3 className="text-white font-semibold text-sm line-clamp-2 mb-2 group-hover:text-indigo-300 transition-colors leading-snug">
                      {product.name}
                    </h3>
                    {/* Price */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-white font-black text-base">₹{discountedPrice.toFixed(0)}</span>
                      {(product.discountPercent || 0) > 0 && (
                        <span className="text-gray-500 text-xs line-through">₹{product.price}</span>
                      )}
                    </div>
                    {/* Stock indicator */}
                    {product.stock <= 5 && product.stock > 0 && (
                      <p className="text-orange-400 text-xs mb-2">⚠️ Only {product.stock} left!</p>
                    )}
                    {product.stock === 0 && (
                      <p className="text-red-400 text-xs mb-2">❌ Out of stock</p>
                    )}
                    {/* Add to Cart Button */}
                    <button
                      onClick={e => addToCart(e, product)}
                      disabled={isAdding || product.stock === 0}
                      className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
                        ${isAdded
                          ? 'bg-green-600 text-white'
                          : product.stock === 0
                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            : `${theme.btn} text-white hover:scale-[1.02]`
                        }`}>
                      {isAdded ? (
                        <>✓ Added to Cart</>
                      ) : isAdding ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Adding...
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={15} />
                          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </>
                      )}
                    </button>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
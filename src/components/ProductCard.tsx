'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProductCard({ product }: { product: any }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [wished, setWished] = useState(false);
  const discountedPrice = product.price * (1 - product.discountPercent / 100);

  async function addToCart(e: React.MouseEvent) {
    e.preventDefault();
    setAdding(true);
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: product._id,
        name: product.name,
        image: product.images?.[0] || '',
        price: discountedPrice,
        quantity: 1
      })
    });
    if (res.status === 401) { router.push('/login'); return; }
    setAdding(false);
    window.dispatchEvent(new Event('cartUpdated'));
  }

  return (
    <Link href={`/product/${product._id}`}
      className="group bg-gray-800 rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-indigo-900/20 transition-all duration-300 hover:-translate-y-1 block">
      {/* Image */}
      <div className="relative aspect-square bg-gray-700 overflow-hidden">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">🛍️</div>
        )}
        {product.discountPercent > 0 && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{product.discountPercent}%
          </div>
        )}
        {product.isNewArrival  && (
          <div className="absolute top-3 right-10 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">NEW</div>
        )}
        <button onClick={e => { e.preventDefault(); setWished(!wished); }}
          className={`absolute top-3 right-3 p-1.5 rounded-full transition-all ${wished ? 'bg-red-500 text-white' : 'bg-gray-900/60 text-gray-300 hover:text-red-400'}`}>
          <Heart size={14} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>
      {/* Info */}
      <div className="p-4">
        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          {[1,2,3,4,5].map(s => (
            <Star key={s} size={12} className={s <= Math.round(product.avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'} />
          ))}
          <span className="text-xs text-gray-400 ml-1">({product.ratings?.length || 0})</span>
        </div>
        <p className="text-xs text-gray-500 mb-1">{product.brand}</p>
        <h3 className="text-white font-semibold text-sm line-clamp-2 mb-2 group-hover:text-indigo-300 transition-colors">
          {product.name}
        </h3>
        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-white font-bold">₹{discountedPrice.toFixed(0)}</span>
          {product.discountPercent > 0 && (
            <span className="text-gray-500 text-sm line-through">₹{product.price}</span>
          )}
        </div>
        {/* Add to Cart */}
        <button onClick={addToCart} disabled={adding}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-xl transition-all hover:scale-[1.02]">
          <ShoppingCart size={16} />
          {adding ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </Link>
  );
}
'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { ShoppingCart, Zap, Star, Share2, ChevronLeft, ChevronRight, MessageCircle, ThumbsUp } from 'lucide-react';

export default function ProductDetailPage() {
  const { id } = useParams();
  const router  = useRouter();

  const [product,     setProduct]     = useState<any>(null);
  const [selectedImg, setSelectedImg] = useState(0);
  const [zoomed,      setZoomed]      = useState(false);
  const [zoomPos,     setZoomPos]     = useState({ x: 0, y: 0 });
  const [qty,         setQty]         = useState(1);
  const [adding,      setAdding]      = useState(false);
  const [added,       setAdded]       = useState(false);

  // Rating state
  const [userRating,  setUserRating]  = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review,      setReview]      = useState('');
  const [submitting,  setSubmitting]  = useState(false);
  const [submitted,   setSubmitted]   = useState(false);
  const [rateError,   setRateError]   = useState('');
  const [showAllReviews, setShowAllReviews] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`).then(r => r.json()).then(setProduct);
  }, [id]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoomPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top)  / rect.height) * 100,
    });
  }

  async function addToCart() {
    setAdding(true);
    const discountedPrice = product.price * (1 - product.discountPercent / 100);
    const res = await fetch('/api/cart', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product._id, name: product.name, image: product.images?.[0] || '', price: discountedPrice, quantity: qty }),
    });
    if (res.status === 401) { router.push('/login'); return; }
    setAdding(false); setAdded(true);
    setTimeout(() => setAdded(false), 2500);
    window.dispatchEvent(new Event('cartUpdated'));
  }

  async function buyNow() {
    await addToCart();
    router.push('/dashboard/cart');
  }

  async function submitRating() {
    if (!userRating) { setRateError('Please select a star rating'); return; }
    setSubmitting(true); setRateError('');
    const res = await fetch(`/api/products/${id}/rate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: userRating, review }),
    });
    const data = await res.json();
    if (!res.ok) {
      setRateError(data.error || 'Failed to submit rating');
      if (res.status === 401) router.push('/login');
      setSubmitting(false); return;
    }
    setSubmitting(false); setSubmitted(true);
    // Refresh product to show new rating
    fetch(`/api/products/${id}`).then(r => r.json()).then(setProduct);
    setTimeout(() => setSubmitted(false), 3000);
  }

  if (!product) return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  const discountedPrice = product.price * (1 - product.discountPercent / 100);
  const images = product.images?.length > 0 ? product.images : [''];
  const reviews = product.ratings || [];
  const displayedReviews = showAllReviews ? reviews : reviews.slice(0, 4);

  // Rating breakdown
  const ratingBreakdown = [5,4,3,2,1].map(star => ({
    star,
    count: reviews.filter((r: any) => r.rating === star).length,
    pct: reviews.length > 0 ? (reviews.filter((r: any) => r.rating === star).length / reviews.length) * 100 : 0,
  }));

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 lg:px-16 py-12">

        {/* ── Product Top Section ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 mb-16">

          {/* Image Gallery */}
          <div className="space-y-4">
            <div
              className="relative aspect-square bg-gray-800 rounded-3xl overflow-hidden cursor-zoom-in border border-gray-700"
              onMouseEnter={() => setZoomed(true)}
              onMouseLeave={() => setZoomed(false)}
              onMouseMove={handleMouseMove}>
              {images[selectedImg] ? (
                <img src={images[selectedImg]} alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300"
                  style={zoomed ? { transform: 'scale(2.2)', transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` } : {}} />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl opacity-20">🛍️</div>
              )}
              {product.discountPercent > 0 && (
                <div className="absolute top-4 left-4 bg-red-500 text-white font-black px-3 py-1.5 rounded-xl text-sm shadow-lg">
                  -{product.discountPercent}% OFF
                </div>
              )}
              {images.length > 1 && (
                <>
                  <button onClick={() => setSelectedImg(i => (i - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-gray-900/80 hover:bg-gray-700 p-2.5 rounded-full transition-colors">
                    <ChevronLeft size={18} />
                  </button>
                  <button onClick={() => setSelectedImg(i => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-gray-900/80 hover:bg-gray-700 p-2.5 rounded-full transition-colors">
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
              <p className="absolute bottom-3 right-3 text-xs text-gray-400 bg-gray-900/70 px-2.5 py-1 rounded-lg">
                🔍 Hover to zoom
              </p>
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img: string, i: number) => (
                  <button key={i} onClick={() => setSelectedImg(i)}
                    className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${i === selectedImg ? 'border-indigo-500 scale-105' : 'border-gray-700 hover:border-gray-500'}`}>
                    {img ? <img src={img} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full bg-gray-700 flex items-center justify-center">🛍️</div>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-indigo-900/50 text-indigo-300 border border-indigo-700 text-xs font-bold px-3 py-1 rounded-full capitalize">{product.section}</span>
                <span className="bg-gray-700 text-gray-300 text-xs font-bold px-3 py-1 rounded-full capitalize">{product.category}</span>
              </div>
              <p className="text-indigo-400 text-sm font-bold uppercase tracking-wider mb-2">{product.brand}</p>
              <h1 className="text-4xl font-black text-white leading-tight">{product.name}</h1>
            </div>

            {/* Rating Summary */}
            <div className="flex items-center gap-4 bg-gray-800/60 rounded-2xl p-4 border border-gray-700">
              <div className="text-center">
                <p className="text-5xl font-black text-white">{product.avgRating?.toFixed(1) || '0.0'}</p>
                <div className="flex items-center gap-0.5 mt-1 justify-center">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={16}
                      className={s <= Math.round(product.avgRating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'} />
                  ))}
                </div>
                <p className="text-gray-400 text-xs mt-1">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
              </div>
              <div className="flex-1 space-y-1.5">
                {ratingBreakdown.map(r => (
                  <div key={r.star} className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-3">{r.star}</span>
                    <Star size={11} className="text-yellow-400 fill-yellow-400 flex-shrink-0" />
                    <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                        style={{ width: `${r.pct}%` }} />
                    </div>
                    <span className="text-xs text-gray-500 w-5 text-right">{r.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6">
              <div className="flex items-end gap-4">
                <span className="text-5xl font-black text-white">₹{discountedPrice.toFixed(0)}</span>
                {product.discountPercent > 0 && (
                  <>
                    <span className="text-gray-500 text-2xl line-through mb-1">₹{product.price}</span>
                    <span className="text-green-400 font-bold text-lg mb-1">
                      Save ₹{(product.price - discountedPrice).toFixed(0)}
                    </span>
                  </>
                )}
              </div>
              <p className="mt-2 text-sm font-medium">
                {product.stock > 0
                  ? <span className="text-green-400">✅ In Stock ({product.stock} units left)</span>
                  : <span className="text-red-400">❌ Out of Stock</span>}
              </p>
            </div>

            {/* Description */}
            <p className="text-gray-300 leading-relaxed text-base">{product.description}</p>

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag: string) => (
                  <span key={tag} className="bg-gray-800 border border-gray-700 text-gray-300 text-xs px-3 py-1.5 rounded-full">#{tag}</span>
                ))}
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-5">
              <span className="text-gray-300 font-semibold">Quantity:</span>
              <div className="flex items-center gap-3 bg-gray-800 border border-gray-700 rounded-xl p-1">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-9 h-9 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center font-black text-lg transition-colors">−</button>
                <span className="text-white font-black text-lg w-8 text-center">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  className="w-9 h-9 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center font-black text-lg transition-colors">+</button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button onClick={addToCart} disabled={adding || product.stock === 0}
                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-base transition-all transform active:scale-95 disabled:opacity-50
                  ${added ? 'bg-green-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white border-2 border-gray-600'}`}>
                <ShoppingCart size={20} />
                {added ? '✓ Added to Cart!' : adding ? 'Adding...' : 'Add to Cart'}
              </button>
              <button onClick={buyNow} disabled={product.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white py-4 rounded-2xl font-black text-base transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 shadow-xl shadow-indigo-900/30">
                <Zap size={20} />
                Buy Now
              </button>
            </div>

            <button onClick={() => { navigator.clipboard.writeText(window.location.href); alert('Link copied!'); }}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-medium">
              <Share2 size={16} /> Share this product
            </button>
          </div>
        </div>

        {/* ── Reviews Section ── */}
        <div className="border-t border-gray-800 pt-14 space-y-10">
          <h2 className="text-3xl font-black text-white flex items-center gap-3">
            <MessageCircle size={30} className="text-indigo-400" />
            Customer Reviews
            <span className="text-gray-500 text-xl font-normal">({reviews.length})</span>
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* ── Write a Review ── */}
            <div className="bg-gray-800 border border-gray-700 rounded-3xl p-8 shadow-xl h-fit">
              <h3 className="text-xl font-black text-white mb-6">Write a Review</h3>

              {/* Star Selector */}
              <div className="mb-6">
                <p className="text-gray-300 text-sm font-semibold mb-3">Your Rating *</p>
                <div className="flex items-center gap-2">
                  {[1,2,3,4,5].map(s => (
                    <button
                      key={s}
                      onClick={() => setUserRating(s)}
                      onMouseEnter={() => setHoverRating(s)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-all hover:scale-125 active:scale-110">
                      <Star
                        size={36}
                        className={`transition-colors ${
                          s <= (hoverRating || userRating)
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-600'
                        }`}
                      />
                    </button>
                  ))}
                  {(hoverRating || userRating) > 0 && (
                    <span className="text-yellow-400 font-bold text-sm ml-2">
                      {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][hoverRating || userRating]}
                    </span>
                  )}
                </div>
              </div>

              {/* Review Text */}
              <div className="mb-6">
                <p className="text-gray-300 text-sm font-semibold mb-3">Your Review (optional)</p>
                <textarea
                  value={review}
                  onChange={e => setReview(e.target.value)}
                  placeholder="Share your experience with this product... What did you like? How is the quality? Would you recommend it?"
                  rows={5}
                  maxLength={500}
                  className="w-full bg-gray-700 border-2 border-gray-600 focus:border-indigo-500 text-white rounded-2xl px-4 py-3 text-sm focus:outline-none transition-all resize-none placeholder-gray-500"
                />
                <p className="text-gray-500 text-xs text-right mt-1">{review.length}/500</p>
              </div>

              {rateError && (
                <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-xl mb-4 text-sm">
                  ⚠️ {rateError}
                </div>
              )}

              {submitted && (
                <div className="bg-green-900/30 border border-green-700 text-green-300 px-4 py-3 rounded-xl mb-4 text-sm">
                  ✅ Review submitted successfully! Thank you.
                </div>
              )}

              <button onClick={submitRating} disabled={submitting || !userRating}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-4 rounded-2xl transition-all hover:scale-[1.01] text-base">
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </span>
                ) : '⭐ Submit Review'}
              </button>

              <p className="text-gray-500 text-xs text-center mt-3">
                You must be logged in to submit a review.
                <br />Editing a previous review will replace your old one.
              </p>
            </div>

            {/* ── Reviews List ── */}
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="bg-gray-800 border border-gray-700 rounded-3xl p-10 text-center">
                  <p className="text-5xl mb-4">💬</p>
                  <p className="text-xl font-bold text-white mb-2">No reviews yet</p>
                  <p className="text-gray-400">Be the first to review this product!</p>
                </div>
              ) : (
                <>
                  {displayedReviews.map((r: any, i: number) => (
                    <div key={i} className="bg-gray-800 border border-gray-700 rounded-2xl p-6 hover:border-gray-600 transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-black text-white text-sm flex-shrink-0">
                            {r.userName?.[0]?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <p className="text-white font-bold text-sm">{r.userName || 'Anonymous'}</p>
                            <p className="text-gray-500 text-xs">
                              {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : 'Recently'}
                            </p>
                          </div>
                        </div>
                        {/* Stars */}
                        <div className="flex items-center gap-1 bg-yellow-900/30 border border-yellow-700/50 px-2.5 py-1 rounded-xl">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} size={12}
                              className={s <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'} />
                          ))}
                          <span className="text-yellow-400 text-xs font-bold ml-1">{r.rating}.0</span>
                        </div>
                      </div>
                      {r.review && (
                        <p className="text-gray-300 text-sm leading-relaxed pl-13">{r.review}</p>
                      )}
                    </div>
                  ))}

                  {reviews.length > 4 && (
                    <button
                      onClick={() => setShowAllReviews(!showAllReviews)}
                      className="w-full py-3.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white rounded-2xl text-sm font-bold transition-all">
                      {showAllReviews
                        ? '▲ Show Less'
                        : `▼ Show All ${reviews.length} Reviews`}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
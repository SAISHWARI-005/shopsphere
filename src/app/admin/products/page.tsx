'use client';
import { useEffect, useState, useRef } from 'react';
import { Plus, Trash2, X, Star, Edit, Upload, Link, Image } from 'lucide-react';

const SECTIONS = ['men', 'women', 'kids'];
const DEFAULT_CATS = ['Clothing', 'Footwear', 'Eyewear', 'Watches'];

const emptyForm = {
  name: '', description: '', brand: '', price: '',
  discountPercent: '0', section: 'men', category: 'Clothing',
  stock: '20', tags: '', images: '',
  isFeatured: false, isNewArrival: true,
};

export default function AdminProductsPage() {
  const [products,       setProducts]       = useState<any[]>([]);
  const [categories,     setCategories]     = useState<any[]>([]);
  const [activeTab,      setActiveTab]      = useState<'products'|'categories'>('products');
  const [showModal,      setShowModal]      = useState(false);
  const [editProduct,    setEditProduct]    = useState<any>(null);
  const [pForm,          setPForm]          = useState({ ...emptyForm });
  const [newCat,         setNewCat]         = useState({ name: '', section: 'men', icon: '' });
  const [saving,         setSaving]         = useState(false);
  const [searchTerm,     setSearchTerm]     = useState('');
  const [filterSection,  setFilterSection]  = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [imagePreview,   setImagePreview]   = useState<string[]>([]);
  const [uploadedUrls,   setUploadedUrls]   = useState<string[]>([]);
  const [uploading,      setUploading]      = useState(false);
  const [imgTab,         setImgTab]         = useState<'url'|'device'>('url');
  const [dragOver,       setDragOver]       = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function fetchAll() {
    const [p, c] = await Promise.all([
      fetch('/api/products').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]);
    setProducts(Array.isArray(p) ? p : []);
    setCategories(Array.isArray(c) ? c : []);
  }
  useEffect(() => { fetchAll(); }, []);

  // Combine URL images + uploaded device images for preview
  useEffect(() => {
    const urlList  = pForm.images.split(',').map(s => s.trim()).filter(Boolean);
    const combined = [...urlList, ...uploadedUrls];
    setImagePreview(combined);
  }, [pForm.images, uploadedUrls]);

  function openAddModal() {
    setPForm({ ...emptyForm });
    setEditProduct(null);
    setUploadedUrls([]);
    setImgTab('url');
    setShowModal(true);
  }

  function openEditModal(product: any) {
    const existingImages = product.images || [];
    // Separate local uploads from URLs
    const localImgs = existingImages.filter((u: string) => u.startsWith('/uploads/'));
    const urlImgs   = existingImages.filter((u: string) => !u.startsWith('/uploads/'));
    setPForm({
      name:            product.name || '',
      description:     product.description || '',
      brand:           product.brand || '',
      price:           String(product.price || ''),
      discountPercent: String(product.discountPercent || 0),
      section:         product.section || 'men',
      category:        product.category || 'Clothing',
      stock:           String(product.stock || 0),
      tags:            product.tags?.join(', ') || '',
      images:          urlImgs.join(', '),
      isFeatured:      product.isFeatured || false,
      isNewArrival:    product.isNewArrival || false,
    });
    setUploadedUrls(localImgs);
    setEditProduct(product);
    setImgTab('url');
    setShowModal(true);
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const validFiles = Array.from(files).filter(f => allowed.includes(f.type));
    if (validFiles.length === 0) {
      alert('Only JPG, PNG, and WebP images are allowed.');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      validFiles.forEach(file => formData.append('images', file));
      const res  = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.urls) {
        setUploadedUrls(prev => [...prev, ...data.urls]);
      } else {
        alert('Upload failed: ' + (data.error || 'Unknown error'));
      }
    } catch {
      alert('Upload failed. Check your connection.');
    } finally {
      setUploading(false);
    }
  }

  function removeImage(url: string) {
    // Remove from URL list
    const urlList = pForm.images.split(',').map(s => s.trim()).filter(Boolean);
    const newUrls = urlList.filter(u => u !== url);
    setPForm(p => ({ ...p, images: newUrls.join(', ') }));
    // Remove from uploaded list
    setUploadedUrls(prev => prev.filter(u => u !== url));
  }

  async function saveProduct() {
    if (!pForm.name || !pForm.price) { alert('Name and price are required'); return; }
    setSaving(true);
    const urlImages = pForm.images.split(',').map(s => s.trim()).filter(Boolean);
    const allImages = [...urlImages, ...uploadedUrls];
    const payload = {
      name: pForm.name, description: pForm.description, brand: pForm.brand,
      price: Number(pForm.price), discountPercent: Number(pForm.discountPercent),
      section: pForm.section, category: pForm.category, stock: Number(pForm.stock),
      tags:    pForm.tags.split(',').map(s => s.trim()).filter(Boolean),
      images:  allImages,
      isFeatured: pForm.isFeatured, isNewArrival: pForm.isNewArrival,
    };
    if (editProduct) {
      await fetch(`/api/products/${editProduct._id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch('/api/products', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }
    setSaving(false);
    setShowModal(false);
    fetchAll();
  }

  async function deleteProduct(id: string) {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    fetchAll();
  }

  async function addCategory() {
    if (!newCat.name.trim()) return;
    await fetch('/api/categories', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCat),
    });
    setNewCat({ name: '', section: 'men', icon: '' });
    fetchAll();
  }

  async function deleteCategory(id: string) {
    if (!confirm('Delete this category?')) return;
    await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    fetchAll();
  }

  const filteredProducts = products.filter(p => {
    const matchSearch = !searchTerm ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchSection  = filterSection  === 'all' || p.section  === filterSection;
    const matchCategory = filterCategory === 'all' || p.category === filterCategory;
    return matchSearch && matchSection && matchCategory;
  });

  const sectionColor: Record<string, string> = {
    men:   'bg-blue-900/40 text-blue-300 border border-blue-700',
    women: 'bg-rose-900/40 text-rose-300 border border-rose-700',
    kids:  'bg-amber-900/40 text-amber-300 border border-amber-700',
  };

  const set = (k: string, v: any) => setPForm(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Products</h1>
          <p className="text-gray-400 text-sm mt-1">{products.length} total products</p>
        </div>
        <button onClick={openAddModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02]">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-700 pb-0">
        {(['products', 'categories'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 text-sm font-medium capitalize rounded-t-xl transition-all border-b-2 -mb-px
              ${activeTab === tab ? 'bg-gray-800 text-white border-indigo-500' : 'text-gray-400 hover:text-white border-transparent'}`}>
            {tab} {tab === 'products' ? `(${products.length})` : `(${categories.length})`}
          </button>
        ))}
      </div>

      {/* ── PRODUCTS TAB ── */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 bg-gray-800/50 rounded-xl p-4">
            <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="flex-1 min-w-48 bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-indigo-500" />
            <select value={filterSection} onChange={e => setFilterSection(e.target.value)}
              className="bg-gray-700 border border-gray-600 text-white rounded-xl px-3 py-2 text-sm focus:outline-none">
              <option value="all">All Sections</option>
              {SECTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}
              className="bg-gray-700 border border-gray-600 text-white rounded-xl px-3 py-2 text-sm focus:outline-none">
              <option value="all">All Categories</option>
              {DEFAULT_CATS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <p className="text-sm text-gray-400">{filteredProducts.length} products found</p>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProducts.map((p: any) => {
              const finalPrice = p.price * (1 - (p.discountPercent || 0) / 100);
              return (
                <div key={p._id}
                  className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700 hover:border-gray-500 transition-all group hover:shadow-xl hover:shadow-black/30 hover:-translate-y-0.5">
                  <div className="relative h-48 bg-gray-700 overflow-hidden">
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl opacity-20">🛍️</div>
                    )}
                    <div className="absolute top-3 left-3 flex flex-col gap-1">
                      {(p.discountPercent||0) > 0 && (
                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">-{p.discountPercent}%</span>
                      )}
                      {p.isFeatured && <span className="bg-yellow-500 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full">🔥 HOT</span>}
                      {p.isNewArrival && <span className="bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">✨ NEW</span>}
                    </div>
                    <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEditModal(p)}
                        className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => deleteProduct(p._id)}
                        className="p-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500 mb-0.5">{p.brand}</p>
                        <h3 className="text-white font-semibold text-sm line-clamp-1">{p.name}</h3>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize flex-shrink-0 ${sectionColor[p.section]}`}>{p.section}</span>
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={10} className={s <= Math.round(p.avgRating||0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'} />
                      ))}
                      <span className="text-gray-500 text-xs ml-1">({p.ratings?.length||0})</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-black">₹{finalPrice.toFixed(0)}</span>
                        {(p.discountPercent||0) > 0 && <span className="text-gray-500 text-xs line-through">₹{p.price}</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full capitalize">{p.category}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${p.stock > 0 ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
                          {p.stock > 0 ? `${p.stock} left` : 'OOS'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">🛍️</p>
              <p className="text-lg font-bold text-white mb-1">No products found</p>
              <p className="text-sm">Try adjusting filters or add new products</p>
            </div>
          )}
        </div>
      )}

      {/* ── CATEGORIES TAB ── */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-2xl p-6">
            <h3 className="font-bold text-white mb-4">Add New Category</h3>
            <div className="flex flex-wrap gap-3">
              <input value={newCat.name} onChange={e => setNewCat(p => ({...p, name: e.target.value}))}
                placeholder="Category name (e.g. Bags)"
                className="flex-1 min-w-48 bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
              <input value={newCat.icon} onChange={e => setNewCat(p => ({...p, icon: e.target.value}))}
                placeholder="Emoji (e.g. 👜)"
                className="w-32 bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
              <select value={newCat.section} onChange={e => setNewCat(p => ({...p, section: e.target.value}))}
                className="bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none">
                {SECTIONS.map(s => <option key={s}>{s}</option>)}
              </select>
              <button onClick={addCategory}
                className="bg-green-600 hover:bg-green-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors">
                + Add
              </button>
            </div>
          </div>
          {SECTIONS.map(section => {
            const sectionCats = categories.filter(c => c.section === section);
            const colors: Record<string,string> = { men:'text-blue-400', women:'text-rose-400', kids:'text-amber-400' };
            return (
              <div key={section} className="bg-gray-800 rounded-2xl p-6">
                <h3 className={`font-bold mb-4 capitalize text-lg ${colors[section]}`}>{section}'s Custom Categories</h3>
                {sectionCats.length === 0 ? (
                  <p className="text-gray-500 text-sm">No custom categories for {section} yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    {sectionCats.map(cat => (
                      <div key={cat._id} className="flex items-center gap-2 bg-gray-700 border border-gray-600 rounded-xl px-4 py-2.5">
                        {cat.icon && <span>{cat.icon}</span>}
                        <span className="text-white text-sm font-medium">{cat.name}</span>
                        <button onClick={() => deleteCategory(cat._id)} className="text-gray-500 hover:text-red-400 transition-colors ml-1">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── MODAL ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4 py-6">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
              <h2 className="text-xl font-bold text-white">
                {editProduct ? '✏️ Edit Product' : '➕ Add New Product'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white p-1 hover:bg-gray-700 rounded-lg transition-colors">
                <X size={22} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1">

              {/* ── IMAGE SECTION ── */}
              <div className="space-y-3">
                <label className="text-sm text-gray-300 font-semibold block">Product Images</label>

                {/* Tab switcher */}
                <div className="flex gap-1 bg-gray-800 p-1 rounded-xl w-fit">
                  <button onClick={() => setImgTab('url')}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all
                      ${imgTab === 'url' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}>
                    <Link size={12} /> Image URLs
                  </button>
                  <button onClick={() => setImgTab('device')}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all
                      ${imgTab === 'device' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}>
                    <Upload size={12} /> Upload from Device
                  </button>
                </div>

                {/* URL Input */}
                {imgTab === 'url' && (
                  <div>
                    <textarea
                      value={pForm.images}
                      onChange={e => set('images', e.target.value)}
                      placeholder="https://images.unsplash.com/photo-xxx?w=500, https://..."
                      rows={3}
                      className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                    />
                    <p className="text-xs text-gray-500 mt-1.5">
                      💡 Get free images from{' '}
                      <a href="https://unsplash.com" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">unsplash.com</a>
                      {' '}— right click → Copy image address
                    </p>
                  </div>
                )}

                {/* Device Upload */}
                {imgTab === 'device' && (
                  <div>
                    {/* Drop Zone */}
                    <div
                      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={e => {
                        e.preventDefault();
                        setDragOver(false);
                        handleFileUpload(e.dataTransfer.files);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
                        ${dragOver
                          ? 'border-indigo-400 bg-indigo-900/20'
                          : 'border-gray-600 hover:border-indigo-500 hover:bg-gray-800/50'}`}
                    >
                      {uploading ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                          <p className="text-indigo-400 text-sm font-medium">Uploading...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-12 h-12 bg-indigo-900/40 rounded-xl flex items-center justify-center">
                            <Upload size={24} className="text-indigo-400" />
                          </div>
                          <p className="text-white font-medium text-sm">Drop images here or click to browse</p>
                          <p className="text-gray-500 text-xs">JPG, PNG, WebP supported · Multiple files allowed</p>
                        </div>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/jpg"
                      multiple
                      className="hidden"
                      onChange={e => handleFileUpload(e.target.files)}
                    />
                    <p className="text-xs text-gray-500 mt-1.5">
                      Images are saved to <span className="text-gray-300">/public/uploads/</span> folder in your project.
                    </p>
                  </div>
                )}

                {/* Combined Image Preview */}
                {imagePreview.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 mb-2 font-medium">
                      {imagePreview.length} image{imagePreview.length !== 1 ? 's' : ''} added:
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      {imagePreview.map((url, i) => (
                        <div key={i} className="relative group/img">
                          <div className="w-20 h-20 bg-gray-700 rounded-xl overflow-hidden border-2 border-gray-600 hover:border-indigo-400 transition-colors">
                            <img
                              src={url} alt={`Image ${i+1}`}
                              className="w-full h-full object-cover"
                              onError={e => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect fill="%23374151" width="80" height="80"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%236b7280" font-size="11">Error</text></svg>';
                              }}
                            />
                          </div>
                          {/* Remove button */}
                          <button
                            onClick={() => removeImage(url)}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-400 text-white rounded-full flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity shadow-lg">
                            <X size={10} />
                          </button>
                          {i === 0 && (
                            <span className="absolute bottom-1 left-1 bg-indigo-600 text-white text-xs px-1 py-0.5 rounded font-bold leading-none">
                              Main
                            </span>
                          )}
                          {/* Device upload badge */}
                          {url.startsWith('/uploads/') && (
                            <span className="absolute top-1 left-1 bg-green-600 text-white text-xs px-1 py-0.5 rounded font-bold leading-none">
                              <Image size={8} />
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Product Name */}
              <div>
                <label className="text-sm text-gray-400 mb-1 block font-medium">Product Name *</label>
                <input value={pForm.name} onChange={e => set('name', e.target.value)}
                  placeholder="e.g. Classic Oxford Shirt"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
              </div>

              {/* Description */}
              <div>
                <label className="text-sm text-gray-400 mb-1 block font-medium">Description *</label>
                <textarea value={pForm.description} onChange={e => set('description', e.target.value)}
                  placeholder="Describe the product, materials, features..."
                  rows={3}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
              </div>

              {/* Brand + Section + Category */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-gray-400 mb-1 block font-medium">Brand</label>
                  <input value={pForm.brand} onChange={e => set('brand', e.target.value)}
                    placeholder="Nike, Zara..."
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block font-medium">Section</label>
                  <select value={pForm.section} onChange={e => set('section', e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none">
                    {SECTIONS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block font-medium">Category</label>
                  <input value={pForm.category} onChange={e => set('category', e.target.value)}
                    placeholder="Clothing..."
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              {/* Price + Discount + Stock */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-gray-400 mb-1 block font-medium">Price (₹) *</label>
                  <input type="number" value={pForm.price} onChange={e => set('price', e.target.value)}
                    placeholder="1999"
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block font-medium">Discount %</label>
                  <input type="number" min="0" max="90" value={pForm.discountPercent}
                    onChange={e => set('discountPercent', e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block font-medium">Stock</label>
                  <input type="number" value={pForm.stock} onChange={e => set('stock', e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              {/* Price Preview */}
              {pForm.price && (
                <div className="bg-gray-800 border border-gray-700 rounded-xl p-3 flex items-center gap-3">
                  <span className="text-gray-400 text-sm">Final price:</span>
                  <span className="text-white font-black text-lg">
                    ₹{(Number(pForm.price) * (1 - Number(pForm.discountPercent||0)/100)).toFixed(0)}
                  </span>
                  {Number(pForm.discountPercent) > 0 && (
                    <>
                      <span className="text-gray-500 text-sm line-through">₹{pForm.price}</span>
                      <span className="text-green-400 text-sm font-medium">
                        Save ₹{(Number(pForm.price) * Number(pForm.discountPercent||0)/100).toFixed(0)}
                      </span>
                    </>
                  )}
                </div>
              )}

              {/* Tags */}
              <div>
                <label className="text-sm text-gray-400 mb-1 block font-medium">Tags (comma separated)</label>
                <input value={pForm.tags} onChange={e => set('tags', e.target.value)}
                  placeholder="casual, summer, cotton"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
              </div>

              {/* Toggles */}
              <div className="flex gap-6">
                <label className="flex items-center gap-3 cursor-pointer" onClick={() => set('isFeatured', !pForm.isFeatured)}>
                  <div className={`w-11 h-6 rounded-full transition-colors relative ${pForm.isFeatured ? 'bg-yellow-500' : 'bg-gray-600'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow ${pForm.isFeatured ? 'left-6' : 'left-1'}`} />
                  </div>
                  <span className="text-sm text-gray-300">🔥 Featured</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer" onClick={() => set('isNewArrival', !pForm.isNewArrival)}>
                  <div className={`w-11 h-6 rounded-full transition-colors relative ${pForm.isNewArrival ? 'bg-green-500' : 'bg-gray-600'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow ${pForm.isNewArrival ? 'left-6' : 'left-1'}`} />
                  </div>
                  <span className="text-sm text-gray-300">✨ New Arrival</span>
                </label>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 p-6 border-t border-gray-700 flex-shrink-0">
              <button onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-xl text-sm font-medium transition-colors">
                Cancel
              </button>
              <button onClick={saveProduct} disabled={saving}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white py-3 rounded-xl text-sm font-bold transition-all">
                {saving ? 'Saving...' : editProduct ? '✅ Update Product' : '✅ Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
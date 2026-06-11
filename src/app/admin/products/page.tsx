'use client';
import { useEffect, useState, useRef } from 'react';
import { Plus, Trash2, X, Star, Edit, Upload, Link as LinkIcon, FileSpreadsheet, Download, AlertCircle, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import * as XLSX from 'xlsx';

const SECTIONS    = ['men', 'women', 'kids'];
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
  const [activeTab,      setActiveTab]      = useState<'products'|'categories'|'import'>('products');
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
  const fileInputRef    = useRef<HTMLInputElement>(null);

  // Import state
  const [importFile,     setImportFile]     = useState<File | null>(null);
  const [importPreview,  setImportPreview]  = useState<any[]>([]);
  const [importErrors,   setImportErrors]   = useState<string[]>([]);
  const [importing,      setImporting]      = useState(false);
  const [importResult,   setImportResult]   = useState<{ inserted: number; skipped: number; errors: string[] } | null>(null);
  const [importDragOver, setImportDragOver] = useState(false);
  const [showPreview,    setShowPreview]    = useState(false);
  const importFileRef   = useRef<HTMLInputElement>(null);

  async function fetchAll() {
    const [p, c] = await Promise.all([
      fetch('/api/products').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]);
    setProducts(Array.isArray(p) ? p : []);
    setCategories(Array.isArray(c) ? c : []);
  }
  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    const urlList  = pForm.images.split(',').map(s => s.trim()).filter(Boolean);
    const combined = [...urlList, ...uploadedUrls];
    setImagePreview(combined);
  }, [pForm.images, uploadedUrls]);

  // ── PARSE imported file ──────────────────────────────────
  function parseFile(file: File) {
    setImportFile(file);
    setImportResult(null);
    setImportErrors([]);
    setShowPreview(false);

    const ext = file.name.split('.').pop()?.toLowerCase();
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        let data: any[] = [];

        if (ext === 'json') {
          const text = e.target?.result as string;
          const parsed = JSON.parse(text);
          data = Array.isArray(parsed) ? parsed : [parsed];
        } else if (ext === 'csv' || ext === 'xlsx' || ext === 'xls') {
          const binary = e.target?.result;
          const workbook = XLSX.read(binary, { type: ext === 'csv' ? 'string' : 'binary' });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          data = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        }

        const errors: string[] = [];
        const valid: any[] = [];

        data.forEach((row: any, i: number) => {
          const name     = row.name     || row.Name     || row.NAME;
          const price    = row.price    || row.Price    || row.PRICE;
          const section  = row.section  || row.Section  || row.SECTION;
          const category = row.category || row.Category || row.CATEGORY;

          if (!name)     { errors.push(`Row ${i+2}: Missing "name" column`); return; }
          if (!price)    { errors.push(`Row ${i+2}: Missing "price" column`); return; }
          if (!section)  { errors.push(`Row ${i+2}: Missing "section" column`); return; }
          if (!category) { errors.push(`Row ${i+2}: Missing "category" column`); return; }
          if (!['men','women','kids'].includes(String(section).toLowerCase())) {
            errors.push(`Row ${i+2}: Invalid section "${section}" — use men, women, or kids`); return;
          }

          valid.push({
            name:            String(name).trim(),
            description:     String(row.description || row.Description || '').trim(),
            brand:           String(row.brand || row.Brand || '').trim(),
            price:           Number(price),
            discountPercent: Number(row.discountPercent || row.discount || row.Discount || 0),
            section:         String(section).toLowerCase().trim(),
            category:        String(category).trim(),
            stock:           Number(row.stock || row.Stock || 20),
            isFeatured:      String(row.isFeatured || row.featured || '').toLowerCase() === 'true' || row.isFeatured === 1,
            isNewArrival:    String(row.isNewArrival || row.newArrival || 'true').toLowerCase() !== 'false',
            tags:            String(row.tags || row.Tags || '').split(',').map((t: string) => t.trim()).filter(Boolean),
            images:          String(row.images || row.Images || row.image || '').split(',').map((u: string) => u.trim()).filter(Boolean),
            avgRating:       Number(row.avgRating || 0),
          });
        });

        setImportPreview(valid);
        setImportErrors(errors);
        if (valid.length > 0) setShowPreview(true);

      } catch (err: any) {
        setImportErrors([`Failed to parse file: ${err.message}`]);
        setImportPreview([]);
      }
    };

    if (ext === 'json' || ext === 'csv') {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  }

  async function handleImport() {
    if (importPreview.length === 0) return;
    setImporting(true);
    try {
      const res = await fetch('/api/admin/products/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: importPreview }),
      });
      const data = await res.json();
      setImportResult(data);
      if (data.inserted > 0) {
        fetchAll();
        setImportPreview([]);
        setImportFile(null);
        setShowPreview(false);
      }
    } catch {
      setImportErrors(['Network error. Please try again.']);
    } finally {
      setImporting(false);
    }
  }

  function resetImport() {
    setImportFile(null);
    setImportPreview([]);
    setImportErrors([]);
    setImportResult(null);
    setShowPreview(false);
    if (importFileRef.current) importFileRef.current.value = '';
  }

  // ── PRODUCT FORM ──────────────────────────────────────────
  function openAddModal() {
    setPForm({ ...emptyForm });
    setEditProduct(null);
    setUploadedUrls([]);
    setImgTab('url');
    setShowModal(true);
  }

  function openEditModal(product: any) {
    const existingImages = product.images || [];
    const localImgs = existingImages.filter((u: string) => u.startsWith('/uploads/'));
    const urlImgs   = existingImages.filter((u: string) => !u.startsWith('/uploads/'));
    setPForm({
      name:            product.name            || '',
      description:     product.description     || '',
      brand:           product.brand           || '',
      price:           String(product.price    || ''),
      discountPercent: String(product.discountPercent || 0),
      section:         product.section         || 'men',
      category:        product.category        || 'Clothing',
      stock:           String(product.stock    || 0),
      tags:            product.tags?.join(', ') || '',
      images:          urlImgs.join(', '),
      isFeatured:      product.isFeatured      || false,
      isNewArrival:    product.isNewArrival     || false,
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
    if (validFiles.length === 0) { alert('Only JPG, PNG, WebP images are allowed.'); return; }
    setUploading(true);
    const formData = new FormData();
    validFiles.forEach(file => formData.append('images', file));
    const res  = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json();
    if (data.urls) setUploadedUrls(prev => [...prev, ...data.urls]);
    setUploading(false);
  }

  function removeImage(url: string) {
    const urlList = pForm.images.split(',').map(s => s.trim()).filter(Boolean).filter(u => u !== url);
    setPForm(p => ({ ...p, images: urlList.join(', ') }));
    setUploadedUrls(prev => prev.filter(u => u !== url));
  }

  async function saveProduct() {
    if (!pForm.name || !pForm.price) { alert('Name and price are required'); return; }
    setSaving(true);
    const allImages = [...pForm.images.split(',').map(s => s.trim()).filter(Boolean), ...uploadedUrls];
    const payload = {
      name: pForm.name, description: pForm.description, brand: pForm.brand,
      price: Number(pForm.price), discountPercent: Number(pForm.discountPercent),
      section: pForm.section, category: pForm.category, stock: Number(pForm.stock),
      tags: pForm.tags.split(',').map(s => s.trim()).filter(Boolean),
      images: allImages, isFeatured: pForm.isFeatured, isNewArrival: pForm.isNewArrival,
    };
    const url    = editProduct ? `/api/products/${editProduct._id}` : '/api/products';
    const method = editProduct ? 'PUT' : 'POST';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    setSaving(false); setShowModal(false); fetchAll();
  }

  async function deleteProduct(id: string) {
    if (!confirm('Delete this product?')) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    fetchAll();
  }

  async function addCategory() {
    if (!newCat.name.trim()) return;
    await fetch('/api/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newCat) });
    setNewCat({ name: '', section: 'men', icon: '' });
    fetchAll();
  }

  async function deleteCategory(id: string) {
    if (!confirm('Delete this category?')) return;
    await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    fetchAll();
  }

  const filteredProducts = products.filter(p => {
    const matchSearch   = !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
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

      {/* ── Header ── */}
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

      {/* ── Tabs ── */}
      <div className="flex gap-2 border-b border-gray-700">
        {([
          { key: 'products',   label: `Products (${products.length})`,     icon: '🛍️' },
          { key: 'categories', label: `Categories (${categories.length})`, icon: '📂' },
          { key: 'import',     label: 'Bulk Import',                        icon: '📥' },
        ] as const).map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2.5 text-sm font-medium rounded-t-xl transition-all border-b-2 -mb-px flex items-center gap-1.5
              ${activeTab === tab.key ? 'bg-gray-800 text-white border-indigo-500' : 'text-gray-400 hover:text-white border-transparent'}`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════
          PRODUCTS TAB
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 bg-gray-800/50 rounded-xl p-4">
            <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search products..."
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
                    {p.images?.[0]
                      ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      : <div className="w-full h-full flex items-center justify-center text-5xl opacity-20">🛍️</div>}
                    <div className="absolute top-3 left-3 flex flex-col gap-1">
                      {(p.discountPercent||0) > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">-{p.discountPercent}%</span>}
                      {p.isFeatured   && <span className="bg-yellow-500 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full">🔥 HOT</span>}
                      {p.isNewArrival && <span className="bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">✨ NEW</span>}
                    </div>
                    <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEditModal(p)} className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"><Edit size={14} /></button>
                      <button onClick={() => deleteProduct(p._id)} className="p-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"><Trash2 size={14} /></button>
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
                      {[1,2,3,4,5].map(s => <Star key={s} size={10} className={s <= Math.round(p.avgRating||0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'} />)}
                      <span className="text-gray-500 text-xs ml-1">({p.ratings?.length||0})</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-black">₹{finalPrice.toFixed(0)}</span>
                        {(p.discountPercent||0) > 0 && <span className="text-gray-500 text-xs line-through">₹{p.price}</span>}
                      </div>
                      <div className="flex gap-2">
                        <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full capitalize">{p.category}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${p.stock > 0 ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
                          {p.stock > 0 ? `${p.stock}` : 'OOS'}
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

      {/* ══════════════════════════════════════════════════════
          CATEGORIES TAB
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-2xl p-6">
            <h3 className="font-bold text-white mb-4">Add New Category</h3>
            <div className="flex flex-wrap gap-3">
              <input value={newCat.name} onChange={e => setNewCat(p => ({ ...p, name: e.target.value }))} placeholder="Category name"
                className="flex-1 min-w-48 bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
              <input value={newCat.icon} onChange={e => setNewCat(p => ({ ...p, icon: e.target.value }))} placeholder="Emoji (e.g. 👜)"
                className="w-32 bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
              <select value={newCat.section} onChange={e => setNewCat(p => ({ ...p, section: e.target.value }))}
                className="bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none">
                {SECTIONS.map(s => <option key={s}>{s}</option>)}
              </select>
              <button onClick={addCategory} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors">+ Add</button>
            </div>
          </div>
          {SECTIONS.map(section => {
            const sectionCats = categories.filter(c => c.section === section);
            const colors: Record<string,string> = { men:'text-blue-400', women:'text-rose-400', kids:'text-amber-400' };
            return (
              <div key={section} className="bg-gray-800 rounded-2xl p-6">
                <h3 className={`font-bold mb-4 capitalize text-lg ${colors[section]}`}>{section}'s Custom Categories</h3>
                {sectionCats.length === 0
                  ? <p className="text-gray-500 text-sm">No custom categories for {section} yet.</p>
                  : <div className="flex flex-wrap gap-3">
                      {sectionCats.map(cat => (
                        <div key={cat._id} className="flex items-center gap-2 bg-gray-700 border border-gray-600 rounded-xl px-4 py-2.5">
                          {cat.icon && <span>{cat.icon}</span>}
                          <span className="text-white text-sm font-medium">{cat.name}</span>
                          <button onClick={() => deleteCategory(cat._id)} className="text-gray-500 hover:text-red-400 transition-colors ml-1"><X size={14} /></button>
                        </div>
                      ))}
                    </div>
                }
              </div>
            );
          })}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          BULK IMPORT TAB
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'import' && (
        <div className="max-w-3xl mx-auto space-y-6">

          {/* Header Card */}
          <div className="bg-gradient-to-r from-indigo-900/60 to-purple-900/40 border border-indigo-700/50 rounded-2xl p-7 flex items-center gap-5">
            <div className="w-16 h-16 bg-indigo-600/40 rounded-2xl flex items-center justify-center flex-shrink-0">
              <FileSpreadsheet size={32} className="text-indigo-300" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white mb-1">Bulk Import Products</h2>
              <p className="text-indigo-200/70 text-sm leading-relaxed">
                Import multiple products at once — supports{' '}
                <span className="text-indigo-300 font-bold">.xlsx</span>,{' '}
                <span className="text-rose-300 font-bold">.csv</span>, and{' '}
                <span className="text-green-300 font-bold">.json</span> files.
              </p>
            </div>
          </div>

          {/* ── Upload Box ── */}
          <div className="bg-gray-800 border-2 border-gray-700 rounded-3xl p-8 shadow-2xl">
            {!importFile ? (
              /* Drop Zone */
              <div
                onDragOver={e => { e.preventDefault(); setImportDragOver(true); }}
                onDragLeave={() => setImportDragOver(false)}
                onDrop={e => {
                  e.preventDefault(); setImportDragOver(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) parseFile(file);
                }}
                onClick={() => importFileRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-300
                  ${importDragOver
                    ? 'border-indigo-400 bg-indigo-900/30 scale-[1.01]'
                    : 'border-gray-600 hover:border-indigo-500 hover:bg-gray-700/30 hover:scale-[1.005]'}`}>
                {/* Icon */}
                <div className={`mx-auto w-24 h-24 rounded-3xl flex items-center justify-center mb-6 transition-all ${importDragOver ? 'bg-indigo-600/40 scale-110' : 'bg-gray-700/60'}`}>
                  <FileSpreadsheet size={48} className={`transition-colors ${importDragOver ? 'text-indigo-300' : 'text-gray-400'}`} />
                </div>
                <h3 className="text-2xl font-black text-white mb-2">
                  {importDragOver ? '📂 Drop to Import!' : 'Drop your file here'}
                </h3>
                <p className="text-gray-400 text-base mb-8">or click anywhere to browse from your computer</p>
                {/* Format Badges */}
                <div className="flex justify-center gap-4 mb-6">
                  {[
                    { ext: '.xlsx', color: 'bg-emerald-900/50 border-emerald-600 text-emerald-300', icon: '📊' },
                    { ext: '.csv',  color: 'bg-blue-900/50 border-blue-600 text-blue-300',          icon: '📄' },
                    { ext: '.json', color: 'bg-purple-900/50 border-purple-600 text-purple-300',    icon: '{ }' },
                  ].map(f => (
                    <div key={f.ext} className={`flex items-center gap-2 border-2 ${f.color} px-5 py-2.5 rounded-xl font-bold text-sm`}>
                      <span>{f.icon}</span>
                      <span>{f.ext}</span>
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 text-xs">Max file size: 10MB</p>
              </div>
            ) : (
              /* File Loaded State */
              <div className="space-y-5">
                {/* File Info Bar */}
                <div className="flex items-center justify-between bg-gray-700/60 border border-gray-600 rounded-2xl px-5 py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-900/40 rounded-xl flex items-center justify-center">
                      <FileSpreadsheet size={22} className="text-green-400" />
                    </div>
                    <div>
                      <p className="text-white font-bold">{importFile.name}</p>
                      <p className="text-gray-400 text-xs">{(importFile.size / 1024).toFixed(1)} KB · Ready to import</p>
                    </div>
                  </div>
                  <button onClick={resetImport}
                    className="flex items-center gap-2 text-gray-400 hover:text-red-400 hover:bg-red-900/20 transition-all px-3 py-2 rounded-xl text-sm font-medium">
                    <X size={16} /> Change File
                  </button>
                </div>

                {/* Validation Summary */}
                {(importPreview.length > 0 || importErrors.length > 0) && (
                  <div className="flex gap-3 flex-wrap">
                    {importPreview.length > 0 && (
                      <div className="flex items-center gap-3 bg-green-900/30 border-2 border-green-700 px-5 py-3.5 rounded-2xl flex-1">
                        <div className="w-10 h-10 bg-green-800/50 rounded-xl flex items-center justify-center">
                          <CheckCircle size={20} className="text-green-400" />
                        </div>
                        <div>
                          <p className="text-green-300 font-black text-lg">{importPreview.length}</p>
                          <p className="text-green-400/70 text-xs font-medium">Valid products ready</p>
                        </div>
                      </div>
                    )}
                    {importErrors.length > 0 && (
                      <div className="flex items-center gap-3 bg-red-900/30 border-2 border-red-700 px-5 py-3.5 rounded-2xl flex-1">
                        <div className="w-10 h-10 bg-red-800/50 rounded-xl flex items-center justify-center">
                          <AlertCircle size={20} className="text-red-400" />
                        </div>
                        <div>
                          <p className="text-red-300 font-black text-lg">{importErrors.length}</p>
                          <p className="text-red-400/70 text-xs font-medium">Rows with errors</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Errors List */}
                {importErrors.length > 0 && (
                  <div className="bg-red-900/20 border border-red-800/50 rounded-2xl p-4 space-y-2">
                    <p className="text-red-300 font-bold text-sm mb-2 flex items-center gap-2">
                      <AlertCircle size={15} /> Issues Found
                    </p>
                    {importErrors.map((err, i) => (
                      <p key={i} className="text-red-300/80 text-xs flex items-start gap-2 pl-2">
                        <span className="text-red-500 flex-shrink-0">→</span> {err}
                      </p>
                    ))}
                  </div>
                )}

                {/* Preview Toggle */}
                {importPreview.length > 0 && (
                  <div>
                    <button onClick={() => setShowPreview(!showPreview)}
                      className="flex items-center gap-2 w-full bg-gray-700/50 hover:bg-gray-700 border border-gray-600 hover:border-gray-500 text-white px-5 py-3.5 rounded-2xl font-semibold text-sm transition-all">
                      {showPreview ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      {showPreview ? 'Hide' : 'Preview'} {importPreview.length} Products
                      <span className="ml-auto text-gray-400 text-xs font-normal">
                        Click to {showPreview ? 'collapse' : 'expand'}
                      </span>
                    </button>
                    {showPreview && (
                      <div className="mt-3 rounded-2xl overflow-hidden border border-gray-700 max-h-80 overflow-y-auto">
                        <table className="w-full text-xs">
                          <thead className="bg-gray-700/80 sticky top-0">
                            <tr>
                              {['#','Name','Brand','Section','Category','Price','Discount','Stock','🔥','✨'].map(h => (
                                <th key={h} className="px-3 py-3 text-left text-gray-300 font-bold whitespace-nowrap">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {importPreview.map((row, i) => (
                              <tr key={i} className={`border-t border-gray-700/50 hover:bg-gray-700/30 transition-colors ${i % 2 === 0 ? 'bg-gray-800' : 'bg-gray-800/50'}`}>
                                <td className="px-3 py-2.5 text-gray-500 font-mono">{i+1}</td>
                                <td className="px-3 py-2.5 text-white font-semibold max-w-32 truncate">{row.name}</td>
                                <td className="px-3 py-2.5 text-gray-400">{row.brand || '—'}</td>
                                <td className="px-3 py-2.5">
                                  <span className={`px-2 py-0.5 rounded-lg text-xs font-bold capitalize
                                    ${row.section==='men' ? 'bg-blue-900/60 text-blue-300' : row.section==='women' ? 'bg-rose-900/60 text-rose-300' : 'bg-amber-900/60 text-amber-300'}`}>
                                    {row.section}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-gray-300">{row.category}</td>
                                <td className="px-3 py-2.5 text-white font-bold">₹{row.price}</td>
                                <td className="px-3 py-2.5 text-gray-400">{row.discountPercent}%</td>
                                <td className="px-3 py-2.5 text-gray-400">{row.stock}</td>
                                <td className="px-3 py-2.5 text-center">{row.isFeatured ? '🔥' : <span className="text-gray-600">—</span>}</td>
                                <td className="px-3 py-2.5 text-center">{row.isNewArrival ? '✨' : <span className="text-gray-600">—</span>}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Import Button */}
                {importPreview.length > 0 && (
                  <button onClick={handleImport} disabled={importing}
                    className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:via-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white py-5 rounded-2xl font-black text-lg transition-all hover:scale-[1.01] hover:shadow-xl hover:shadow-indigo-900/40 shadow-lg">
                    {importing ? (
                      <>
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Importing {importPreview.length} Products...
                      </>
                    ) : (
                      <>
                        <Upload size={22} />
                        Import {importPreview.length} Products Now
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            <input ref={importFileRef} type="file" accept=".xlsx,.xls,.csv,.json" className="hidden"
              onChange={e => { const file = e.target.files?.[0]; if (file) parseFile(file); }} />
          </div>

          {/* Import Result */}
          {importResult && (
            <div className={`border-2 rounded-3xl p-8 ${importResult.inserted > 0 ? 'bg-green-900/20 border-green-600' : 'bg-red-900/20 border-red-600'}`}>
              <h3 className={`font-black text-2xl mb-5 flex items-center gap-3 ${importResult.inserted > 0 ? 'text-green-300' : 'text-red-300'}`}>
                {importResult.inserted > 0 ? <CheckCircle size={28} /> : <AlertCircle size={28} />}
                Import {importResult.inserted > 0 ? 'Successful!' : 'Completed with Issues'}
              </h3>
              <div className="flex gap-4 flex-wrap mb-4">
                <div className="bg-green-900/40 border border-green-700 rounded-2xl px-7 py-5 text-center">
                  <p className="text-5xl font-black text-green-400">{importResult.inserted}</p>
                  <p className="text-green-300/70 text-sm font-semibold mt-1">Products Imported</p>
                </div>
                {importResult.skipped > 0 && (
                  <div className="bg-red-900/40 border border-red-700 rounded-2xl px-7 py-5 text-center">
                    <p className="text-5xl font-black text-red-400">{importResult.skipped}</p>
                    <p className="text-red-300/70 text-sm font-semibold mt-1">Rows Skipped</p>
                  </div>
                )}
              </div>
              {importResult.errors?.length > 0 && (
                <div className="space-y-1.5 mb-5">
                  {importResult.errors.map((err, i) => (
                    <p key={i} className="text-red-300 text-xs flex items-start gap-2">
                      <AlertCircle size={12} className="flex-shrink-0 mt-0.5 text-red-400" /> {err}
                    </p>
                  ))}
                </div>
              )}
              {importResult.inserted > 0 && (
                <button onClick={() => { setImportResult(null); setActiveTab('products'); }}
                  className="bg-green-600 hover:bg-green-500 text-white px-7 py-3.5 rounded-2xl text-sm font-bold transition-all hover:scale-[1.02]">
                  View Imported Products →
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          ADD / EDIT PRODUCT MODAL
      ══════════════════════════════════════════════════════ */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4 py-6">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
              <h2 className="text-xl font-bold text-white">
                {editProduct ? '✏️ Edit Product' : '➕ Add New Product'}
              </h2>
              <button onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white p-1 hover:bg-gray-700 rounded-lg transition-colors">
                <X size={22} />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">

              {/* Images */}
              <div className="space-y-3">
                <label className="text-sm text-gray-300 font-semibold block">Product Images</label>
                <div className="flex gap-1 bg-gray-800 p-1 rounded-xl w-fit">
                  <button onClick={() => setImgTab('url')}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${imgTab==='url' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}>
                    <LinkIcon size={12} /> Image URLs
                  </button>
                  <button onClick={() => setImgTab('device')}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${imgTab==='device' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}>
                    <Upload size={12} /> Upload from Device
                  </button>
                </div>

                {imgTab === 'url' && (
                  <div>
                    <textarea value={pForm.images} onChange={e => set('images', e.target.value)}
                      placeholder="https://images.unsplash.com/photo-xxx, https://..." rows={3}
                      className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
                    <p className="text-xs text-gray-500 mt-1">
                      Get free images from{' '}
                      <a href="https://unsplash.com" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">unsplash.com</a>
                      {' '}— right click → Copy image address
                    </p>
                  </div>
                )}

                {imgTab === 'device' && (
                  <div>
                    <div
                      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={e => { e.preventDefault(); setDragOver(false); handleFileUpload(e.dataTransfer.files); }}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
                        ${dragOver ? 'border-indigo-400 bg-indigo-900/20' : 'border-gray-600 hover:border-indigo-500'}`}>
                      {uploading
                        ? <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                            <p className="text-indigo-400 text-sm">Uploading...</p>
                          </div>
                        : <div className="flex flex-col items-center gap-2">
                            <Upload size={24} className="text-indigo-400" />
                            <p className="text-white font-medium text-sm">Drop images or click to browse</p>
                            <p className="text-gray-500 text-xs">JPG, PNG, WebP</p>
                          </div>
                      }
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden"
                      onChange={e => handleFileUpload(e.target.files)} />
                  </div>
                )}

                {imagePreview.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 mb-2">{imagePreview.length} image(s) added:</p>
                    <div className="flex gap-2 flex-wrap">
                      {imagePreview.map((url, i) => (
                        <div key={i} className="relative group/img">
                          <div className="w-20 h-20 bg-gray-700 rounded-xl overflow-hidden border-2 border-gray-600 hover:border-indigo-400 transition-colors">
                            <img src={url} alt="" className="w-full h-full object-cover"
                              onError={e => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect fill="%23374151" width="80" height="80"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%236b7280" font-size="11">Error</text></svg>'; }} />
                          </div>
                          <button onClick={() => removeImage(url)}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-400 text-white rounded-full flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity shadow-lg">
                            <X size={10} />
                          </button>
                          {i === 0 && (
                            <span className="absolute bottom-1 left-1 bg-indigo-600 text-white text-xs px-1 py-0.5 rounded font-bold leading-none">Main</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Name */}
              <div>
                <label className="text-sm text-gray-400 mb-1 block font-medium">Product Name *</label>
                <input value={pForm.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Classic Oxford Shirt"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
              </div>

              {/* Description */}
              <div>
                <label className="text-sm text-gray-400 mb-1 block font-medium">Description *</label>
                <textarea value={pForm.description} onChange={e => set('description', e.target.value)}
                  placeholder="Describe the product, materials, features..." rows={3}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
              </div>

              {/* Brand + Section + Category */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-gray-400 mb-1 block font-medium">Brand</label>
                  <input value={pForm.brand} onChange={e => set('brand', e.target.value)} placeholder="Nike, Zara..."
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
                  <input value={pForm.category} onChange={e => set('category', e.target.value)} placeholder="Clothing..."
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              {/* Price + Discount + Stock */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-gray-400 mb-1 block font-medium">Price (₹) *</label>
                  <input type="number" value={pForm.price} onChange={e => set('price', e.target.value)} placeholder="1999"
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block font-medium">Discount %</label>
                  <input type="number" min="0" max="90" value={pForm.discountPercent} onChange={e => set('discountPercent', e.target.value)}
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
                    ₹{(Number(pForm.price) * (1 - Number(pForm.discountPercent||0) / 100)).toFixed(0)}
                  </span>
                  {Number(pForm.discountPercent) > 0 && (
                    <>
                      <span className="text-gray-500 text-sm line-through">₹{pForm.price}</span>
                      <span className="text-green-400 text-sm font-medium">
                        Save ₹{(Number(pForm.price) * Number(pForm.discountPercent||0) / 100).toFixed(0)}
                      </span>
                    </>
                  )}
                </div>
              )}

              {/* Tags */}
              <div>
                <label className="text-sm text-gray-400 mb-1 block font-medium">Tags (comma separated)</label>
                <input value={pForm.tags} onChange={e => set('tags', e.target.value)} placeholder="casual, summer, cotton"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
              </div>

              {/* Toggles */}
              <div className="flex gap-6">
                <label className="flex items-center gap-3 cursor-pointer" onClick={() => set('isFeatured', !pForm.isFeatured)}>
                  <div className={`w-11 h-6 rounded-full transition-colors relative ${pForm.isFeatured ? 'bg-yellow-500' : 'bg-gray-600'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${pForm.isFeatured ? 'left-6' : 'left-1'}`} />
                  </div>
                  <span className="text-sm text-gray-300">🔥 Featured</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer" onClick={() => set('isNewArrival', !pForm.isNewArrival)}>
                  <div className={`w-11 h-6 rounded-full transition-colors relative ${pForm.isNewArrival ? 'bg-green-500' : 'bg-gray-600'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${pForm.isNewArrival ? 'left-6' : 'left-1'}`} />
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

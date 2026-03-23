import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  X, 
  Image as ImageIcon,
  Link as LinkIcon,
  Check,
  AlertCircle
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp, 
  query, 
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../../firebase';
import { cn } from '../../lib/utils';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  linkUrl: string;
  isLinkEnabled: boolean;
  category: string;
  createdAt: any;
}

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    imageUrl: '',
    linkUrl: '',
    isLinkEnabled: false,
    category: 'SNEAKERS',
  });

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800000) { // ~800KB limit for Firestore safety
        alert('File is too large. Please upload an image smaller than 800KB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        imageUrl: product.imageUrl,
        linkUrl: product.linkUrl || '',
        isLinkEnabled: product.isLinkEnabled || false,
        category: product.category || 'SNEAKERS',
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: 0,
        imageUrl: '',
        linkUrl: '',
        isLinkEnabled: false,
        category: 'SNEAKERS',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), {
          ...formData,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'products'), {
          ...formData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">Product Management</h1>
            <p className="text-white/40 text-sm font-medium">Manage your shoe collection, prices, and links.</p>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full flex items-center gap-3 transition-all"
          >
            <Plus size={20} /> ADD NEW PRODUCT
          </button>
        </header>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-6 items-center justify-between bg-black border border-white/5 p-6 rounded-3xl">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
            <input 
              type="text" 
              placeholder="SEARCH PRODUCTS..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="flex gap-4">
            <button className="p-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-colors">
              <Filter size={18} />
            </button>
          </div>
        </div>

        {/* Products Table/Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white/5 aspect-[4/5] rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <motion.div 
                key={product.id}
                layout
                className="group bg-black border border-white/5 rounded-3xl overflow-hidden relative"
              >
                <div className="aspect-[4/5] overflow-hidden relative">
                  <img src={product.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" referrerPolicy="no-referrer" />
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenModal(product)}
                      className="p-2 bg-black/60 backdrop-blur-md hover:bg-blue-600 rounded-full transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="p-2 bg-black/60 backdrop-blur-md hover:bg-red-600 rounded-full transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold tracking-widest text-blue-500 uppercase">{product.category}</span>
                    <span className="text-sm font-black">₩{product.price.toLocaleString()}</span>
                  </div>
                  <h4 className="text-lg font-bold truncate">{product.name}</h4>
                  <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                    {product.isLinkEnabled ? (
                      <span className="flex items-center gap-1 text-emerald-500"><Check size={12} /> Link Active</span>
                    ) : (
                      <span className="flex items-center gap-1"><AlertCircle size={12} /> No Link</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
              >
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                  <h3 className="text-2xl font-black uppercase tracking-tighter">
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Product Name</label>
                      <input 
                        required
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                        placeholder="e.g. TVASkr Phantom X"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Category</label>
                      <select 
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                      >
                        <option value="SNEAKERS">SNEAKERS</option>
                        <option value="BOOTS">BOOTS</option>
                        <option value="SANDALS">SANDALS</option>
                        <option value="LIMITED">LIMITED</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Description</label>
                    <textarea 
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors h-32 resize-none"
                      placeholder="Describe the product features..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Price (₩)</label>
                      <input 
                        required
                        type="number" 
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: parseInt(e.target.value)})}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Product Image</label>
                      <div className="flex gap-4">
                        <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-xl overflow-hidden flex-shrink-0">
                          {formData.imageUrl ? (
                            <img src={formData.imageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-white/10">
                              <ImageIcon size={24} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="relative">
                            <input 
                              type="file" 
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                            <div className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-center font-bold hover:bg-white/10 transition-all">
                              UPLOAD IMAGE
                            </div>
                          </div>
                          <div className="relative">
                            <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                            <input 
                              type="url" 
                              value={formData.imageUrl}
                              onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-12 pr-4 text-[10px] focus:outline-none focus:border-blue-500 transition-colors"
                              placeholder="OR PASTE URL..."
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-white/5 rounded-3xl space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <LinkIcon size={20} className="text-blue-500" />
                        <div>
                          <p className="text-sm font-bold">External Link</p>
                          <p className="text-[10px] text-white/40 uppercase tracking-widest">Redirect to purchase page</p>
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={() => setFormData({...formData, isLinkEnabled: !formData.isLinkEnabled})}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all relative",
                          formData.isLinkEnabled ? "bg-blue-600" : "bg-white/10"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                          formData.isLinkEnabled ? "left-7" : "left-1"
                        )} />
                      </button>
                    </div>

                    {formData.isLinkEnabled && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Redirect URL</label>
                        <input 
                          type="url" 
                          value={formData.linkUrl}
                          onChange={(e) => setFormData({...formData, linkUrl: e.target.value})}
                          className="w-full bg-white/10 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                          placeholder="https://shop.example.com/product/..."
                        />
                      </div>
                    )}
                  </div>

                  <div className="pt-6 flex gap-4">
                    <button 
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-4 bg-white/5 hover:bg-white/10 rounded-xl font-bold transition-all"
                    >
                      CANCEL
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all"
                    >
                      {editingProduct ? 'UPDATE PRODUCT' : 'CREATE PRODUCT'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AdminLayout>
  );
};

export default AdminProducts;

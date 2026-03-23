import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Search, Filter, ChevronDown } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { cn } from '../lib/utils';

const Shop: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    const fetchProducts = async () => {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const categories = ['ALL', 'SNEAKERS', 'BOOTS', 'SANDALS', 'LIMITED'];

  const filteredProducts = products
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           p.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'ALL' || p.category?.toUpperCase() === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return b.createdAt?.seconds - a.createdAt?.seconds;
    });

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <section className="pt-40 pb-20 px-6 bg-[#050505]">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16"
          >
            <h1 className="text-sm font-bold tracking-[0.4em] text-blue-500 uppercase mb-4">Collection</h1>
            <h2 className="text-6xl font-black uppercase tracking-tighter">Shop <br />TVASkr</h2>
          </motion.div>

          {/* Filters & Search */}
          <div className="flex flex-col md:flex-row gap-8 items-center justify-between mb-12">
            <div className="flex flex-wrap gap-4 items-center">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-6 py-2 rounded-full text-xs font-bold tracking-widest transition-all border",
                    selectedCategory === cat 
                      ? "bg-blue-600 border-blue-600 text-white" 
                      : "bg-transparent border-white/10 text-white/50 hover:border-white/30"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex gap-4 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                <input 
                  type="text" 
                  placeholder="SEARCH PRODUCTS..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <div className="relative">
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-white/5 border border-white/10 rounded-full py-3 pl-6 pr-12 text-sm focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                >
                  <option value="newest">NEWEST</option>
                  <option value="price-low">PRICE: LOW TO HIGH</option>
                  <option value="price-high">PRICE: HIGH TO LOW</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" size={18} />
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="bg-white/5 aspect-[4/5] rounded-3xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {filteredProducts.map((product) => (
                <motion.div 
                  key={product.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="group bg-black border border-white/5 rounded-3xl overflow-hidden hover:border-blue-500/30 transition-colors"
                >
                  <div className="aspect-[4/5] overflow-hidden relative">
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button className="px-8 py-3 bg-white text-black font-bold rounded-full text-xs tracking-widest transform translate-y-4 group-hover:translate-y-0 transition-transform">
                        QUICK VIEW
                      </button>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold tracking-widest text-blue-500 uppercase">{product.category || 'Premium'}</span>
                      <span className="text-sm font-black">₩{product.price.toLocaleString()}</span>
                    </div>
                    <h4 className="text-lg font-bold group-hover:text-blue-500 transition-colors">{product.name}</h4>
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">{product.description}</p>
                    
                    <button className="w-full mt-6 py-3 bg-white/5 hover:bg-blue-600 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all">
                      <ShoppingBag size={16} /> ADD TO CART
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-gray-500 text-lg">검색 결과가 없습니다.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Shop;

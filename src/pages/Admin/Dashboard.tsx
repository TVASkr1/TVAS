import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, FileText, Users, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    products: 0,
    posts: 0,
    users: 0,
    views: 1240, // Placeholder
  });
  const [recentProducts, setRecentProducts] = useState<any[]>([]);
  const [recentPosts, setRecentPosts] = useState<any[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      const [productsSnap, postsSnap, usersSnap] = await Promise.all([
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'posts')),
        getDocs(collection(db, 'users'))
      ]);

      setStats({
        products: productsSnap.size,
        posts: postsSnap.size,
        users: usersSnap.size,
        views: 1240,
      });

      // Fetch recent items
      const recentProductsQuery = query(collection(db, 'products'), limit(5), orderBy('createdAt', 'desc'));
      const recentPostsQuery = query(collection(db, 'posts'), limit(5), orderBy('createdAt', 'desc'));
      
      const [recentProductsSnap, recentPostsSnap] = await Promise.all([
        getDocs(recentProductsQuery),
        getDocs(recentPostsQuery)
      ]);

      setRecentProducts(recentProductsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setRecentPosts(recentPostsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    fetchStats();
  }, []);

  const statCards = [
    { name: 'Total Products', value: stats.products, icon: ShoppingBag, color: 'text-blue-500', trend: '+12%', trendUp: true },
    { name: 'Total Posts', value: stats.posts, icon: FileText, color: 'text-emerald-500', trend: '+5%', trendUp: true },
    { name: 'Total Users', value: stats.users, icon: Users, color: 'text-purple-500', trend: '+2%', trendUp: true },
    { name: 'Site Views', value: stats.views, icon: TrendingUp, color: 'text-orange-500', trend: '-3%', trendUp: false },
  ];

  return (
    <AdminLayout>
      <div className="space-y-10">
        <header>
          <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">Admin Dashboard</h1>
          <p className="text-white/40 text-sm font-medium">Welcome back, TVASkr Admin. Here's what's happening today.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => (
            <motion.div 
              key={stat.name}
              whileHover={{ y: -5 }}
              className="bg-black border border-white/5 p-6 rounded-3xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl bg-white/5 ${stat.color}`}>
                  <stat.icon size={24} />
                </div>
                <div className={`flex items-center gap-1 text-xs font-bold ${stat.trendUp ? 'text-emerald-500' : 'text-red-500'}`}>
                  {stat.trend} {stat.trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                </div>
              </div>
              <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">{stat.name}</p>
              <h3 className="text-3xl font-black">{stat.value.toLocaleString()}</h3>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Recent Products */}
          <section className="bg-black border border-white/5 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-lg font-bold uppercase tracking-tighter">Recent Products</h3>
              <button className="text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors">View All</button>
            </div>
            <div className="divide-y divide-white/5">
              {recentProducts.map((product) => (
                <div key={product.id} className="p-6 flex items-center gap-4 hover:bg-white/5 transition-colors">
                  <img src={product.imageUrl} className="w-12 h-12 rounded-xl object-cover border border-white/10" referrerPolicy="no-referrer" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold truncate">{product.name}</p>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">{product.category || 'Premium'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black">₩{product.price.toLocaleString()}</p>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">
                      {product.createdAt?.seconds ? format(new Date(product.createdAt.seconds * 1000), 'MM.dd') : '03.23'}
                    </p>
                  </div>
                </div>
              ))}
              {recentProducts.length === 0 && <p className="p-10 text-center text-white/30 text-sm">No products found.</p>}
            </div>
          </section>

          {/* Recent Posts */}
          <section className="bg-black border border-white/5 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-lg font-bold uppercase tracking-tighter">Recent Posts</h3>
              <button className="text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors">View All</button>
            </div>
            <div className="divide-y divide-white/5">
              {recentPosts.map((post) => (
                <div key={post.id} className="p-6 flex items-center gap-4 hover:bg-white/5 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-blue-500 border border-white/10 overflow-hidden">
                    {post.imageUrl ? <img src={post.imageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" /> : <FileText size={20} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold truncate">{post.title}</p>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">{post.category || 'Journal'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">
                      {post.createdAt?.seconds ? format(new Date(post.createdAt.seconds * 1000), 'yyyy.MM.dd', { locale: ko }) : '2026.03.23'}
                    </p>
                  </div>
                </div>
              ))}
              {recentPosts.length === 0 && <p className="p-10 text-center text-white/30 text-sm">No posts found.</p>}
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;

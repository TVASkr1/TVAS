import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, ArrowRight, Calendar, User } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

const Journal: React.FC = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    };
    fetchPosts();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <section className="pt-40 pb-20 px-6 bg-[#050505]">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16 text-center"
          >
            <h1 className="text-sm font-bold tracking-[0.4em] text-blue-500 uppercase mb-4">Journal</h1>
            <h2 className="text-6xl font-black uppercase tracking-tighter">Stories <br />& Notices</h2>
            <p className="text-gray-400 mt-8 max-w-2xl mx-auto text-lg leading-relaxed">
              TVASkr의 새로운 소식과 브랜드 철학, 그리고 신발에 대한 깊이 있는 이야기를 전합니다.
            </p>
          </motion.div>

          {/* Posts Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white/5 aspect-[16/9] rounded-3xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {posts.map((post) => (
                <motion.article 
                  key={post.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="group cursor-pointer"
                >
                  <div className="aspect-[16/9] overflow-hidden rounded-3xl border border-white/5 relative mb-8">
                    <img 
                      src={post.imageUrl || `https://picsum.photos/seed/${post.id}/1200/800`} 
                      alt={post.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-6 left-6 px-4 py-2 bg-blue-600 rounded-full text-[10px] font-bold tracking-widest uppercase">
                      {post.category || 'Journal'}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 text-xs font-bold text-white/40 mb-4 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><Calendar size={14} className="text-blue-500" /> {post.createdAt?.seconds ? format(new Date(post.createdAt.seconds * 1000), 'yyyy. MM. dd', { locale: ko }) : '2026. 03. 23'}</span>
                    <span className="flex items-center gap-2"><User size={14} className="text-blue-500" /> TVASkr Editorial</span>
                  </div>
                  
                  <h3 className="text-3xl font-black uppercase tracking-tighter mb-4 group-hover:text-blue-500 transition-colors leading-tight">
                    {post.title}
                  </h3>
                  
                  <p className="text-gray-400 text-lg line-clamp-3 mb-8 leading-relaxed">
                    {post.content.replace(/<[^>]*>/g, '').substring(0, 200)}...
                  </p>
                  
                  <button className="flex items-center gap-3 text-sm font-bold tracking-widest hover:text-blue-500 transition-colors group">
                    READ FULL STORY <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                  </button>
                </motion.article>
              ))}
            </div>
          )}

          {!loading && posts.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-gray-500 text-lg">게시물이 없습니다.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Journal;

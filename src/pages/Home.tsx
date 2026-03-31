import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ShoppingBag, BookOpen, Star, Shield, Zap, Heart, Award, Activity, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { collection, query, limit, getDocs, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useSettings } from '../context/SettingsContext';

const ICONS = {
  Zap: Zap,
  Shield: Shield,
  Star: Star,
  Heart: Heart,
  Award: Award,
  Activity: Activity,
  Target: Target,
};

const Home: React.FC = () => {
  const { settings } = useSettings();
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [recentPosts, setRecentPosts] = useState<any[]>([]);
  const [features, setFeatures] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const productsQuery = query(collection(db, 'products'), limit(3), orderBy('createdAt', 'desc'));
      const postsQuery = query(collection(db, 'posts'), limit(2), orderBy('createdAt', 'desc'));
      
      const [productsSnap, postsSnap] = await Promise.all([
        getDocs(productsQuery),
        getDocs(postsQuery)
      ]);

      setFeaturedProducts(productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setRecentPosts(postsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    fetchData();

    // Features real-time sync
    const featuresQuery = query(collection(db, 'features'), orderBy('order', 'asc'));
    const unsubscribeFeatures = onSnapshot(featuresQuery, (snapshot) => {
      setFeatures(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribeFeatures();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white" style={{ fontFamily: settings.mainFont }}>
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 z-0">
          <img 
            src={settings.heroImageUrl || "https://picsum.photos/seed/shoes-hero/1920/1080?blur=2"} 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-6xl md:text-8xl font-black tracking-tighter mb-6 uppercase whitespace-pre-line"
          >
            {settings.heroTitle}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto mb-10 font-medium leading-relaxed whitespace-pre-line"
          >
            {settings.heroSubtitle}
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col md:flex-row items-center justify-center gap-6"
          >
            <Link 
              to="/shop" 
              className="px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full flex items-center gap-3 transition-all transform hover:scale-105"
            >
              {settings.heroCta} <ShoppingBag size={20} />
            </Link>
            <Link 
              to="/journal" 
              className="px-10 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-full flex items-center gap-3 transition-all backdrop-blur-md"
            >
              OUR STORY <BookOpen size={20} />
            </Link>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 1 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 text-white/30"
        >
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase">Scroll Down</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-blue-500 to-transparent" />
          
          <div className="flex flex-col items-center gap-4 mt-4">
            {settings.naverStoreUrl && (
              <a 
                href={settings.naverStoreUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm md:text-base font-bold tracking-widest uppercase text-white hover:bg-[#03C75A] border-2 border-[#03C75A] px-6 py-2 rounded-full transition-all flex items-center gap-2 whitespace-nowrap backdrop-blur-sm"
              >
                네이버 스마트스토어 바로가기 <span className="text-xs">▶</span>
              </a>
            )}
            {settings.coupangStoreUrl && (
              <a 
                href={settings.coupangStoreUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm md:text-base font-bold tracking-widest uppercase text-white hover:bg-[#E52528] border-2 border-[#E52528] px-6 py-2 rounded-full transition-all flex items-center gap-2 whitespace-nowrap backdrop-blur-sm"
              >
                쿠팡 바로가기 <span className="text-xs">▶</span>
              </a>
            )}
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-6 bg-black relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16">
          {features.length > 0 ? (
            features.map((feature) => {
              const IconComponent = ICONS[feature.iconName as keyof typeof ICONS] || Zap;
              return (
                <div key={feature.id} className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mb-8 border border-blue-500/20">
                    <IconComponent size={32} />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 uppercase tracking-tight">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                </div>
              );
            })
          ) : (
            // Fallback if no features in DB yet
            <>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mb-8 border border-blue-500/20">
                  <Zap size={32} />
                </div>
                <h3 className="text-2xl font-bold mb-4">INNOVATION</h3>
                <p className="text-gray-400 leading-relaxed">최첨단 소재와 인체공학적 설계를 통해 최상의 착화감을 제공합니다.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mb-8 border border-blue-500/20">
                  <Shield size={32} />
                </div>
                <h3 className="text-2xl font-bold mb-4">DURABILITY</h3>
                <p className="text-gray-400 leading-relaxed">시간이 흘러도 변치 않는 견고함으로 당신의 일상을 든든하게 지켜줍니다.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mb-8 border border-blue-500/20">
                  <Star size={32} />
                </div>
                <h3 className="text-2xl font-bold mb-4">PREMIUM</h3>
                <p className="text-gray-400 leading-relaxed">엄선된 최고급 가죽과 장인 정신이 깃든 디테일로 완성되었습니다.</p>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-32 px-6 bg-[#050505]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
            <div>
              <h2 className="text-sm font-bold tracking-[0.4em] text-blue-500 uppercase mb-4">New Arrivals</h2>
              <h3 className="text-5xl font-black uppercase tracking-tighter">Featured <br />Collection</h3>
            </div>
            <Link to="/shop" className="group flex items-center gap-3 text-sm font-bold tracking-widest hover:text-blue-500 transition-colors">
              VIEW ALL PRODUCTS <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {featuredProducts.length > 0 ? (
              featuredProducts.map((product) => (
                <motion.div 
                  key={product.id}
                  whileHover={{ y: -10 }}
                  className="group relative bg-black border border-white/5 rounded-3xl overflow-hidden"
                >
                  <div className="aspect-[4/5] overflow-hidden">
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-8">
                    <span className="text-[10px] font-bold tracking-widest text-blue-500 uppercase mb-2 block">{product.category || 'Premium'}</span>
                    <h4 className="text-xl font-bold mb-4">{product.name}</h4>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-black">₩{product.price.toLocaleString()}</span>
                      <Link 
                        to={product.isLinkEnabled ? product.linkUrl : `/shop`}
                        className="p-3 bg-white/5 hover:bg-blue-600 rounded-full transition-colors"
                      >
                        <ShoppingBag size={20} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              // Placeholder if no products
              [1, 2, 3].map((i) => (
                <div key={i} className="bg-white/5 aspect-[4/5] rounded-3xl animate-pulse" />
              ))
            )}
          </div>
        </div>
      </section>

      {/* Brand Story Teaser */}
      <section className="py-32 px-6 bg-black overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="aspect-square rounded-3xl overflow-hidden border border-white/10">
              <img 
                src={settings.aboutImageUrl || "https://picsum.photos/seed/brand-story/800/800"} 
                alt="Brand Story" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-blue-600/20 blur-[100px] rounded-full -z-10" />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-sm font-bold tracking-[0.4em] text-blue-500 uppercase mb-4">Our Philosophy</h2>
            <h3 className="text-5xl font-black uppercase tracking-tighter mb-8 leading-none whitespace-pre-line">
              {settings.aboutTitle}
            </h3>
            <p className="text-gray-400 text-lg mb-10 leading-relaxed whitespace-pre-line">
              {settings.aboutContent}
            </p>
            <Link to="/journal" className="inline-flex items-center gap-4 text-lg font-bold hover:text-blue-500 transition-colors group">
              READ OUR JOURNAL <ArrowRight className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;

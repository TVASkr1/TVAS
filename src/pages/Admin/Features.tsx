import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  X, 
  Zap, 
  Shield, 
  Star, 
  Heart, 
  Award, 
  Activity, 
  Target, 
  Check,
  MoveUp,
  MoveDown,
  Loader2
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';

const ICONS = {
  Zap: Zap,
  Shield: Shield,
  Star: Star,
  Heart: Heart,
  Award: Award,
  Activity: Activity,
  Target: Target,
};

const AdminFeatures: React.FC = () => {
  const [features, setFeatures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    iconName: 'Zap',
    order: 0,
  });

  useEffect(() => {
    const q = query(collection(db, 'features'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFeatures(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleOpenModal = (feature?: any) => {
    if (feature) {
      setEditingFeature(feature);
      setFormData({
        title: feature.title,
        description: feature.description,
        iconName: feature.iconName,
        order: feature.order,
      });
    } else {
      setEditingFeature(null);
      setFormData({
        title: '',
        description: '',
        iconName: 'Zap',
        order: features.length,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingFeature) {
        await updateDoc(doc(db, 'features', editingFeature.id), formData);
      } else {
        await addDoc(collection(db, 'features'), formData);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving feature:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this feature?')) {
      try {
        await deleteDoc(doc(db, 'features', id));
      } catch (error) {
        console.error('Error deleting feature:', error);
      }
    }
  };

  const moveOrder = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= features.length) return;

    const currentFeature = features[index];
    const otherFeature = features[newIndex];

    try {
      await Promise.all([
        updateDoc(doc(db, 'features', currentFeature.id), { order: otherFeature.order }),
        updateDoc(doc(db, 'features', otherFeature.id), { order: currentFeature.order })
      ]);
    } catch (error) {
      console.error('Error reordering features:', error);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">Feature Management</h1>
            <p className="text-white/40 text-sm font-medium">Manage the highlight features displayed on the Home page.</p>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full flex items-center gap-3 transition-all"
          >
            <Plus size={20} /> ADD NEW FEATURE
          </button>
        </header>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="animate-spin text-blue-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const IconComponent = ICONS[feature.iconName as keyof typeof ICONS] || Zap;
              return (
                <motion.div 
                  key={feature.id}
                  layout
                  className="bg-black border border-white/5 rounded-3xl p-8 relative group"
                >
                  <div className="flex items-start justify-between mb-6">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500 border border-blue-500/20">
                      <IconComponent size={24} />
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => moveOrder(index, 'up')}
                        disabled={index === 0}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-full disabled:opacity-20"
                      >
                        <MoveUp size={14} />
                      </button>
                      <button 
                        onClick={() => moveOrder(index, 'down')}
                        disabled={index === features.length - 1}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-full disabled:opacity-20"
                      >
                        <MoveDown size={14} />
                      </button>
                      <button 
                        onClick={() => handleOpenModal(feature)}
                        className="p-2 bg-white/5 hover:bg-blue-600 rounded-full"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDelete(feature.id)}
                        className="p-2 bg-white/5 hover:bg-red-600 rounded-full"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-3 uppercase tracking-tight">{feature.title}</h3>
                  <p className="text-white/40 text-sm leading-relaxed">{feature.description}</p>
                </motion.div>
              );
            })}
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
                className="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
              >
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                  <h3 className="text-2xl font-black uppercase tracking-tighter">
                    {editingFeature ? 'Edit Feature' : 'Add New Feature'}
                  </h3>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Feature Title</label>
                    <input 
                      required
                      type="text" 
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="e.g. INNOVATION"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Description</label>
                    <textarea 
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors h-24 resize-none"
                      placeholder="Describe this feature..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Select Icon</label>
                    <div className="grid grid-cols-4 gap-4">
                      {Object.entries(ICONS).map(([name, Icon]) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setFormData({...formData, iconName: name})}
                          className={`p-4 rounded-xl border flex items-center justify-center transition-all ${
                            formData.iconName === name 
                              ? "bg-blue-600 border-blue-500 text-white" 
                              : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                          }`}
                        >
                          <Icon size={20} />
                        </button>
                      ))}
                    </div>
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
                      {editingFeature ? 'UPDATE FEATURE' : 'CREATE FEATURE'}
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

export default AdminFeatures;

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Save, 
  Globe, 
  Palette, 
  Share2, 
  Type, 
  Instagram, 
  Facebook, 
  Twitter,
  CheckCircle2,
  Loader2,
  Image as ImageIcon
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { useSettings } from '../../context/SettingsContext';
import { cn } from '../../lib/utils';

const AdminSettings: React.FC = () => {
  const { settings, updateSettings, loading } = useSettings();
  const [formData, setFormData] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'heroImageUrl' | 'aboutImageUrl') => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800000) {
        alert('File is too large. Please upload an image smaller than 800KB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, [field]: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLayout><div className="flex items-center justify-center h-64"><Loader2 className="animate-spin text-blue-500" /></div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">Site Settings</h1>
            <p className="text-white/40 text-sm font-medium">Customize your website's appearance, SEO, and social links.</p>
          </div>
          <button 
            onClick={handleSubmit}
            disabled={saving}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold rounded-full flex items-center gap-3 transition-all"
          >
            {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            {saving ? 'SAVING...' : 'SAVE CHANGES'}
          </button>
        </header>

        {success && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl flex items-center gap-3 text-emerald-500 font-bold text-sm"
          >
            <CheckCircle2 size={20} /> Settings updated successfully!
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Visual Identity */}
          <section className="bg-black border border-white/5 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center gap-3">
              <Palette className="text-blue-500" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-tighter">Visual Identity</h3>
            </div>
            <div className="p-8 space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Theme Color (Background)</label>
                  <div className="flex gap-3">
                    <input 
                      type="color" 
                      value={formData.themeColor}
                      onChange={(e) => setFormData({...formData, themeColor: e.target.value})}
                      className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 cursor-pointer"
                    />
                    <input 
                      type="text" 
                      value={formData.themeColor}
                      onChange={(e) => setFormData({...formData, themeColor: e.target.value})}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 text-sm font-mono uppercase"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Accent Color (Blue)</label>
                  <div className="flex gap-3">
                    <input 
                      type="color" 
                      value={formData.accentColor}
                      onChange={(e) => setFormData({...formData, accentColor: e.target.value})}
                      className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 cursor-pointer"
                    />
                    <input 
                      type="text" 
                      value={formData.accentColor}
                      onChange={(e) => setFormData({...formData, accentColor: e.target.value})}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 text-sm font-mono uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Main Font Family</label>
                <div className="relative">
                  <Type className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <select 
                    value={formData.mainFont}
                    onChange={(e) => setFormData({...formData, mainFont: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                  >
                    <option value="Inter, sans-serif">Inter (Modern Sans)</option>
                    <option value="'Playfair Display', serif">Playfair Display (Elegant Serif)</option>
                    <option value="'JetBrains Mono', monospace">JetBrains Mono (Technical)</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* SEO & Meta */}
          <section className="bg-black border border-white/5 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center gap-3">
              <Globe className="text-blue-500" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-tighter">SEO & Metadata</h3>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Meta Title</label>
                <input 
                  type="text" 
                  value={formData.seoTitle}
                  onChange={(e) => setFormData({...formData, seoTitle: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="TVASkr Official Store"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Meta Description</label>
                <textarea 
                  value={formData.seoDescription}
                  onChange={(e) => setFormData({...formData, seoDescription: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors h-32 resize-none"
                  placeholder="Describe your brand for search engines..."
                />
              </div>
            </div>
          </section>

          {/* Home Page Content */}
          <section className="bg-black border border-white/5 rounded-3xl overflow-hidden lg:col-span-2">
            <div className="p-6 border-b border-white/5 flex items-center gap-3">
              <Palette className="text-blue-500" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-tighter">Home Page Content</h3>
            </div>
            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-white/20 uppercase tracking-[0.2em]">Hero Section</h4>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Hero Background Image</label>
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-xl overflow-hidden flex-shrink-0">
                        {formData.heroImageUrl ? (
                          <img src={formData.heroImageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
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
                            onChange={(e) => handleImageUpload(e, 'heroImageUrl')}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <div className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-center font-bold hover:bg-white/10 transition-all">
                            UPLOAD HERO IMAGE
                          </div>
                        </div>
                        <input 
                          type="url" 
                          value={formData.heroImageUrl}
                          onChange={(e) => setFormData({...formData, heroImageUrl: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-[10px] focus:outline-none focus:border-blue-500 transition-colors"
                          placeholder="OR PASTE URL..."
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Hero Title</label>
                    <input 
                      type="text" 
                      value={formData.heroTitle}
                      onChange={(e) => setFormData({...formData, heroTitle: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Hero Subtitle</label>
                    <textarea 
                      value={formData.heroSubtitle}
                      onChange={(e) => setFormData({...formData, heroSubtitle: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors h-24 resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">CTA Button Text</label>
                    <input 
                      type="text" 
                      value={formData.heroCta}
                      onChange={(e) => setFormData({...formData, heroCta: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-black text-white/20 uppercase tracking-[0.2em]">About Section</h4>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">About Section Image</label>
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-xl overflow-hidden flex-shrink-0">
                        {formData.aboutImageUrl ? (
                          <img src={formData.aboutImageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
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
                            onChange={(e) => handleImageUpload(e, 'aboutImageUrl')}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <div className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-center font-bold hover:bg-white/10 transition-all">
                            UPLOAD ABOUT IMAGE
                          </div>
                        </div>
                        <input 
                          type="url" 
                          value={formData.aboutImageUrl}
                          onChange={(e) => setFormData({...formData, aboutImageUrl: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-[10px] focus:outline-none focus:border-blue-500 transition-colors"
                          placeholder="OR PASTE URL..."
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">About Title</label>
                    <input 
                      type="text" 
                      value={formData.aboutTitle}
                      onChange={(e) => setFormData({...formData, aboutTitle: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">About Content</label>
                    <textarea 
                      value={formData.aboutContent}
                      onChange={(e) => setFormData({...formData, aboutContent: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors h-48 resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Contact & Company Info */}
          <section className="bg-black border border-white/5 rounded-3xl overflow-hidden lg:col-span-2">
            <div className="p-6 border-b border-white/5 flex items-center gap-3">
              <Globe className="text-blue-500" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-tighter">Contact & Company Info</h3>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Company Name</label>
                <input 
                  type="text" 
                  value={formData.companyName}
                  onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Contact Email</label>
                <input 
                  type="email" 
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({...formData, contactEmail: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Contact Phone</label>
                <input 
                  type="text" 
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({...formData, contactPhone: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <div className="space-y-2 lg:col-span-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Company Address</label>
                <input 
                  type="text" 
                  value={formData.contactAddress}
                  onChange={(e) => setFormData({...formData, contactAddress: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">Copyright Text</label>
                <input 
                  type="text" 
                  value={formData.copyright}
                  onChange={(e) => setFormData({...formData, copyright: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>
          </section>

          {/* Social Media */}
          <section className="bg-black border border-white/5 rounded-3xl overflow-hidden lg:col-span-2">
            <div className="p-6 border-b border-white/5 flex items-center gap-3">
              <Share2 className="text-blue-500" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-tighter">Social Media Links</h3>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase flex items-center gap-2">
                  <Instagram size={12} /> Instagram URL
                </label>
                <input 
                  type="url" 
                  value={formData.instagramUrl}
                  onChange={(e) => setFormData({...formData, instagramUrl: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="https://instagram.com/tvaskr"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase flex items-center gap-2">
                  <Facebook size={12} /> Facebook URL
                </label>
                <input 
                  type="url" 
                  value={formData.facebookUrl}
                  onChange={(e) => setFormData({...formData, facebookUrl: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="https://facebook.com/tvaskr"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase flex items-center gap-2">
                  <Twitter size={12} /> Twitter URL
                </label>
                <input 
                  type="url" 
                  value={formData.twitterUrl}
                  onChange={(e) => setFormData({...formData, twitterUrl: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="https://twitter.com/tvaskr"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase flex items-center gap-2">
                  <Share2 size={12} /> Naver Smart Store URL
                </label>
                <input 
                  type="url" 
                  value={formData.naverStoreUrl}
                  onChange={(e) => setFormData({...formData, naverStoreUrl: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="https://smartstore.naver.com/..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase flex items-center gap-2">
                  <Share2 size={12} /> Coupang Store URL
                </label>
                <input 
                  type="url" 
                  value={formData.coupangStoreUrl}
                  onChange={(e) => setFormData({...formData, coupangStoreUrl: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="https://shop.coupang.com/..."
                />
              </div>
            </div>
          </section>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;

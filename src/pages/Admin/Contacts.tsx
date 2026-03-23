import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  User, 
  Building2, 
  Phone, 
  Calendar, 
  Trash2, 
  Search,
  Filter,
  ChevronRight,
  X,
  Loader2,
  MessageSquare
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { collection, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { format } from 'date-fns';

const AdminContacts: React.FC = () => {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContact, setSelectedContact] = useState<any | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'contacts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setContacts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      console.error('Firestore Error in AdminContacts:', error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this inquiry?')) {
      try {
        await deleteDoc(doc(db, 'contacts', id));
        if (selectedContact?.id === id) setSelectedContact(null);
      } catch (error) {
        console.error('Error deleting contact:', error);
      }
    }
  };

  const filteredContacts = contacts.filter(contact => 
    contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.message?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">Inquiries</h1>
            <p className="text-white/40 text-sm font-medium">Manage and respond to customer inquiries from the ASK page.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input 
                type="text" 
                placeholder="Search inquiries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-blue-500 transition-colors w-64"
              />
            </div>
          </div>
        </header>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="animate-spin text-blue-500" />
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-20 text-center">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-white/20 mx-auto mb-6">
              <MessageSquare size={40} />
            </div>
            <h3 className="text-xl font-bold uppercase tracking-tighter mb-2">No inquiries found</h3>
            <p className="text-white/40 text-sm">When customers submit the ASK form, they will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
            {/* List */}
            <div className="xl:col-span-1 space-y-4 max-h-[calc(100vh-300px)] overflow-y-auto pr-2 custom-scrollbar">
              {filteredContacts.map((contact) => (
                <motion.div 
                  key={contact.id}
                  layoutId={contact.id}
                  onClick={() => setSelectedContact(contact)}
                  className={cn(
                    "p-6 rounded-3xl border transition-all cursor-pointer group",
                    selectedContact?.id === contact.id 
                      ? "bg-blue-600 border-blue-500 text-white" 
                      : "bg-black border-white/5 hover:border-white/20 text-white"
                  )}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        selectedContact?.id === contact.id ? "bg-white/20" : "bg-white/5"
                      )}>
                        <User size={18} />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">{contact.name}</h4>
                        <p className={cn(
                          "text-[10px] font-bold uppercase tracking-widest",
                          selectedContact?.id === contact.id ? "text-white/60" : "text-white/40"
                        )}>{contact.company || 'Individual'}</p>
                      </div>
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold",
                      selectedContact?.id === contact.id ? "text-white/60" : "text-white/20"
                    )}>
                      {contact.createdAt ? format(contact.createdAt.toDate(), 'MMM d') : 'Recent'}
                    </span>
                  </div>
                  <p className={cn(
                    "text-xs line-clamp-2 leading-relaxed",
                    selectedContact?.id === contact.id ? "text-white/80" : "text-white/40"
                  )}>
                    {contact.message}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Detail */}
            <div className="xl:col-span-2">
              <AnimatePresence mode="wait">
                {selectedContact ? (
                  <motion.div 
                    key={selectedContact.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-black border border-white/5 rounded-[2.5rem] p-10 h-full flex flex-col"
                  >
                    <div className="flex items-start justify-between mb-10">
                      <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white">
                          <User size={40} />
                        </div>
                        <div>
                          <h2 className="text-3xl font-black uppercase tracking-tighter mb-1">{selectedContact.name}</h2>
                          <div className="flex items-center gap-4 text-white/40 text-sm font-medium">
                            <span className="flex items-center gap-2"><Building2 size={14} /> {selectedContact.company || 'N/A'}</span>
                            <span className="w-1 h-1 bg-white/10 rounded-full" />
                            <span className="flex items-center gap-2"><Calendar size={14} /> {selectedContact.createdAt ? format(selectedContact.createdAt.toDate(), 'PPP p') : 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDelete(selectedContact.id)}
                        className="p-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl transition-all"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                      <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                        <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Email Address</p>
                        <a href={`mailto:${selectedContact.email}`} className="text-lg font-bold hover:text-blue-500 transition-colors flex items-center gap-3">
                          <Mail size={18} /> {selectedContact.email}
                        </a>
                      </div>
                      <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                        <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Phone Number</p>
                        <p className="text-lg font-bold flex items-center gap-3">
                          <Phone size={18} /> {selectedContact.phone || 'Not provided'}
                        </p>
                      </div>
                    </div>

                    <div className="flex-1 bg-white/5 rounded-[2rem] p-8 border border-white/10 overflow-y-auto custom-scrollbar">
                      <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-6">Message Content</p>
                      <p className="text-lg leading-relaxed text-white/80 whitespace-pre-wrap">
                        {selectedContact.message}
                      </p>
                    </div>

                    <div className="mt-10 flex gap-4">
                      <a 
                        href={`mailto:${selectedContact.email}?subject=Re: Inquiry from ${selectedContact.name}`}
                        className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl flex items-center justify-center gap-3 transition-all"
                      >
                        <Mail size={20} /> REPLY VIA EMAIL
                      </a>
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center bg-white/5 border border-white/10 rounded-[2.5rem] p-20">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-white/20 mx-auto mb-6">
                      <ChevronRight size={40} />
                    </div>
                    <h3 className="text-xl font-bold uppercase tracking-tighter mb-2">Select an inquiry</h3>
                    <p className="text-white/40 text-sm">Choose an inquiry from the list to view full details.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminContacts;

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

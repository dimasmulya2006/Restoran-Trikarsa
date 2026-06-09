import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaFolder } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  
  // Form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get('/api/categories');
      setCategories(data);
    } catch (err) {
      toast.error('Gagal memuat kategori');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setModalOpen(true);
  };

  const handleOpenEdit = (category) => {
    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Nama kategori harus diisi');

    try {
      if (editingCategory) {
        // Edit mode
        await axios.put(`/api/categories/${editingCategory.id}`, { name, description });
        toast.success('Kategori berhasil diperbarui');
      } else {
        // Add mode
        await axios.post('/api/categories', { name, description });
        toast.success('Kategori berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Gagal menyimpan kategori');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus kategori ini? Semua menu dengan kategori ini juga akan terdampak.')) return;
    try {
      await axios.delete(`/api/categories/${id}`);
      toast.success('Kategori berhasil dihapus');
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Gagal menghapus kategori');
    }
  };

  return (
    <div className="p-6 md:p-8 bg-transparent min-h-full">
      <div className="max-w-5xl mx-auto">
        {/* Page Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-800">Kelola Kategori</h1>
            <p className="text-gray-500 mt-1 text-sm">Kelola kategori makanan dan minuman di restoran Anda.</p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="btn-primary flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition active:scale-95"
          >
            <FaPlus size={14} />
            <span>Tambah Kategori</span>
          </button>
        </div>

        {/* Categories Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl">
            <FaFolder className="text-5xl mx-auto text-gray-600 mb-3" />
            <p className="text-gray-500">Belum ada kategori. Klik "Tambah Kategori" untuk membuat baru.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white border border-gray-100 rounded-2xl p-6 flex flex-col justify-between hover:border-secondary/30 transition-all group"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-primary/20 text-secondary border border-secondary/20 rounded-xl flex items-center justify-center">
                      <FaFolder />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800 group-hover:text-secondary transition">{cat.name}</h3>
                  </div>
                  <p className="text-gray-500 text-sm line-clamp-3 mb-4">{cat.description || 'Tidak ada deskripsi'}</p>
                </div>

                <div className="flex gap-2 border-t border-gray-50 pt-4 mt-auto">
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="flex-1 flex items-center justify-center gap-2 bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-800 py-2.5 rounded-xl text-xs transition"
                  >
                    <FaEdit size={12} />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 py-2.5 rounded-xl text-xs transition"
                  >
                    <FaTrash size={12} />
                    <span>Hapus</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-gray-100 w-full max-w-md rounded-3xl p-6 relative"
            >
              <button
                onClick={() => setModalOpen(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
              >
                <FaTimes size={16} />
              </button>

              <h2 className="text-xl font-serif font-bold text-gray-800 mb-6">
                {editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Nama Kategori</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Contoh: Dessert, Minuman"
                    className="w-full bg-white border border-gray-100 rounded-xl py-3 px-4 text-gray-800 text-sm focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Deskripsi</label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Deskripsi singkat mengenai kategori..."
                    rows={3}
                    className="w-full bg-white border border-gray-100 rounded-xl py-3 px-4 text-gray-800 text-sm focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 bg-white text-gray-600 hover:bg-gray-100 py-3 rounded-xl text-sm font-semibold transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-primary py-3 rounded-xl text-sm font-semibold transition"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

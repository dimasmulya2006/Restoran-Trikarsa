import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaSearch, FaFilter, FaCamera, FaStar, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function MenuManagement() {
  const [menus, setMenus] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);

  // Filter States
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('50');
  const [categoryId, setCategoryId] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const fetchData = async () => {
    try {
      const [menuRes, catRes] = await Promise.all([
        axios.get('/api/menu'),
        axios.get('/api/categories')
      ]);
      setMenus(menuRes.data);
      setCategories(catRes.data);
    } catch (err) {
      toast.error('Gagal memuat data menu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setEditingMenu(null);
    setName('');
    setDescription('');
    setPrice('');
    setStock('50');
    setCategoryId(categories[0]?.id || '');
    setIsAvailable(true);
    setIsBestSeller(false);
    setImageFile(null);
    setImagePreview('');
    setModalOpen(true);
  };

  const handleOpenEdit = (menu) => {
    setEditingMenu(menu);
    setName(menu.name);
    setDescription(menu.description || '');
    setPrice(menu.price.toString());
    setStock(menu.stock.toString());
    setCategoryId(menu.categoryId.toString());
    setIsAvailable(menu.isAvailable);
    setIsBestSeller(menu.isBestSeller);
    setImageFile(null);
    setImagePreview(menu.image);
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Nama menu harus diisi');
    if (!price || parseFloat(price) <= 0) return toast.error('Harga harus valid');
    if (!categoryId) return toast.error('Pilih kategori terlebih dahulu');

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('stock', stock);
    formData.append('categoryId', categoryId);
    formData.append('isAvailable', isAvailable);
    formData.append('isBestSeller', isBestSeller);
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      if (editingMenu) {
        await axios.put(`/api/menu/${editingMenu.id}`, formData);
        toast.success('Menu berhasil diperbarui');
      } else {
        await axios.post('/api/menu', formData);
        toast.success('Menu berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Gagal menyimpan menu');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus menu ini?')) return;
    try {
      await axios.delete(`/api/menu/${id}`);
      toast.success('Menu berhasil dihapus');
      fetchData();
    } catch (err) {
      toast.error('Gagal menghapus menu');
    }
  };

  // Quick availability toggle
  const toggleAvailable = async (menu) => {
    try {
      await axios.put(`/api/menu/${menu.id}`, { isAvailable: !menu.isAvailable });
      toast.success(`Status ${menu.name} diperbarui`);
      fetchData();
    } catch (err) {
      toast.error('Gagal mengubah status');
    }
  };

  // Quick bestseller toggle
  const toggleBestSeller = async (menu) => {
    try {
      await axios.put(`/api/menu/${menu.id}`, { isBestSeller: !menu.isBestSeller });
      toast.success(`${menu.name} diperbarui`);
      fetchData();
    } catch (err) {
      toast.error('Gagal mengubah status');
    }
  };

  // Filter logic
  const filteredMenus = menus.filter(menu => {
    const matchSearch = menu.name.toLowerCase().includes(search.toLowerCase()) || 
      (menu.description && menu.description.toLowerCase().includes(search.toLowerCase()));
    const matchCategory = selectedCategory ? menu.categoryId.toString() === selectedCategory : true;
    return matchSearch && matchCategory;
  });

  return (
    <div className="p-6 md:p-8 bg-transparent min-h-full">
      <div className="max-w-6xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-800">Kelola Menu</h1>
            <p className="text-gray-500 mt-1 text-sm">Tambahkan, edit, atau hapus menu makanan dan minuman restoran Anda.</p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="btn-primary flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition active:scale-95 shrink-0 self-start sm:self-auto"
          >
            <FaPlus size={14} />
            <span>Tambah Menu</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 mb-8 flex flex-col md:flex-row gap-4 items-center">
          {/* Search Input */}
          <div className="relative w-full md:flex-1">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-500">
              <FaSearch />
            </span>
            <input
              type="text"
              placeholder="Cari nama menu atau deskripsi..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white border border-gray-100 rounded-xl py-3 pl-11 pr-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition"
            />
          </div>

          {/* Category Filter */}
          <div className="relative w-full md:w-64">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-500">
              <FaFilter />
            </span>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="w-full bg-white border border-gray-100 rounded-xl py-3 pl-11 pr-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition appearance-none"
            >
              <option value="" className="bg-white text-gray-800">Semua Kategori</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id} className="bg-white text-gray-800">{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Menus Table/Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredMenus.length === 0 ? (
          <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl">
            <p className="text-gray-500">Menu tidak ditemukan.</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-white text-gray-500 text-xs uppercase tracking-wide">
                    <th className="py-4 px-6">Info Hidangan</th>
                    <th className="py-4 px-6">Kategori</th>
                    <th className="py-4 px-6">Harga</th>
                    <th className="py-4 px-6 text-center">Stok</th>
                    <th className="py-4 px-6 text-center">Tersedia</th>
                    <th className="py-4 px-6 text-center">Best Seller</th>
                    <th className="py-4 px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredMenus.map((menu, idx) => (
                    <tr key={menu.id} className="hover:bg-white transition">
                      <td className="py-4 px-6 flex items-center gap-4">
                        {/* Image Preview */}
                        <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-100 shrink-0 bg-white flex items-center justify-center">
                          {menu.image ? (
                            <img src={menu.image} alt={menu.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xs text-gray-500 font-medium">No Image</span>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800 text-base">{menu.name}</p>
                          <p className="text-gray-500 text-xs line-clamp-1 mt-0.5 max-w-[240px]">{menu.description || 'Tidak ada deskripsi'}</p>
                        </div>
                      </td>

                      <td className="py-4 px-6 text-gray-600 font-medium">{menu.category?.name || 'Lainnya'}</td>

                      <td className="py-4 px-6 text-secondary font-bold font-mono">
                        Rp {menu.price.toLocaleString('id-ID')}
                      </td>

                      <td className="py-4 px-6 text-center font-mono text-gray-800 font-bold">{menu.stock}</td>

                      {/* Availability Toggle */}
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => toggleAvailable(menu)}
                          className={`text-xl transition-all active:scale-95 ${menu.isAvailable ? 'text-green-400 hover:text-green-500' : 'text-gray-500 hover:text-gray-500'}`}
                        >
                          {menu.isAvailable ? <FaCheckCircle /> : <FaTimesCircle />}
                        </button>
                      </td>

                      {/* Best Seller Toggle */}
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => toggleBestSeller(menu)}
                          className={`text-xl transition-all active:scale-95 ${menu.isBestSeller ? 'text-yellow-400 hover:text-yellow-500' : 'text-gray-500 hover:text-gray-500'}`}
                        >
                          <FaStar className={menu.isBestSeller ? 'fill-current' : 'stroke-current'} />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right space-x-1 shrink-0">
                        <button
                          onClick={() => handleOpenEdit(menu)}
                          className="p-2.5 bg-white hover:bg-gray-100 text-gray-600 hover:text-gray-800 rounded-lg transition"
                          title="Edit Menu"
                        >
                          <FaEdit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(menu.id)}
                          className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg transition"
                          title="Hapus Menu"
                        >
                          <FaTrash size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-gray-100 w-full max-w-lg rounded-3xl p-6 relative my-8"
            >
              <button
                onClick={() => setModalOpen(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
              >
                <FaTimes size={16} />
              </button>

              <h2 className="text-xl font-serif font-bold text-gray-800 mb-6">
                {editingMenu ? 'Edit Menu Item' : 'Tambah Menu Item Baru'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Image Upload Input */}
                <div className="flex flex-col items-center gap-2 pb-4">
                  <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-gray-100 bg-transparent flex items-center justify-center relative group">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <FaCamera className="text-gray-600 text-3xl" />
                    )}
                    <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition text-xs font-semibold text-gray-800">
                      <span>Pilih Foto</span>
                      <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500">Klik untuk upload foto hidangan</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Nama Menu</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Contoh: Sop Buntut Panggang"
                      className="w-full bg-white border border-gray-100 rounded-xl py-3 px-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition"
                    />
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Harga (Rupiah)</label>
                    <input
                      type="number"
                      required
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      placeholder="Contoh: 68000"
                      className="w-full bg-white border border-gray-100 rounded-xl py-3 px-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition"
                    />
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Stok Awal</label>
                    <input
                      type="number"
                      required
                      value={stock}
                      onChange={e => setStock(e.target.value)}
                      placeholder="50"
                      className="w-full bg-white border border-gray-100 rounded-xl py-3 px-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Kategori</label>
                    <select
                      value={categoryId}
                      onChange={e => setCategoryId(e.target.value)}
                      className="w-full bg-white border border-gray-100 rounded-xl py-3 px-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition appearance-none"
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id} className="bg-white text-gray-800">{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Deskripsi Hidangan</label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Deskripsi singkat hidangan rasa, porsi, topping..."
                    rows={2}
                    className="w-full bg-white border border-gray-100 rounded-xl py-3 px-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition resize-none"
                  />
                </div>

                {/* Checkboxes */}
                <div className="flex gap-6 py-2 border-y border-gray-50">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-gray-600">
                    <input
                      type="checkbox"
                      checked={isAvailable}
                      onChange={e => setIsAvailable(e.target.checked)}
                      className="rounded border-gray-100 text-secondary focus:ring-secondary w-4 h-4 bg-white"
                    />
                    <span>Tersedia / Dapat Dipesan</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-gray-600">
                    <input
                      type="checkbox"
                      checked={isBestSeller}
                      onChange={e => setIsBestSeller(e.target.checked)}
                      className="rounded border-gray-100 text-secondary focus:ring-secondary w-4 h-4 bg-white"
                    />
                    <span>Rekomendasi / Best Seller</span>
                  </label>
                </div>

                {/* Modal Footer */}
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

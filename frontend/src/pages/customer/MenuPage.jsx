import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaShoppingCart, FaSearch, FaStar, FaPlus, FaMinus } from 'react-icons/fa';
import axios from 'axios';
import useStore from '../../store/useStore';

// Dummy fallback jika backend belum ada data
const DUMMY_MENUS = [
  // Makanan (Main Course)
  { id: 1, name: 'Sop Buntut', price: 68000, category: { name: 'Makanan' }, image: 'https://nibble-images.b-cdn.net/nibble/original_images/sop_buntut_enak_di_jakarta_01_9d26b2a816_aLncb5uoS.jfif?class=large', rating: 4.8, isBestSeller: true, description: 'Sop buntut gurih rempah hangat dengan topping tomat kentang dipadukan nasi.' },
  { id: 2, name: 'Iga Kuah Cabe Ijo', price: 70000, category: { name: 'Makanan' }, image: 'https://img-global.cpcdn.com/recipes/0e109999699df4a0/1280x1280sq80/photo.webp', rating: 4.7, isBestSeller: true, description: 'Sup iga besar dengan kuah cabe ijo pedas gurih ala Thailand, termasuk nasi.' },
  { id: 3, name: 'Soto Betawi Iga Bakar', price: 68000, category: { name: 'Makanan' }, image: 'https://img.merahputih.com/media/2016/09/11/XTlGiKNUox1473573007.jpg', rating: 4.9, isBestSeller: false, description: 'Soto betawi creamy gurih dengan iga bakar legit dan kenyal, termasuk nasi.' },
  { id: 4, name: 'Roasted Mediteranian Chicken', price: 68000, category: { name: 'Makanan' }, image: 'https://cdn.pixabay.com/photo/2023/08/08/19/00/mediterranean-chicken-8178024_1280.jpg', rating: 4.6, isBestSeller: false, description: 'Ayam kebuli khas dengan nasi tomat sauce yang legit ala Nooma.' },
  { id: 5, name: 'Blackpepper Chicken Karaage', price: 42000, category: { name: 'Makanan' }, image: 'https://www.justataste.com/wp-content/uploads/2010/01/black-pepper-chicken.jpg', rating: 4.5, isBestSeller: false, description: 'Nasi Ayam Lada Hitam original legit dengan daging juicy.' },
  { id: 6, name: 'Chicken Katsu Parmigiana', price: 46000, category: { name: 'Makanan' }, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8PG6Bep89MUVCUywD9Tm0QcUaIU8AgR-qCQ&s', rating: 4.7, isBestSeller: true, description: 'Chicken katsu saus marinara dan keju moza gurih dengan nasi dan telur.' },
  { id: 7, name: 'Nasi Goreng Jawa', price: 46000, category: { name: 'Makanan' }, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFBoEkU6mgcbAcEwd0ksn7um28N5j37JOU8A&s', rating: 4.8, isBestSeller: false, description: 'Nasi Goreng beras basmati rempah medok dengan udang fresh.' },
  { id: 8, name: 'Nasi Goreng Kencur Sate Lilit', price: 48000, category: { name: 'Makanan' }, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSo44sT-hqfhbugxQu_HGOztWHTomBn-F055Q&s', rating: 4.7, isBestSeller: false, description: 'Nasi Goreng Kencur gurih berempah dengan sate lilit dan sambal matah.' },
  { id: 9, name: 'Ayam Goreng Rempah', price: 65000, category: { name: 'Makanan' }, image: 'https://asset.kompas.com/crops/4Ak5qJ98JgR8vFBDRVDrqbV_DZY=/0x75:800x608/1200x800/data/photo/2021/01/15/600125ddf14f0.jpg', rating: 4.6, isBestSeller: false, description: 'Half Chicken dimasak rempah khusus dengan daging lembut.' },
  { id: 10, name: 'Bebek Goreng Madura', price: 50000, category: { name: 'Makanan' }, image: 'https://samsaka.com/wp-content/uploads/2024/12/Bebek-Sinjay.webp', rating: 4.9, isBestSeller: true, description: 'Nasi bebek bumbu hitam rempah khusus, gurih pedas empuk.' },

  // Appetizer
  { id: 11, name: 'Loaded Truffle Fries', price: 38000, category: { name: 'Appetizer' }, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIlF6S-PrHfXeGOKDWhHNxHzi2jzz-cD5CtQ&s', rating: 4.5, isBestSeller: false, description: 'French fries renyah dengan taburan keju parmesan dan truffle oil.' },
  { id: 12, name: 'Crispy Mushroom', price: 30000, category: { name: 'Appetizer' }, image: 'https://www.foraged.com/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2Fwd9gw2dqbhw3%2F3JMDTBbE9RvrUuYZLVWUKY%2F6525c55d1d74ba19296dcd41438370e3%2FStep_One.png&w=2048&q=75', rating: 4.6, isBestSeller: false, description: 'Jamur krispi renyah di luar lembut di dalam, disajikan dengan saus tartar.' },

  // Minuman
  { id: 13, name: 'Es Kopi Susu Aren', price: 28000, category: { name: 'Minuman' }, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrnwIzoE9oBJ5wC34Yna3su4ScpTiPFN1z0g&s', rating: 4.9, isBestSeller: true, description: 'Kopi espresso dengan susu segar dan manisnya gula aren asli.' },
  { id: 14, name: 'Lychee Mojito', price: 35000, category: { name: 'Minuman' }, image: 'https://mintandtwist.com/wp-content/uploads/2023/01/lychee-mojito.jpg', rating: 4.7, isBestSeller: false, description: 'Minuman segar dari perpaduan sirup leci, daun mint, dan air soda.' },

  // Dessert
  { id: 15, name: 'Klepon Cake', price: 45000, category: { name: 'Dessert' }, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQioZY9ne7mAgs9l6yR6fyXkdY0n9Hth22OqA&s', rating: 4.8, isBestSeller: true, description: 'Kue spons pandan lembut berlapis krim kelapa dan unti kelapa gula merah.' },
  { id: 16, name: 'Classic Tiramisu', price: 48000, category: { name: 'Dessert' }, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-nqd4NKS1Z-tEMEthgyRnjSmwErkj0Amapg&s', rating: 4.8, isBestSeller: false, description: 'Dessert kopi klasik Italia dengan mascarpone dan ladyfingers.' },
];

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tableNumber = searchParams.get('table') || localStorage.getItem('tableNumber') || '1';

  const { cart, addToCart, removeFromCart, updateQuantity, setTableNumber } = useStore();
  const [menus, setMenus] = useState([]);
  const [categories, setCategories] = useState(['Semua']);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    if (tableNumber) {
      setTableNumber(tableNumber);
      localStorage.setItem('tableNumber', tableNumber);
    }
  }, [tableNumber, setTableNumber]);

  // Fetch menu from backend
  useEffect(() => {
    axios.get('/api/menu')
      .then(r => {
        const data = r.data.length > 0 ? r.data : DUMMY_MENUS;
        setMenus(data);
        const cats = ['Semua', ...new Set(data.map(m => m.category?.name).filter(Boolean))];
        setCategories(cats);
      })
      .catch(() => {
        setMenus(DUMMY_MENUS);
        setCategories(['Semua', 'Appetizer', 'Makanan', 'Dessert', 'Minuman']);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = menus.filter(m => {
    const matchCat = activeCategory === 'Semua' || m.category?.name === activeCategory;
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const cartItemCount = cart.reduce((t, i) => t + i.quantity, 0);
  const cartTotal = cart.reduce((t, i) => t + i.price * i.quantity, 0);

  const getQty = (id) => cart.find(i => i.id === id)?.quantity || 0;

  const handleAdd = (menu) => {
    addToCart({ ...menu, image: menu.image || '' });
    setAddedId(menu.id);
    setTimeout(() => setAddedId(null), 600);
  };

  const catIcons = {
    'Makanan': '🍛',
    'Appetizer': '🥗',
    'Minuman': '🍹',
    'Dessert': '🍮',
  };

  const groupedMenus = filtered.reduce((acc, menu) => {
    const cat = menu.category?.name || 'Lainnya';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(menu);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-light font-sans pb-28">
      {/* ── Header ──────────────────────────────── */}
      <header className="bg-light sticky top-0 z-40">
        <div className="flex justify-between items-center px-5 pt-6 pb-4">
          <div className="flex flex-col">
            <span className="text-secondary font-script text-2xl -mb-1">Our Food Menu</span>
            <h1 className="text-2xl font-serif font-bold text-primary uppercase tracking-widest leading-tight">Trikarsa</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-primary bg-light-gray px-3 py-1.5 rounded-full uppercase tracking-wider">Table {tableNumber}</span>
            <button
              onClick={() => navigate('/cart')}
              className="relative p-2.5 text-primary hover:text-primary-light transition"
            >
              <FaShoppingCart size={20} />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-secondary text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative px-5 pb-4">
          <FaSearch className="absolute left-9 top-3.5 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search menu..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white text-primary placeholder-gray-400 border border-light-gray rounded-full py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition shadow-sm"
          />
        </div>

        {/* ── Category Tabs ─────────────────────── */}
        <div className="flex overflow-x-auto gap-3 px-5 py-2 no-scrollbar bg-light border-b border-light-gray/50">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-1.5 rounded-full text-sm whitespace-nowrap font-medium transition-all ${activeCategory === cat
                ? 'bg-primary text-white shadow-md'
                : 'bg-white text-gray-500 border border-light-gray hover:border-primary/40'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* ── Menu Categories & Grid ─────────────────────────── */}
      <div className="px-5 pt-8 pb-10 flex flex-col gap-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-72 animate-pulse border border-light-gray/50 shadow-sm" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <p className="text-4xl mb-3">🍽️</p>
            <p className="font-serif text-lg">Menu tidak ditemukan</p>
          </div>
        ) : (
          Object.entries(groupedMenus).map(([cat, items]) => (
            <div key={cat} className="scroll-mt-40">
              {/* Category Header */}
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{catIcons[cat] || '🍽️'}</span>
                <h2 className="text-2xl font-serif font-bold text-primary">{cat}</h2>
              </div>
              <hr className="border-t border-light-gray mb-6" />

              {/* Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {items.map((menu, idx) => {
                  const qty = getQty(menu.id);
                  return (
                    <motion.div
                      key={menu.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 border border-light-muted overflow-hidden flex flex-col"
                    >
                      {/* Image */}
                      <div className="w-full h-48 relative shrink-0">
                        <img
                          src={menu.image || 'https://placehold.co/400x300/800000/FFFFFF?text=Menu'}
                          alt={menu.name}
                          className="w-full h-full object-cover"
                        />
                        {menu.isBestSeller && (
                          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-primary px-2 py-1 rounded-md text-[10px] font-bold tracking-widest flex items-center gap-1 shadow-sm uppercase">
                            <FaStar size={10} className="text-yellow-500" /> BEST
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-5 flex flex-col flex-1">
                        <h3 className="font-serif font-bold text-primary text-lg leading-snug mb-2">{menu.name}</h3>
                        <p className="font-sans text-[13px] text-gray-500 line-clamp-2 leading-relaxed mb-4 flex-1">
                          {menu.description}
                        </p>

                        <div className="flex justify-between items-center mt-auto">
                          <span className="font-sans font-bold text-primary text-base">
                            Rp {menu.price.toLocaleString('id-ID')}
                          </span>

                          {/* Qty control */}
                          <AnimatePresence mode="wait">
                            {qty === 0 ? (
                              <motion.button
                                key="add"
                                initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                                onClick={() => handleAdd(menu)}
                                className={`px-4 py-1.5 rounded-full flex items-center justify-center shadow-sm transition-all text-xs font-semibold
                                  ${addedId === menu.id ? 'bg-green-600 text-white' : 'bg-primary text-white hover:bg-primary-light'} `}
                              >
                                {addedId === menu.id ? 'Added' : 'Add +'}
                              </motion.button>
                            ) : (
                              <motion.div
                                key="qty"
                                initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                                className="flex items-center gap-3 bg-light-muted rounded-full px-3 py-1.5"
                              >
                                <button
                                  onClick={() => qty === 1 ? removeFromCart(menu.id) : updateQuantity(menu.id, qty - 1)}
                                  className="text-primary hover:text-primary-dark transition"
                                >
                                  <FaMinus size={10} />
                                </button>
                                <span className="text-sm font-bold w-4 text-center text-primary">{qty}</span>
                                <button
                                  onClick={() => handleAdd(menu)}
                                  className="text-primary hover:text-primary-dark transition"
                                >
                                  <FaPlus size={10} />
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Floating Cart Bar ─────────────────── */}
      <AnimatePresence>
        {cartItemCount > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-5 left-4 right-4 z-50 md:max-w-md md:left-auto md:right-5"
          >
            <button
              onClick={() => navigate('/cart')}
              className="w-full bg-primary text-white rounded-2xl p-4 shadow-2xl flex justify-between items-center hover:bg-primary-light transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="bg-secondary text-white font-black text-sm w-7 h-7 rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
                <span className="font-semibold font-serif tracking-wide">Lihat Keranjang</span>
              </div>
              <span className="font-bold text-white tracking-wide">
                Rp {cartTotal.toLocaleString('id-ID')}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

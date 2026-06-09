import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { FaQrcode, FaUtensils, FaMapMarkerAlt, FaClock } from 'react-icons/fa';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-light text-primary overflow-hidden font-sans">
      {/* Navbar */}
      <nav className="w-full z-50 p-6 flex justify-between items-center bg-light border-b border-primary/10 relative">
        <div className="text-3xl font-serif font-bold text-primary tracking-tight">
          Trikarsa
        </div>
        <div className="space-x-8 hidden md:flex text-xs font-bold tracking-widest text-primary/80 uppercase">
          <a href="#home" className="hover:text-secondary transition-colors">Home</a>
          <a href="#about" className="hover:text-secondary transition-colors">About</a>
          <Link to="/menu" className="hover:text-secondary transition-colors">Menu</Link>
          <a href="#contact" className="hover:text-secondary transition-colors">Contact</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center justify-center bg-light" id="home">
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* subtle cream gradient over image */}
          <div className="absolute inset-0 bg-light/70 z-10" />
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1974&auto=format&fit=crop"
            alt="Modern Eatery"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center"
          >
            <h2 className="text-4xl md:text-5xl font-script text-secondary mb-4">
              Welcome to Trikarsa
            </h2>
            <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 text-primary leading-tight uppercase tracking-wide">
              Modern Eatery & Café
            </h1>
            <p className="text-md text-primary/70 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              Serving bold and flavorful fusion dishes inspired by both local and global cuisines. Temukan perpaduan rasa yang hangat dan nyaman di setiap hidangan.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/scan')}
                className="btn-primary py-3 px-8 text-sm"
              >
                PESAN SEKARANG
              </button>
              <button
                onClick={() => navigate('/menu')}
                className="btn-secondary py-3 px-8 text-sm bg-light"
              >
                LIHAT MENU
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features / About Section */}
      <section className="py-24 bg-light" id="about">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-script text-secondary mb-2">About Trikarsa</h2>
          <div className="w-16 h-1 bg-primary mx-auto mb-12 opacity-50"></div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-16">
            <FeatureCard
              icon={<FaQrcode />}
              title="Seamless Ordering"
              description="Pesan langsung dari meja Anda dengan sistem QR modern kami. Cepat dan mudah."
            />
            <FeatureCard
              icon={<FaUtensils />}
              title="Bold Flavors"
              description="Fusion masakan Nusantara dan Internasional yang dimasak dengan bumbu dan rempah otentik."
            />
            <FeatureCard
              icon={<FaMapMarkerAlt />}
              title="Cozy Ambience"
              description="Tempat yang nyaman dan hangat untuk bersantai, bekerja, maupun berkumpul bersama."
            />
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 bg-white" id="contact">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-script text-secondary mb-2">Contact Us</h2>
          <div className="w-16 h-1 bg-primary mx-auto mb-12 opacity-50"></div>

          {/* Perubahan ada di baris ini: ditambahkan text-justify */}
          <div className="max-w-xl mx-auto space-y-6 text-primary text-justify">
            <p className="text-lg">
              <span className="font-bold">WhatsApp:</span> 00110010 00110100 01010100 01100101 01101011 01101110 01101111 01101100 01101111 01100111 01101001 01010010 01100101 01101011 01100001 01111001 01100001 01110011 01100001 01001001 01101110 01110100 01100101 01110010 01101110 01100101 01110100 01000001
            </p>
            <p className="text-lg">
              <span className="font-bold">Instagram:</span> @tri.karsa
            </p>
            <p className="text-lg">
              <span className="font-bold">Alamat:</span> Jalan Trikarsa No. 1, Kota Surabaya
            </p>
          </div>

        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="p-8 rounded-2xl text-center bg-white/50 border border-primary/10 shadow-sm hover:shadow-xl transition-all duration-300"
    >
      <div className="w-16 h-16 text-secondary flex items-center justify-center text-4xl mx-auto mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-serif font-bold mb-4 text-primary uppercase tracking-wide">{title}</h3>
      <p className="text-primary/70 leading-relaxed text-sm">{description}</p>
    </motion.div>
  );
}
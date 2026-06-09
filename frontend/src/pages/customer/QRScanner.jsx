import { useState, useEffect } from 'react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCamera, FaUpload, FaQrcode } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function QRScanner() {
  const navigate = useNavigate();
  const [isScanningFile, setIsScanningFile] = useState(false);

  // Parsing hasil QR Code secara tangguh (URL, TBL-X, atau teks langsung)
  const parseQRResult = (decodedText) => {
    if (!decodedText) return null;
    
    let tableNum = decodedText;
    
    // Kasus 1: URL Lengkap (misal: http://localhost:5173/menu?table=15)
    if (decodedText.includes('http://') || decodedText.includes('https://') || decodedText.includes('?')) {
      try {
        const url = decodedText.includes('://') ? decodedText : `http://dummy.com${decodedText}`;
        const urlObj = new URL(url);
        const tableParam = urlObj.searchParams.get('table');
        if (tableParam) {
          tableNum = tableParam;
        }
      } catch (e) {
        console.error("URL parsing error:", e);
      }
    }
    
    // Kasus 2: Format Kode custom (misal: TBL-15)
    if (typeof tableNum === 'string' && tableNum.startsWith('TBL-')) {
      tableNum = tableNum.replace('TBL-', '');
    }
    
    // Ekstrak angka murni saja (misal: "Meja 15" -> "15")
    if (typeof tableNum === 'string') {
      const match = tableNum.match(/\d+/);
      if (match) {
        tableNum = match[0];
      }
    }
    
    return tableNum;
  };

  // ── 1. Kamera QR Scanner (Live Scan) ───────────────────────────
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    scanner.render(
      (decodedText) => {
        console.log(`Live Scan result: ${decodedText}`);
        const tableNum = parseQRResult(decodedText);
        if (tableNum) {
          scanner.clear();
          toast.success(`Berhasil terhubung ke Meja ${tableNum}!`);
          localStorage.setItem('tableNumber', tableNum);
          navigate(`/menu?table=${tableNum}`);
        } else {
          toast.error('QR Code tidak mengandung nomor meja yang valid.');
        }
      },
      (error) => {
        // Abaikan error scanning kamera berkelanjutan
      }
    );

    return () => {
      scanner.clear().catch(error => console.error("Failed to clear scanner", error));
    };
  }, [navigate]);

  // ── 2. Image File QR Scanner (Upload File) ─────────────────────
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) {
      toast.error("Tidak ada file yang dipilih.");
      return;
    }

    // Reset target agar input yang sama dapat diunggah ulang
    e.target.value = null;

    // Validasi Format Gambar
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Format berkas salah! Harap pilih gambar JPG, JPEG, PNG, atau WEBP.');
      return;
    }

    // Validasi Ukuran (Maksimal 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file terlalu besar! Maksimal batas ukuran adalah 5MB.');
      return;
    }

    setIsScanningFile(true);
    const toastId = toast.loading('Sedang memindai gambar QR Code...');

    try {
      // Inisialisasi library Html5Qrcode untuk pembacaan berkas gambar
      const html5QrCode = new Html5Qrcode("qr-reader-file");
      
      const decodedText = await html5QrCode.scanFile(file, false);
      toast.dismiss(toastId);

      const tableNum = parseQRResult(decodedText);
      if (tableNum) {
        toast.success(`QR Code terverifikasi: Meja ${tableNum}!`);
        localStorage.setItem('tableNumber', tableNum);
        navigate(`/menu?table=${tableNum}`);
      } else {
        toast.error('QR Code berhasil dibaca, namun format nomor meja tidak valid.');
      }
    } catch (err) {
      toast.dismiss(toastId);
      console.error("Scan file error:", err);
      toast.error('Gagal membaca QR Code dari file. Pastikan posisi QR Code tegak, terang, dan jelas.');
    } finally {
      setIsScanningFile(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Container tersembunyi untuk proses scan file */}
      <div id="qr-reader-file" style={{ display: 'none' }}></div>

      {/* Header */}
      <div className="p-6 flex items-center gap-4 border-b border-white/5 bg-gray-900/50 backdrop-blur-md sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-3 bg-white/5 hover:bg-white/10 text-white rounded-full transition active:scale-95">
          <FaArrowLeft size={16} />
        </button>
        <span className="font-semibold text-lg">Kembali</span>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-lg mx-auto w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary text-3xl">
            <FaQrcode />
          </div>
          <h2 className="text-2xl font-bold font-serif tracking-wide text-white">Scan QR Code Meja</h2>
          <p className="text-gray-400 text-sm mt-2">
            Arahkan kamera ke QR Code di meja Anda atau unggah file gambar QR Code untuk memulai pesanan.
          </p>
        </div>
        
        {/* Live Camera Scanner Box */}
        <div className="w-full bg-gray-900 border border-white/10 rounded-3xl overflow-hidden p-3 shadow-xl mb-6">
          <div id="qr-reader" className="w-full bg-black rounded-2xl overflow-hidden border border-white/5"></div>
        </div>

        {/* Upload File Section */}
        <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-center flex flex-col items-center gap-3">
          <p className="text-xs text-gray-400">Punya foto QR Code meja di galeri Anda?</p>
          <input 
            type="file" 
            id="qr-image-upload" 
            accept="image/png, image/jpeg, image/jpg, image/webp" 
            className="hidden" 
            onChange={handleFileChange}
            disabled={isScanningFile}
          />
          <label 
            htmlFor="qr-image-upload" 
            className={`w-full py-3.5 bg-primary hover:bg-primary-light text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98 select-none shadow-lg shadow-primary/25 ${isScanningFile ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <FaUpload />
            <span>{isScanningFile ? 'Membaca QR...' : 'Pilih dari Galeri / Upload Gambar'}</span>
          </label>
        </div>

        {/* Simulasi Quick Access */}
        <button 
          onClick={() => {
            localStorage.setItem('tableNumber', '1');
            navigate('/menu?table=1');
            toast.success('Simulasi: Masuk ke Meja 1');
          }}
          className="mt-8 text-xs text-gray-500 hover:text-secondary border-b border-gray-700 hover:border-secondary pb-0.5 transition"
        >
          Simulasi (Skip Scan) - Masuk ke Meja 1
        </button>
      </div>
    </div>
  );
}

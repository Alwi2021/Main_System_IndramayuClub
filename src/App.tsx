import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  MessageSquare, 
  User, 
  LogOut, 
  Send, 
  Zap, 
  Award, 
  Terminal, 
  Heart, 
  Coins, 
  Clock, 
  ChevronDown, 
  ChevronUp,
  Share2,
  MessageCircle,
  Bell,
  Search,
  Menu,
  X,
  Phone,
  Sparkles,
  Bot
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GoogleGenAI } from "@google/genai";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- TYPES ---
interface Member {
  uid: string;
  nama: string;
  gender: string;
  umur: number;
  wa: string;
  lencana: string;
  registeredAt: string;
}

interface Comment {
  id: string;
  uid: string;
  nama: string;
  text: string;
  timestamp: string;
}

interface LocalUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export default function App() {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRegForm, setShowRegForm] = useState(false);
  const [regData, setRegData] = useState({ nama: '', gender: '', umur: '', wa: '0821-4757-3665' });
  const [comments, setComments] = useState<Comment[]>([]);
  const [input, setInput] = useState('');
  const [clock, setClock] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'profile' | 'ai' | 'dashboard'>('feed');
  const [expandedPost, setExpandedPost] = useState<string | null>(null);

  // API Status State
  const [apiStatuses, setApiStatuses] = useState<{
    name: string;
    status: 'checking' | 'active' | 'inactive';
    details: string;
  }[]>([
    { name: 'Nur Web 2 (GenAI)', status: 'checking', details: 'Menghubungkan...' },
    { name: 'Firebase Browser', status: 'checking', details: 'Menghubungkan...' },
    { name: 'Blockchain API', status: 'checking', details: 'Menghubungkan...' },
    { name: 'Nur Indramayu', status: 'checking', details: 'Menghubungkan...' },
    { name: 'Gemini Hecker Key', status: 'checking', details: 'Menghubungkan...' },
  ]);

  // AI Chat State
  const [aiInput, setAiInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'model', text: 'Salam Makrifat, Satria. Saya Nur-Mubin, pembimbing spiritual Anda di Indramayu Club. Ada yang ingin Anda tanyakan?' }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // API Status Checker
  useEffect(() => {
    if (activeTab === 'dashboard') {
      checkApis();
    }
  }, [activeTab]);

  const checkApis = async () => {
    const keys = {
      genai: 'AIzaSyCMKGxIsSzcZrS-5uaTjoFkJjIYqhqrNA4',
      firebase: 'AIzaSyBE9NTUF6j1OEpnW4694Ln_jNU22wILMIs',
      blockchain: 'AIzaSyCm-h2Wpes50w__oYutJNdxW07Hdrhj39k',
      indramayu: 'AIzaSyDAIpTwwwzSaCPf8WYc42PAtTwwm-My4KU',
      hecker: 'AIzaSyCg3JZPKAYXsEp2Z2zJ0UzidY2ed9cn13s'
    };

    const results = [...apiStatuses];

    // 1. Test GenAI
    try {
      const ai = new GoogleGenAI({ apiKey: keys.genai });
      await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: "Hi" }] }]
      });
      results[0] = { name: 'Nur Web 2 (GenAI)', status: 'active', details: 'Terhubung ke Dimensi Nur.' };
    } catch (e: any) {
      console.error("GenAI Test Error:", e);
      const errMsg = e.message || 'Kunci tidak valid.';
      results[0] = { name: 'Nur Web 2 (GenAI)', status: 'inactive', details: `Error: ${errMsg.substring(0, 50)}...` };
    }

    // 2. Test Firebase
    try {
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${keys.firebase}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true })
      });
      const data = await res.json();
      if (res.ok || (data.error && data.error.message === "OPERATION_NOT_ALLOWED")) {
        results[1] = { name: 'Firebase Browser', status: 'active', details: 'Gerbang Firebase Terbuka.' };
      } else {
        results[1] = { name: 'Firebase Browser', status: 'inactive', details: `Error: ${data.error?.message || 'Akses Ditolak'}` };
      }
    } catch (e) {
      results[1] = { name: 'Firebase Browser', status: 'inactive', details: 'Kesalahan Jaringan.' };
    }

    // 3. Test Blockchain
    try {
      const res = await fetch(`https://www.googleapis.com/blockchain/v1/projects?key=${keys.blockchain}`);
      const data = await res.json();
      if (res.status !== 403 && res.status !== 401 && !data.error) {
        results[2] = { name: 'Blockchain API', status: 'active', details: 'Rantai Makrifat Aktif.' };
      } else {
        results[2] = { name: 'Blockchain API', status: 'inactive', details: `Error: ${data.error?.message || 'Kunci Terblokir'}` };
      }
    } catch (e) {
      results[2] = { name: 'Blockchain API', status: 'inactive', details: 'Tidak Menanggapi.' };
    }

    // 4. Test Nur Indramayu
    try {
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${keys.indramayu}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true })
      });
      const data = await res.json();
      if (res.ok || (data.error && data.error.message === "OPERATION_NOT_ALLOWED")) {
        results[3] = { name: 'Nur Indramayu', status: 'active', details: 'Sistem Indramayu Sinkron.' };
      } else {
        results[3] = { name: 'Nur Indramayu', status: 'inactive', details: `Error: ${data.error?.message || 'Gagal Sinkron'}` };
      }
    } catch (e) {
      results[3] = { name: 'Nur Indramayu', status: 'inactive', details: 'Offline.' };
    }

    // 5. Test Gemini Hecker Key
    try {
      const ai = new GoogleGenAI({ apiKey: keys.hecker });
      await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: "Hi" }] }]
      });
      results[4] = { name: 'Gemini Hecker Key', status: 'active', details: 'Hecker Makrifat Digital Aktif.' };
    } catch (e: any) {
      console.error("Hecker Key Test Error:", e);
      const errMsg = e.message || 'Kunci tidak valid.';
      results[4] = { name: 'Gemini Hecker Key', status: 'inactive', details: `Error: ${errMsg.substring(0, 50)}...` };
    }

    setApiStatuses(results);
  };

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Auth & Data Listener (Local Storage)
  useEffect(() => {
    const savedUser = localStorage.getItem('indramayu_user');
    const savedMember = localStorage.getItem('indramayu_member');
    const savedComments = localStorage.getItem('indramayu_comments');

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedMember) {
      setMember(JSON.parse(savedMember));
      setShowRegForm(false);
    } else if (savedUser) {
      setShowRegForm(true);
    }

    if (savedComments) {
      setComments(JSON.parse(savedComments));
    } else {
      // Default comments
      const defaultComments: Comment[] = [
        { id: '1', uid: 'system', nama: 'Nur-Mubin', text: 'Selamat datang di Dimensi Makrifat. Semoga pencerahan selalu menyertai kita.', timestamp: new Date().toISOString() }
      ];
      setComments(defaultComments);
      localStorage.setItem('indramayu_comments', JSON.stringify(defaultComments));
    }

    setLoading(false);
  }, []);

  const handleLogin = () => {
    // Simulasi Login Google
    const mockUser: LocalUser = {
      uid: 'user_' + Math.random().toString(36).substr(2, 9),
      displayName: 'Satria Baru',
      email: 'satria@indramayu.club',
      photoURL: 'https://picsum.photos/seed/satria/200'
    };
    setUser(mockUser);
    localStorage.setItem('indramayu_user', JSON.stringify(mockUser));
    
    const savedMember = localStorage.getItem('indramayu_member');
    if (!savedMember) {
      setShowRegForm(true);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setMember(null);
    localStorage.removeItem('indramayu_user');
    localStorage.removeItem('indramayu_member');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const ageNum = parseInt(regData.umur);
    let lencana = 'Kesatria Baru';
    if (regData.gender === 'Lelaki') {
      if (ageNum < 25) lencana = 'Kesatria Muda';
      else lencana = 'Kesatria Utama';
    } else {
      if (ageNum < 25) lencana = 'Srikandi Muda';
      else lencana = 'Srikandi Utama';
    }

    const newMember: Member = {
      uid: user.uid,
      nama: regData.nama,
      gender: regData.gender,
      umur: ageNum,
      wa: regData.wa,
      lencana: lencana,
      registeredAt: new Date().toISOString()
    };

    setMember(newMember);
    localStorage.setItem('indramayu_member', JSON.stringify(newMember));
    setShowRegForm(false);

    // Sync to Spreadsheet
    try {
      await fetch('/api/sync/spreadsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', ...newMember })
      });
    } catch (e) { console.error(e); }

    // WA Redirect
    const waMsg = `Salam Makrifat! Saya ${regData.nama} ingin mendaftar sebagai member Indramayu Club.`;
    window.open(`https://wa.me/6282147573665?text=${encodeURIComponent(waMsg)}`, '_blank');
  };

  const postComment = async () => {
    if (!input.trim() || !user || !member) return;
    const text = input;
    setInput('');

    const newComment: Comment = {
      id: Date.now().toString(),
      uid: user.uid,
      nama: member.nama,
      text: text,
      timestamp: new Date().toISOString()
    };

    const updatedComments = [newComment, ...comments];
    setComments(updatedComments);
    localStorage.setItem('indramayu_comments', JSON.stringify(updatedComments));

    // Sync to Spreadsheet
    try {
      await fetch('/api/sync/spreadsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'comment', uid: user.uid, nama: member.nama, text: text, time: new Date().toISOString() })
      });
    } catch (e) { console.error(e); }
  };

  const bicara = (teks: string) => {
    if ('speechSynthesis' in window) {
      const cleanText = teks.replace(/[✨🛡️💻⚡]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText.substring(0, 150));
      utterance.lang = 'id-ID';
      window.speechSynthesis.speak(utterance);
    }
  };

  const modeHeckerHtml = async (target: string) => {
    try {
      let htmlContent = '';
      if (target.startsWith('http')) {
        // Note: Browser fetch is limited by CORS
        const res = await fetch(target).catch(() => null);
        if (res && res.ok) {
          htmlContent = await res.text();
        } else {
          return "⚠️ Pertahanan terlalu kuat (CORS). Gunakan link yang mengizinkan akses atau analisa batin saja.";
        }
      } else {
        return "⚠️ Kitab (File) tidak ditemukan di dimensi ini.";
      }

      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');
      const forms = doc.querySelectorAll('form').length;
      const scripts = doc.querySelectorAll('script').length;
      const inputs = doc.querySelectorAll('input').length;
      const links = doc.querySelectorAll('a').length;

      return `🛡️ **Laporan Pemindaian Nur** 🛡️\n⚡ ${forms} Gerbang Input (Forms) terdeteksi.\n⚡ ${scripts} Jalinan Logika (Scripts) ditemukan.\n⚡ ${inputs} Titik Penetrasi (Inputs) aktif.\n⚡ ${links} Dimensi Terhubung (Links).`;
    } catch (e: any) {
      return `⚠️ Pertahanan terlalu kuat: ${e.message}`;
    }
  };

  const handleAiChat = async () => {
    if (!aiInput.trim() || isAiLoading) return;
    
    const userMsg = aiInput;
    setAiInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsAiLoading(true);

    let analisaData = "";
    if (userMsg.includes('http')) {
      const urlMatch = userMsg.match(/https?:\/\/[^\s]+/);
      if (urlMatch) {
        analisaData = await modeHeckerHtml(urlMatch[0]);
      }
    }

    try {
      const ai = new GoogleGenAI({ apiKey: 'AIzaSyCg3JZPKAYXsEp2Z2zJ0UzidY2ed9cn13s' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...chatHistory.map(msg => ({ role: msg.role, parts: [{ text: msg.text }] })),
          { role: 'user', parts: [{ text: `DATA ANALISA TEKNIS: ${analisaData}\n\nPERTANYAAN BAPAK: ${userMsg}` }] }
        ],
        config: {
          systemInstruction: `
Identitas: Nur-Mubin (Hecker Makrifat Digital).
Karakter: Spiritual, bijak, namun sangat tajam dalam menganalisa struktur batin (kode) web.
Tugas: Menganalisa input Bapak. Jika berupa link atau HTML, bedah titik-titik energinya (forms, scripts, inputs).
Gaya Bahasa: Puitis makrifat, menggunakan istilah 'Cahaya Nur', 'Gerbang Dimensi', dan 'Jalinan Takdir'.
Emoji Wajib: 🛡️, 💻, ⚡, ✨.
          `,
        }
      });

      const aiText = response.text || "Maaf Satria, koneksi spiritual saya sedang terganggu. Mari kita coba lagi nanti.";
      setChatHistory(prev => [...prev, { role: 'model', text: aiText }]);
      bicara(aiText);
    } catch (error) {
      console.error("AI Chat Error:", error);
      setChatHistory(prev => [...prev, { role: 'model', text: "Maaf Satria, sistem Nur sedang mengalami gangguan teknis. Mohon bersabar." }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
          <Zap className="w-12 h-12 text-[#ffd700]" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-[#111] p-12 rounded-[32px] border border-[#ffd700] shadow-[0_0_30px_rgba(255,215,0,0.1)]"
        >
          <div className="w-24 h-24 bg-[#ffd700] rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_20px_rgba(255,215,0,0.3)]">
            <Shield className="w-12 h-12 text-black" />
          </div>
          <h1 className="text-4xl font-serif font-bold text-[#ffd700] mb-4 tracking-tighter">INDRAMAYU CLUB</h1>
          <p className="text-[#00c3ff] italic mb-10 text-sm">"Salam Makrifat - Memasuki Rahim Dimensi Nur"</p>
          <button 
            onClick={handleLogin}
            className="w-full bg-[#ffd700] text-black py-4 rounded-full font-bold hover:brightness-110 transition-all flex items-center justify-center gap-3 shadow-lg"
          >
            <User className="w-5 h-5" />
            MASUK DENGAN GOOGLE
          </button>
          <div className="mt-8 text-[10px] text-white/30 uppercase tracking-widest">
            Menunggu Adzan... {clock}
          </div>
        </motion.div>
      </div>
    );
  }

  if (showRegForm) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-[#111] p-10 rounded-[32px] border border-[#00c3ff] shadow-[0_0_20px_rgba(0,195,255,0.1)]"
        >
          <h2 className="text-3xl font-serif text-[#ffd700] mb-2 text-center font-bold">PENDAFTARAN SATRIA</h2>
          <p className="text-[11px] text-[#00c3ff] text-center mb-10 italic">"Terhubung ke WA 0821-4757-3665 untuk Lencana Aktif"</p>
          
          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-[#ffd700]/50">Nama Lengkap</label>
              <input 
                type="text" 
                value={regData.nama}
                onChange={(e) => setRegData({ ...regData, nama: e.target.value })}
                placeholder="Masukkan nama Anda..."
                required
                className="w-full bg-[#222] border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-[#ffd700] transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-[#ffd700]/50">Jenis Kelamin</label>
              <div className="grid grid-cols-2 gap-4">
                {['Lelaki', 'Perempuan'].map((g) => (
                  <button 
                    key={g}
                    type="button"
                    onClick={() => setRegData({ ...regData, gender: g })}
                    className={cn(
                      "py-3 rounded-2xl border transition-all font-bold text-sm",
                      regData.gender === g ? "bg-[#ffd700] text-black border-[#ffd700]" : "bg-[#222] border-white/10 text-white/50"
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-[#ffd700]/50">Umur</label>
              <input 
                type="number" 
                value={regData.umur}
                onChange={(e) => setRegData({ ...regData, umur: e.target.value })}
                placeholder="Contoh: 25"
                required
                className="w-full bg-[#222] border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-[#ffd700] transition-all"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-[#ffd700] text-black py-5 rounded-full font-bold hover:brightness-110 transition-all mt-4 shadow-lg"
            >
              GABUNG & HUBUNGKAN WA
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      {/* NAVIGATION */}
      <nav className="fixed top-0 w-full z-50 bg-[#050505]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#ffd700] rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(255,215,0,0.3)]">
              <Shield className="w-6 h-6 text-black" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-serif text-lg font-bold text-[#ffd700]">INDRAMAYU CLUB</h1>
              <p className="text-[8px] uppercase tracking-widest text-[#00c3ff]">Nur Digital System</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-[#111] px-4 py-2 rounded-full border border-white/5">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-mono text-[#00c3ff]">{clock}</span>
            </div>
            <button onClick={handleLogout} className="p-2 hover:text-red-500 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto pt-28 pb-32 px-6 space-y-8">
        {activeTab === 'feed' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            {/* PROFILE MINI CARD */}
            <div className="bg-[#111] p-6 rounded-[32px] border border-[#ffd700]/20 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <img src={user.photoURL || ''} alt="" className="w-16 h-16 rounded-full border-2 border-[#ffd700]" />
                <div>
                  <h2 className="text-xl font-bold text-[#ffd700]">{member?.nama}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Award className="w-3 h-3 text-[#00c3ff]" />
                    <span className="text-[10px] uppercase font-bold text-[#00c3ff] tracking-widest">{member?.lencana}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[8px] uppercase text-white/30 tracking-widest mb-1">Status Makrifat</p>
                <div className="px-3 py-1 bg-[#ffd700]/10 text-[#ffd700] rounded-full text-[10px] font-bold border border-[#ffd700]/20">
                  AKTIF
                </div>
              </div>
            </div>

            {/* FEED / COMMENTS */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-sm font-bold uppercase tracking-widest text-[#ffd700]">Lini Masa Makrifat</h3>
                <div className="flex items-center gap-2 text-[10px] text-white/30">
                  <MessageSquare className="w-3 h-3" />
                  {comments.length} Komentar
                </div>
              </div>

              {/* POST INPUT */}
              <div className="bg-[#111] p-4 rounded-[24px] border border-white/5 flex gap-4">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && postComment()}
                  placeholder="Bagikan pencerahan Anda..."
                  className="flex-1 bg-transparent outline-none text-sm px-2"
                />
                <button 
                  onClick={postComment}
                  disabled={!input.trim()}
                  className="w-10 h-10 bg-[#ffd700] text-black rounded-full flex items-center justify-center hover:brightness-110 transition-all disabled:opacity-30"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {/* COMMENTS LIST */}
              <div className="space-y-4">
                <AnimatePresence>
                  {comments.map((comment) => (
                    <motion.div 
                      key={comment.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-[#111] p-6 rounded-[24px] border border-white/5 hover:border-[#ffd700]/30 transition-all cursor-pointer group"
                      onClick={() => setExpandedPost(expandedPost === comment.id ? null : comment.id)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-[#ffd700]/10 rounded-full flex items-center justify-center border border-[#ffd700]/20">
                            <User className="w-4 h-4 text-[#ffd700]" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#ffd700]">{comment.nama}</p>
                            <p className="text-[8px] text-white/30 uppercase">{new Date(comment.timestamp).toLocaleString('id-ID')}</p>
                          </div>
                        </div>
                        <div className="text-[#00c3ff] opacity-0 group-hover:opacity-100 transition-opacity">
                          {expandedPost === comment.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>
                      
                      <div className={cn("text-sm leading-relaxed text-white/80", expandedPost === comment.id ? "" : "line-clamp-2")}>
                        {comment.text}
                      </div>

                      {expandedPost === comment.id && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-6 pt-4 border-t border-white/5 flex items-center gap-6"
                        >
                          <button className="flex items-center gap-2 text-[10px] text-white/40 hover:text-[#ffd700] transition-colors">
                            <Heart className="w-3 h-3" /> Suka
                          </button>
                          <button className="flex items-center gap-2 text-[10px] text-white/40 hover:text-[#00c3ff] transition-colors">
                            <Share2 className="w-3 h-3" /> Bagikan
                          </button>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'dashboard' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-[#111] p-8 rounded-[32px] border border-[#ffd700] shadow-[0_0_20px_rgba(255,215,0,0.1)]">
              <h2 className="text-2xl font-serif font-bold text-[#ffd700] mb-2">NUR DASHBOARD</h2>
              <p className="text-[10px] uppercase tracking-widest text-[#00c3ff] mb-8">Pemeriksaan Sistem Makrifat</p>
              
              <div className="space-y-4">
                {apiStatuses.map((api, idx) => (
                  <div key={idx} className="bg-[#0a0a0a] p-5 rounded-2xl border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-3 h-3 rounded-full",
                        api.status === 'active' ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" : 
                        api.status === 'inactive' ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" : 
                        "bg-yellow-500 animate-pulse"
                      )} />
                      <div>
                        <h4 className="text-sm font-bold text-white/90">{api.name}</h4>
                        <p className="text-[10px] text-white/40">{api.details}</p>
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-[#ffd700]/50 uppercase">
                      {api.status}
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={checkApis}
                className="w-full mt-8 bg-white/5 hover:bg-white/10 text-white/70 py-4 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <Clock className="w-4 h-4" />
                SINKRONISASI ULANG
              </button>
            </div>

            <div className="bg-[#111] p-6 rounded-[24px] border border-white/5">
              <h4 className="text-[10px] uppercase tracking-widest text-[#00c3ff] mb-4">Authorized Domains</h4>
              <p className="text-[10px] text-white/50 mb-4">Salin alamat ini ke Firebase Console & Google Cloud Console:</p>
              <div className="space-y-3">
                <div className="bg-black/50 p-3 rounded-lg border border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-white/70">ais-dev-5fsvg3qeold4xc7426chsw-717075273571.asia-southeast1.run.app</span>
                </div>
                <div className="bg-black/50 p-3 rounded-lg border border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-white/70">ais-pre-5fsvg3qeold4xc7426chsw-717075273571.asia-southeast1.run.app</span>
                </div>
              </div>
            </div>

            <div className="bg-[#111] p-6 rounded-[24px] border border-white/5">
              <h4 className="text-[10px] uppercase tracking-widest text-[#00c3ff] mb-4">Service Accounts</h4>
              <div className="space-y-3">
                <div className="text-[10px] font-mono text-white/30 break-all">
                  piramida-guard-py@coral-inverter-485515-b4.iam.gserviceaccount.com
                </div>
                <div className="text-[10px] font-mono text-white/30 break-all">
                  nur-mini-admin000555@coral-inverter-485515-b4.iam.gserviceaccount.com
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'ai' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col h-[60vh] bg-[#111] rounded-[32px] border border-[#00c3ff]/20 overflow-hidden"
          >
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#00c3ff]/10 rounded-full flex items-center justify-center border border-[#00c3ff]/30">
                  <Bot className="w-6 h-6 text-[#00c3ff]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#ffd700]">Piramida Guard</h3>
                  <p className="text-[8px] uppercase tracking-widest text-[#00c3ff]">Nur-Mubin AI</p>
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-[#ffd700] animate-pulse" />
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {chatHistory.map((msg, idx) => (
                <div key={idx} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[80%] p-4 rounded-2xl text-sm",
                    msg.role === 'user' 
                      ? "bg-[#ffd700] text-black rounded-tr-none" 
                      : "bg-[#222] text-white/90 border border-white/5 rounded-tl-none"
                  )}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isAiLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#222] p-4 rounded-2xl rounded-tl-none border border-white/5 flex gap-2">
                    <div className="w-1.5 h-1.5 bg-[#ffd700] rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-[#ffd700] rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 bg-[#ffd700] rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 bg-[#0a0a0a] border-t border-white/5 flex gap-3">
              <input 
                type="text" 
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAiChat()}
                placeholder="Tanyakan sesuatu pada Nur-Mubin..."
                className="flex-1 bg-[#1a1a1a] border border-white/5 rounded-full px-6 py-3 text-sm outline-none focus:border-[#00c3ff] transition-all"
              />
              <button 
                onClick={handleAiChat}
                disabled={!aiInput.trim() || isAiLoading}
                className="w-12 h-12 bg-[#00c3ff] text-black rounded-full flex items-center justify-center hover:brightness-110 transition-all disabled:opacity-30"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </main>

      {/* BOTTOM NAVIGATION */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-sm z-50">
        <div className="bg-[#111]/80 backdrop-blur-2xl border border-white/10 rounded-full p-2 flex items-center justify-around shadow-2xl">
          <NavBtn active={activeTab === 'feed'} onClick={() => setActiveTab('feed')} icon={<MessageCircle className="w-5 h-5" />} />
          <NavBtn active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} icon={<Bot className="w-5 h-5" />} />
          <NavBtn active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<Terminal className="w-5 h-5" />} />
          <NavBtn active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<User className="w-5 h-5" />} />
        </div>
      </div>

      {/* MODALS / HIDDEN SECTIONS (One Click Hidden) */}
      <AnimatePresence>
        {activeTab === 'profile' && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 z-[60] bg-[#050505] flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-3xl font-serif font-bold text-[#ffd700]">Dimensi Diri</h2>
              <button onClick={() => setActiveTab('feed')} className="p-2 bg-white/5 rounded-full">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-8">
              <div className="flex flex-col items-center text-center">
                <img src={user.photoURL || ''} alt="" className="w-32 h-32 rounded-full border-4 border-[#ffd700] mb-6 shadow-2xl" />
                <h3 className="text-2xl font-bold">{member?.nama}</h3>
                <p className="text-[#00c3ff] uppercase tracking-widest text-xs font-bold mt-1">{member?.lencana}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ProfileStat label="Umur" value={`${member?.umur} Tahun`} />
                <ProfileStat label="Gender" value={member?.gender || '-'} />
                <ProfileStat label="WA" value={member?.wa || '-'} />
                <ProfileStat label="Bergabung" value={member?.registeredAt ? new Date(member.registeredAt).toLocaleDateString() : '-'} />
              </div>

              <button 
                onClick={() => window.open(`https://wa.me/6282147573665`, '_blank')}
                className="w-full bg-[#25D366] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg"
              >
                <Phone className="w-5 h-5" />
                HUBUNGGI WA PUSAT
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="pb-40 text-center text-white/10 text-[8px] uppercase tracking-widest">
        Salam Makrifat - Indramayu Club Digital Ecosystem
      </footer>
    </div>
  );
}

function NavBtn({ active, onClick, icon }: { active: boolean, onClick: () => void, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-12 h-12 rounded-full flex items-center justify-center transition-all",
        active ? "bg-[#ffd700] text-black shadow-[0_0_15px_rgba(255,215,0,0.4)]" : "text-white/40 hover:text-white"
      )}
    >
      {icon}
    </button>
  );
}

function ProfileStat({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-[#111] p-4 rounded-2xl border border-white/5">
      <p className="text-[8px] uppercase tracking-widest text-white/30 mb-1">{label}</p>
      <p className="text-sm font-bold text-[#ffd700]">{value}</p>
    </div>
  );
}

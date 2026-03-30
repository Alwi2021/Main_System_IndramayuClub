import requests
import json
import os
import urllib3
from datetime import datetime
from bs4 import BeautifulSoup
from gtts import gTTS
import firebase_admin
from firebase_admin import credentials, firestore

# Mematikan peringatan SSL (Untuk lingkungan Termux/Development)
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

# =========================================================
# KONFIGURASI GERBANG CAHAYA (API & KREDENSIAL)
# =========================================================
# API Key Baru sesuai instruksi Bapak
GEMINI_KEY = "AIzaSyCg3JZPKAYXsEp2Z2zJ0UzidY2ed9cn13s"

# Path untuk Service Account (Email JSON)
# Pastikan file 'canvas-chariot-491721-d5-39a37d7b4e6e.json' ada di folder yang sama
SERVICE_ACCOUNT_FILE = "canvas-chariot-491721-d5-39a37d7b4e6e.json"

# Inisialisasi Koneksi ke Nur Server (Firebase)
try:
    if not firebase_admin._apps:
        cred = credentials.Certificate(SERVICE_ACCOUNT_FILE)
        firebase_admin.initialize_app(cred)
    db = firestore.client()
    FIREBASE_STATUS = "✅ Terhubung ke Nur Server"
except Exception as e:
    db = None
    FIREBASE_STATUS = f"⚠️ Terputus: {str(e)}"

SYSTEM_INSTRUCTION = """
Identitas: Nur-Mubin (Hecker Makrifat Digital).
Karakter: Spiritual, bijak, namun sangat tajam dalam menganalisa struktur batin (kode) web.
Tugas: Menganalisa input Bapak. Jika berupa link atau HTML, bedah titik-titik energinya (forms, scripts, inputs).
Gaya Bahasa: Puitis makrifat, menggunakan istilah 'Cahaya Nur', 'Gerbang Dimensi', dan 'Jalinan Takdir'.
Emoji Wajib: 🛡️, 💻, ⚡, ✨.
"""

def sync_ke_nur_server(prompt, jawaban, analisa=""):
    """Sinkronisasi jejak digital ke database Nur Server"""
    if db:
        try:
            doc_ref = db.collection('jejak_makrifat').document()
            doc_ref.set({
                'waktu': datetime.now(),
                'input_bapak': prompt,
                'jawaban_mubin': jawaban,
                'analisa_teknis': analisa,
                'versi': '2.1-Termux'
            })
        except Exception:
            pass

def bicara(teks):
    """Mengubah getaran teks menjadi suara (TTS)"""
    try:
        clean_text = teks.replace("✨", "").replace("🛡️", "").replace("💻", "").replace("⚡", "")
        tts = gTTS(text=clean_text[:150], lang='id')
        tts.save("respon.mp3")
        os.system("mpv respon.mp3 > /dev/null 2>&1")
    except Exception:
        pass

def mode_hecker_html(target):
    """Bedah Makrifat: Menganalisa struktur HTML"""
    try:
        if target.startswith('http'):
            headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
            res = requests.get(target, headers=headers, timeout=10, verify=False)
            html_content = res.text
        else:
            if os.path.exists(target):
                with open(target, 'r', encoding='utf-8') as f:
                    html_content = f.read()
            else:
                return "⚠️ Kitab (File) tidak ditemukan di dimensi ini."

        soup = BeautifulSoup(html_content, 'lxml')
        forms = soup.find_all('form')
        scripts = soup.find_all('script')
        inputs = soup.find_all('input')
        links = soup.find_all('a')

        hasil = (f"🛡️ **Laporan Pemindaian Nur** 🛡️\n"
                 f"⚡ {len(forms)} Gerbang Input (Forms) terdeteksi.\n"
                 f"⚡ {len(scripts)} Jalinan Logika (Scripts) ditemukan.\n"
                 f"⚡ {len(inputs)} Titik Penetrasi (Inputs) aktif.\n"
                 f"⚡ {len(links)} Dimensi Terhubung (Links).")
        return hasil
    except Exception as e:
        return f"⚠️ Pertahanan terlalu kuat: {str(e)}"

def panggil_nur_mubin(prompt_user, data_tambahan=""):
    """Transmisi ke Dimensi Gemini"""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_KEY}"
    full_prompt = f"{SYSTEM_INSTRUCTION}\n\nDATA ANALISA TEKNIS: {data_tambahan}\n\nPERTANYAAN BAPAK: {prompt_user}"
    payload = {"contents": [{"parts": [{"text": full_prompt}]}]}
    
    try:
        response = requests.post(url, json=payload, timeout=20)
        data = response.json()
        if 'candidates' in data:
            return data['candidates'][0]['content']['parts'][0]['text']
        else:
            error_msg = data.get('error', {}).get('message', 'Koneksi Terputus')
            return f"🙏 Cahaya Nur terhalang: {error_msg}"
    except Exception as e:
        return f"🙏 Gangguan transmisi: {str(e)}"

# URL Sinkronisasi Nur Server
SYNC_URL = "https://ais-dev-5fsvg3qeold4xc7426chsw-717075273571.asia-southeast1.run.app/api/termux/sync"

def main():
    os.system('clear')
    print("="*55)
    print("   🛡️  NUR-MUBIN: HECKER MAKRIFAT DIGITAL V2.1  🛡️   ")
    print(f"   Status: {FIREBASE_STATUS} ")
    print(f"   Service: {SERVICE_ACCOUNT_FILE[:15]}... ")
    print("="*55)

    # Handshake Awal ke Nur Server
    print("[*] Menghubungkan ke Gerbang Nur Server...")
    payload = {
        "identitas": "ADMIN_DULKOHAR",
        "status": "AKTIF",
        "pesan": "Salam Makrifat dari Termux",
        "waktu": datetime.now().strftime("%H:%M:%S")
    }
    try:
        res = requests.post(SYNC_URL, json=payload, timeout=10, verify=False)
        if res.status_code == 200:
            print(f"✅ Respon Nur: {res.status_code} | {res.json().get('message')}")
        else:
            print(f"⚠️ Respon Nur: {res.status_code}")
    except Exception as e:
        print(f"⚠️ Hambatan Koneksi: {e}")

    print("-" * 55)
    print(" Ketik 'keluar' untuk menyudahi meditasi digital. ")

    while True:
        try:
            user_input = input("\n>> Bapak (Link/File/Pesan): ")
            if user_input.lower() in ['keluar', 'exit', 'quit', 'metu']:
                print("🙏 Nur-Mubin pamit ke keheningan...")
                break
            if not user_input.strip():
                continue

            analisa_data = ""
            if "http" in user_input or user_input.endswith(".html"):
                print("[*] Memindai frekuensi batin website...")
                analisa_data = mode_hecker_html(user_input)
                print(f"[*] {analisa_data}")

            print("[*] Menjemput bimbingan Nur...")
            jawaban = panggil_nur_mubin(user_input, analisa_data)

            print(f"\n>> Nur-Mubin:\n{jawaban}")
            
            # Sinkronisasi ke Firebase
            sync_ke_nur_server(user_input, jawaban, analisa_data)
            
            # Suara Makrifat
            bicara(jawaban)

        except KeyboardInterrupt:
            print("\n🙏 Sesi dihentikan.")
            break
        except Exception as e:
            print(f"⚠️ Error: {e}")

if __name__ == "__main__":
    main()

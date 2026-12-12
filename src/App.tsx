/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Gift, Sparkles, Music, Volume2, VolumeX, ChevronLeft, ChevronRight, 
  Maximize2, X, Star, Heart, Cake, Send, MessageSquare, Flame, Crown, PartyPopper, Eye, QrCode, Copy, Share2, Check 
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

// Firebase imports with robust offline persistence cache
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, 
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager 
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

let db: any = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
} catch (e) {
  // Silent fallback
}

// Exactly the user's requested original photos & uploaded asset collection
const KO_JACK_PHOTOS = [
  {
    url: '/assets/aistudio/IMG_20261212_154855_503_768ea663.jpg',
    title: 'Boss Style in Red Suit',
    caption: 'Ko Jack ရဲ့ စတိုင်ကျကျနဲ့ ခမ်းနားတဲ့ အမှတ်တရပုံရိပ်'
  },
  {
    url: '/assets/aistudio/file_00000000cc188211a16ea6fc0b327b96_ba5c34e3.png',
    title: 'Confident & Successful Boss',
    caption: 'လုပ်ငန်းရှင်ကြီးတစ်ယောက်ရဲ့ အောင်မြင်မှုပုံစံ'
  },
  {
    url: '/assets/aistudio/file_00000000efa88207b0f978b8d76f2b56_13944bf7.png',
    title: 'Iconic Tattoos & Style',
    caption: 'Ko Jack ရဲ့ မမေ့နိုင်စရာ အမှတ်တရပုံရိပ်'
  },
  {
    url: '/assets/aistudio/file_000000009dc88211a2a096ee315a065c_696a2659.png',
    title: 'Casual Cool Vibe',
    caption: 'အေးဆေးတည်ငြိမ်ပြီး ဆွဲဆောင်မှုရှိတဲ့ ပုံစံ'
  }
];

interface Wish {
  id: string;
  name: string;
  message: string;
  createdAt?: any;
}

const LOCAL_STORAGE_KEY = 'ko_jack_birthday_wishes_v4';

const INITIAL_WISHES: Wish[] = [
  { id: '1', name: 'မောင်မောင်', message: 'ပျော်ရွှင်စရာမွေးနေ့ဖြစ်ပါစေ Ko Jack ရေ! စီးပွားရေးတွေ အများကြီး တိုးတက်ပါစေ။' },
  { id: '2', name: 'အောင်ကို', message: 'အောင်မြင်တဲ့ သူဌေးကြီးတစ်ယောက်ဖြစ်ပါစေလို့ ဆုတောင်းပေးပါတယ်။ 💸🎉' }
];

export default function App() {
  const [currentPage, setCurrentPage] = useState<1 | 2 | 3 | 4>(1);

  // Page 1: Countdown & Candle blowing state
  const [countdown, setCountdown] = useState<number | null>(null);
  const [countdownActive, setCountdownActive] = useState(false);
  const [cakeRevealed, setCakeRevealed] = useState(false);
  const [candlesBlown, setCandlesBlown] = useState(false);

  // Page 2: Scroll photo gallery & Glass card lift state
  const [selectedGlassPhoto, setSelectedGlassPhoto] = useState<typeof KO_JACK_PHOTOS[0] | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  // Audio state with uploaded MP3
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Page 4: QR & Copy state
  const [copiedLink, setCopiedLink] = useState(false);

  // Wishes state with localStorage fallback
  const [wishes, setWishes] = useState<Wish[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_WISHES;
  });

  const [visitorName, setVisitorName] = useState('');
  const [visitorMessage, setVisitorMessage] = useState('');
  const [isSubmittingWish, setIsSubmittingWish] = useState(false);
  const [wishSuccess, setWishSuccess] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  // Initialize Audio element
  useEffect(() => {
    audioRef.current = new Audio('/assets/aistudio/The_Most_Lovely_happy_birthday_song__Golden_Happy_Birthd_n6M8ELkdPOM_8791ff3e.mp3');
    audioRef.current.loop = true;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Fetch Firestore wishes with real-time updates
  useEffect(() => {
    if (!db) return;
    try {
      const q = query(collection(db, 'birthday_wishes'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedWishes: Wish[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          fetchedWishes.push({ 
            id: doc.id, 
            name: data.name || 'ဧည့်သည်', 
            message: data.message || '',
            createdAt: data.createdAt 
          });
        });
        if (fetchedWishes.length > 0) {
          setWishes(fetchedWishes);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(fetchedWishes));
        }
      }, () => {});
      return () => unsubscribe();
    } catch (err) {}
  }, []);

  // Handle Music Toggle
  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlayingMusic) {
      audioRef.current.pause();
      setIsPlayingMusic(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlayingMusic(true);
      }).catch((err) => {
        console.warn("Audio play blocked/failed:", err);
      });
    }
  };

  // Start 10 to 1 Countdown: Play music and reveal cake immediately on click
  const startCelebrationCountdown = () => {
    if (countdownActive) return;
    setCountdownActive(true);
    setCountdown(10);
    setCakeRevealed(true);

    // Play music immediately on user click gesture
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => {
        setIsPlayingMusic(true);
      }).catch((err) => {
        console.warn("Audio play blocked/failed:", err);
      });
    }

    let currentCount = 10;
    const timer = setInterval(() => {
      currentCount -= 1;
      if (currentCount > 0) {
        setCountdown(currentCount);
      } else {
        clearInterval(timer);
        setCountdown(0);
        setCountdownActive(false);
      }
    }, 1000);
  };

  // Handle Candle Blowing & Transition to Page 2
  const handleBlowCandles = () => {
    setCandlesBlown(true);
    if (!isPlayingMusic && audioRef.current) {
      audioRef.current.play().then(() => setIsPlayingMusic(true)).catch(() => {});
    }
    setTimeout(() => {
      setCurrentPage(2);
    }, 1200);
  };

  // Handle Post Wish
  const handlePostWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorMessage.trim()) return;
    setIsSubmittingWish(true);
    setFirebaseError(null);

    const newWish: Wish = {
      id: Date.now().toString(),
      name: visitorName.trim(),
      message: visitorMessage.trim(),
      createdAt: { seconds: Math.floor(Date.now() / 1000) }
    };

    const updated = [newWish, ...wishes];
    setWishes(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await addDoc(collection(db, 'birthday_wishes'), {
          name: newWish.name,
          message: newWish.message,
          createdAt: serverTimestamp()
        });
      }
      setVisitorName('');
      setVisitorMessage('');
      setWishSuccess(true);
      setTimeout(() => setWishSuccess(false), 4000);
    } catch (error: any) {
      console.error("Firebase write error:", error);
      setFirebaseError("ဒေတာဘေ့စ်သို့ ပို့ဆောင်ရာတွင် အမှားအယွင်းရှိခဲ့ပါသည်။ (Local တွင် သိမ်းဆည်းပြီးပါပြီ)");
      setWishSuccess(true);
      setTimeout(() => setWishSuccess(false), 4000);
    } finally {
      setIsSubmittingWish(false);
    }
  };

  // Copy URL Link
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  // Web Share
  const handleWebShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Ko Jack Birthday Celebration",
          text: "ပျော်ရွှင်ဖွယ် မွေးနေ့ပါ Ko Jack ရေ!",
          url: window.location.href,
        });
      } catch (err) {}
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="min-h-screen bg-[#030303] text-[#f3e5ab] font-sans relative overflow-x-hidden selection:bg-[#d4af37] selection:text-black">
      {/* Background Falling Photo Snow */}
      <FallingPhotoSnow photos={KO_JACK_PHOTOS.map(p => p.url)} />

      {/* Top Header Bar - Matte Black Theme */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#080808]/95 backdrop-blur-md border-b border-[#d4af37]/30 px-4 py-3 flex items-center justify-between shadow-2xl">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setCurrentPage(1)}>
          <Crown className="w-5 h-5 text-[#d4af37] animate-pulse" />
          <span className="text-xs sm:text-sm font-bold tracking-widest uppercase text-[#d4af37]">
            KO JACK BIRTHDAY
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={toggleMusic}
            className="flex items-center space-x-1 bg-[#d4af37]/20 hover:bg-[#d4af37]/30 border border-[#d4af37]/50 text-[#f3e5ab] px-3 py-1.5 rounded-full text-xs transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)] cursor-pointer"
          >
            {isPlayingMusic ? <Volume2 className="w-4 h-4 text-[#d4af37] animate-bounce" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{isPlayingMusic ? "Music ON" : "သီချင်းဖွင့်ရန်"}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 pt-20 pb-20 px-4 max-w-4xl mx-auto min-h-[90vh] flex flex-col justify-center">
        
        {/* PAGE 1 – မွေးနေ့အဖွင့်စာမျက်နှာ (Countdown & Cake & Music) */}
        {currentPage === 1 && (
          <section className="text-center space-y-8 animate-fadeIn max-w-xl mx-auto py-10">
            <div className="inline-flex items-center space-x-2 bg-[#d4af37]/10 border border-[#d4af37]/40 px-5 py-2 rounded-full text-xs sm:text-sm tracking-widest text-[#f3e5ab] uppercase shadow-[0_0_20px_rgba(212,175,55,0.2)]">
              <Sparkles className="w-4 h-4 text-[#d4af37]" />
              <span>Page 1 of 4 • Matte Black & Gold Edition</span>
              <Sparkles className="w-4 h-4 text-[#d4af37]" />
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#aa771c] drop-shadow-[0_5px_15px_rgba(0,0,0,0.8)]">
                ပျော်ရွှင်ဖွယ် မွေးနေ့ပါ Ko Jack 🎂
              </h1>
              <p className="text-base sm:text-lg font-medium text-gray-200">
                သီချင်းစတင်မြည်သံနှင့်အတူ 10 to 1 Count Down ဖြင့် ကြိုဆိုပါတယ် ❤️
              </p>
            </div>

            {/* Countdown Display / Start Button */}
            {countdownActive ? (
              <div className="bg-[#080808] border-2 border-[#d4af37] p-8 rounded-3xl shadow-[0_0_40px_rgba(212,175,55,0.4)] animate-pulse">
                <span className="text-xs text-gray-400 block mb-2 uppercase tracking-widest">Countdown</span>
                <span className="text-6xl sm:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#aa771c]">
                  {countdown}
                </span>
                <p className="text-xs text-[#d4af37] mt-3">သီချင်းဖွင့်နေပါပြီ...</p>
              </div>
            ) : countdown === 0 ? (
              <div className="bg-[#080808] border-2 border-[#d4af37] p-6 rounded-3xl shadow-[0_0_30px_rgba(212,175,55,0.3)] space-y-4 animate-fadeIn">
                <p className="text-lg font-bold text-[#f3e5ab]">🎉 မွေးနေ့ပွဲ စတင်ပါပြီ! ဖယောင်းတိုင်မီး မှုတ်လိုက်ပါ ✨</p>
                <button
                  onClick={handleBlowCandles}
                  disabled={candlesBlown}
                  className="bg-gradient-to-r from-[#d4af37] via-[#f3e5ab] to-[#aa771c] text-black font-bold px-8 py-3.5 rounded-full hover:opacity-90 transition-all shadow-[0_0_20px_rgba(212,175,55,0.5)] cursor-pointer"
                >
                  {candlesBlown ? "မီးငြိမ်းသွားပါပြီ ✨" : "ဖယောင်းတိုင်မီး မှုတ်ရန် 🎂"}
                </button>
              </div>
            ) : (
              <div>
                <button
                  onClick={startCelebrationCountdown}
                  className="bg-gradient-to-r from-[#d4af37] via-[#f3e5ab] to-[#aa771c] text-black font-bold px-8 py-4 rounded-full text-base sm:text-lg shadow-[0_0_30px_rgba(212,175,55,0.5)] hover:scale-105 transition-all cursor-pointer flex items-center justify-center space-x-2 mx-auto"
                >
                  <Music className="w-5 h-5" />
                  <span>10 to 1 Count Down စတင်ရန် 🚀</span>
                </button>
              </div>
            )}

            {/* Birthday Cake appears after countdown completes and music starts */}
            {cakeRevealed && (
              <div 
                onClick={handleBlowCandles}
                className="bg-gradient-to-b from-[#111] via-[#090909] to-[#040404] border-2 border-[#d4af37] p-8 rounded-3xl shadow-[0_0_40px_rgba(212,175,55,0.25)] flex flex-col items-center cursor-pointer group hover:scale-105 transition-transform duration-300 relative overflow-hidden animate-fadeIn"
              >
                {!candlesBlown && (
                  <div className="absolute top-6 w-32 h-16 bg-amber-500/20 rounded-full blur-xl pointer-events-none animate-pulse"></div>
                )}

                <div className="flex space-x-5 mb-3 relative z-10">
                  <Flame className={`w-9 h-9 text-amber-400 drop-shadow-[0_0_12px_#fbbf24] ${candlesBlown ? 'opacity-20 translate-y-3 scale-75' : 'animate-bounce'}`} />
                  <Flame className={`w-9 h-9 text-amber-400 drop-shadow-[0_0_12px_#fbbf24] ${candlesBlown ? 'opacity-20 translate-y-3 scale-75' : 'animate-bounce delay-100'}`} />
                  <Flame className={`w-9 h-9 text-amber-400 drop-shadow-[0_0_12px_#fbbf24] ${candlesBlown ? 'opacity-20 translate-y-3 scale-75' : 'animate-bounce delay-200'}`} />
                </div>
                <Cake className="w-24 h-24 text-[#d4af37] relative z-10" />

                <span className="text-xs text-gray-400 mt-4 tracking-wider">
                  {candlesBlown ? "မီးငြိမ်းသွားပါပြီ... Page 2 သို့ သွားနေပါသည်..." : "ကိတ်မုန့်ကို နှိပ်၍ (သို့) မီးမှုတ်ရန် နှိပ်ပါ"}
                </span>
              </div>
            )}
          </section>
        )}

        {/* PAGE 2 – ဓာတ်ပုံအမှတ်တရ (Scroll Gallery, Glass Card & Full Photo) */}
        {currentPage === 2 && (
          <section className="space-y-6 animate-fadeIn w-full flex flex-col items-center">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center space-x-2 bg-[#d4af37]/10 border border-[#d4af37]/40 px-4 py-1 rounded-full text-xs text-[#f3e5ab]">
                <span>Page 2 of 4 • ဓာတ်ပုံအမှတ်တရ (Scroll to Explore)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#f3e5ab]">
                MERRY CHRISTMAS & HAPPY BIRTHDAY KO JACK!
              </h2>
              <p className="text-xs text-gray-400">
                Slide Show မဟုတ်ဘဲ အောက်သို့ Scroll လုပ်ကြည့်ရှုနိုင်ပါသည် • ပုံကိုနှိပ်လျှင် Glass ကြွလာမည် • Full Photo ကြည့်ရန် နှိပ်နိုင်ပါသည်
              </p>
            </div>

            <div className="w-full max-w-3xl space-y-8 py-4 max-h-[68vh] overflow-y-auto pr-2">
              {KO_JACK_PHOTOS.map((photo, idx) => (
                <div 
                  key={idx}
                  onClick={() => setSelectedGlassPhoto(photo)}
                  className="group relative bg-[#080808]/90 backdrop-blur-xl border-2 border-[#d4af37]/50 hover:border-[#d4af37] rounded-3xl p-4 sm:p-6 shadow-[0_15px_40px_rgba(0,0,0,0.8)] cursor-pointer transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_20px_50px_rgba(212,175,55,0.3)]"
                >
                  <div className="relative w-full h-[55vh] sm:h-[65vh] rounded-2xl overflow-hidden bg-black flex items-center justify-center">
                    <img 
                      src={photo.url} 
                      alt={photo.title} 
                      className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-35 transition-opacity" />
                    
                    <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center bg-black/75 backdrop-blur-md border border-[#d4af37]/40 px-4 py-3 rounded-2xl">
                      <div>
                        <h3 className="font-bold text-[#f3e5ab] text-sm sm:text-base">{photo.title}</h3>
                        <p className="text-xs text-gray-300">{photo.caption}</p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setFullscreenImage(photo.url);
                        }}
                        className="bg-[#d4af37] hover:bg-[#f3e5ab] text-black font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition-colors shadow-lg cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Full Photo</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center w-full max-w-4xl pt-4">
              <button 
                onClick={() => setCurrentPage(1)} 
                className="bg-[#0c0c0c] hover:bg-[#123524] border border-[#d4af37] text-[#f3e5ab] px-6 py-3 rounded-xl text-sm font-bold flex items-center space-x-2 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>နောက်သို့</span>
              </button>

              <button
                onClick={() => setCurrentPage(3)}
                className="bg-gradient-to-r from-[#d4af37] via-[#f3e5ab] to-[#aa771c] text-black font-bold px-8 py-3.5 rounded-xl hover:opacity-90 transition-all shadow-[0_0_25px_rgba(212,175,55,0.4)] flex items-center space-x-2 text-base cursor-pointer"
              >
                <span>မွေးနေ့ဆုတောင်းဖတ်ရန် ❤️</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </section>
        )}

        {/* PAGE 3 – မွေးနေ့ဆုတောင်း */}
        {currentPage === 3 && (
          <section className="space-y-8 animate-fadeIn max-w-3xl mx-auto">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center space-x-2 bg-[#d4af37]/10 border border-[#d4af37]/40 px-4 py-1 rounded-full text-xs text-[#f3e5ab]">
                <span>Page 3 of 4 • မွေးနေ့ဆုတောင်း</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#f3e5ab]">
                Ko Jack အတွက် မွေးနေ့ဆုတောင်းစကား
              </h2>
            </div>

            <div className="bg-gradient-to-br from-[#0c0c0c] via-[#060606] to-[#020202] border-2 border-[#d4af37]/60 rounded-3xl p-6 sm:p-10 shadow-[0_0_40px_rgba(212,175,55,0.25)] relative">
              <div className="bg-[#080808] border border-[#d4af37]/30 rounded-2xl p-6 sm:p-8">
                <p className="text-base sm:text-xl leading-relaxed whitespace-pre-line text-gray-200 font-serif">
{`Happy Birthday Ko Jack ရေ 🎂😂

အသက်တစ်နှစ်ကြီးလာပြီဆိုတော့ မိန်းမတွေလည်း တစ်ယောက်ပြီးတစ်ယောက် များများရပါစေ 🤣
ပိုက်ဆံတွေ အိတ်နဲ့အပြည့်ဝင်ပါစေ 💸
ချစ်သူတွေများပေမဲ့ ပြဿနာတွေတော့ နည်းပါစေ 😂

ကိုယ်ပိုင်စီးပွားရေးလုပ်ငန်းတွေ အောင်မြင်ပြီး သူဌေးကြီး၊ လုပ်ငန်းရှင်ကြီးတစ်ယောက် ဖြစ်ပါစေ။
စားချင်တာစားနိုင်၊ သွားချင်တာသွားနိုင်၊ လိုချင်တာမှန်သမျှ ဝယ်နိုင်တဲ့ ဘဝမျိုး ပိုင်ဆိုင်နိုင်ပါစေ။

ရုပ်ချောတာလည်း မလျော့ပါစေနဲ့၊ အသက်ကြီးလာတာလည်း မသိသာပါစေနဲ့။
နောက်ဆုံးတော့ မိန်းမတွေများပေမဲ့ ပိုက်ဆံကုန်လို့ ငိုနေရတဲ့ဘဝမျိုး မဖြစ်ပါစေနဲ့ 🤣🤣

အမြဲပျော်ရွှင်ကျန်းမာပြီး လိုအင်ဆန္ဒမှန်သမျှ ပြည့်ဝပါစေ။ Happy Birthday ပါ Ko Jack! 🥳❤️`}
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4">
              <button 
                onClick={() => setCurrentPage(2)} 
                className="bg-[#0c0c0c] hover:bg-[#123524] border border-[#d4af37] text-[#f3e5ab] px-6 py-3 rounded-xl text-sm font-bold flex items-center space-x-2 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>နောက်သို့</span>
              </button>

              <button
                onClick={() => setCurrentPage(4)}
                className="bg-gradient-to-r from-[#d4af37] via-[#f3e5ab] to-[#aa771c] text-black font-bold px-8 py-3.5 rounded-xl hover:opacity-90 transition-all shadow-[0_0_25px_rgba(212,175,55,0.4)] flex items-center space-x-2 text-base cursor-pointer"
              >
                <span>သူငယ်ချင်းများရဲ့ ဆုတောင်းစကားများ ဖတ်ရန် ❤️</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </section>
        )}

        {/* PAGE 4 – Last Page (Guestbook, QR Code, URL Copy, Web Share) */}
        {currentPage === 4 && (
          <section className="space-y-10 animate-fadeIn max-w-3xl mx-auto">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center space-x-2 bg-[#d4af37]/10 border border-[#d4af37]/40 px-4 py-1 rounded-full text-xs text-[#f3e5ab]">
                <span>Page 4 of 4 • Final Page (QR, Web Share & Guestbook)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#f3e5ab]">
                Ko Jack အတွက် သူငယ်ချင်းများရဲ့ ဆုတောင်းစကားများ ❤️
              </h2>
            </div>

            {/* Guestbook Form Card */}
            <div className="bg-[#080808] border-2 border-[#d4af37]/50 rounded-3xl p-6 sm:p-8 shadow-[0_0_40px_rgba(212,175,55,0.2)]">
              {wishSuccess && (
                <div className="mb-6 bg-[#123524] border border-[#d4af37] text-[#f3e5ab] p-4 rounded-xl text-center font-bold animate-pulse">
                  {firebaseError ? firebaseError : "🎉 ဆုတောင်းစကား အောင်မြင်စွာ ပို့ပြီးပါပြီ! ကျေးဇူးတင်ပါတယ်။"}
                </div>
              )}

              <form onSubmit={handlePostWish} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#f3e5ab] mb-1">မိမိအမည်</label>
                  <input
                    type="text"
                    maxLength={50}
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="သင့်အမည် (သို့) နာမည်ပြောင်"
                    required
                    className="w-full bg-[#050505] border border-[#d4af37]/50 focus:border-[#d4af37] rounded-xl px-4 py-3 text-[#f3e5ab] placeholder-gray-600 focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#f3e5ab] mb-1">Ko Jack အတွက် မွေးနေ့ဆုတောင်းစကား</label>
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={visitorMessage}
                    onChange={(e) => setVisitorMessage(e.target.value)}
                    placeholder="Ko Jack အတွက် မွေးနေ့ဆုတောင်းစကား ရေးပေးပါ..."
                    required
                    className="w-full bg-[#050505] border border-[#d4af37]/50 focus:border-[#d4af37] rounded-xl px-4 py-3 text-[#f3e5ab] placeholder-gray-600 focus:outline-none text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingWish}
                  className="w-full bg-gradient-to-r from-[#d4af37] via-[#f3e5ab] to-[#aa771c] text-black font-bold py-3.5 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(212,175,55,0.4)] disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-5 h-5" />
                  <span>{isSubmittingWish ? "ပို့ဆောင်နေပါသည်..." : "ဆုတောင်းစကား ပို့ရန် ❤️"}</span>
                </button>
              </form>

              {/* Wishes List */}
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 mt-8">
                <h3 className="text-sm font-bold tracking-widest text-[#d4af37] uppercase border-b border-[#d4af37]/30 pb-2">
                  ဆုတောင်းစာများ ({wishes.length})
                </h3>
                {wishes.map((w) => (
                  <div key={w.id} className="bg-[#050505] border border-[#d4af37]/30 rounded-2xl p-4 shadow-md space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[#f3e5ab] text-sm flex items-center space-x-1">
                        <Crown className="w-3.5 h-3.5 text-[#d4af37]" />
                        <span>{w.name}</span>
                      </span>
                      <span className="text-[10px] text-gray-500">
                        {w.createdAt?.seconds ? new Date(w.createdAt.seconds * 1000).toLocaleDateString() : 'ယခုလေးတင်'}
                      </span>
                    </div>
                    <p className="text-gray-300 text-sm pt-1">{w.message}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* QR CODE, URL COPY & WEB SHARE SECTION */}
            <div className="bg-[#080808] border-2 border-[#d4af37] rounded-3xl p-6 sm:p-8 shadow-[0_0_40px_rgba(212,175,55,0.3)] space-y-6 text-center">
              <div className="inline-flex items-center space-x-2 bg-[#d4af37]/20 px-4 py-1.5 rounded-full text-xs text-[#f3e5ab] font-bold">
                <QrCode className="w-4 h-4 text-[#d4af37]" />
                <span>QR Code & Web Share</span>
              </div>

              <h3 className="text-xl font-bold text-[#f3e5ab]">
                ဤမွေးနေ့ဝက်ဘ်ဆိုက်ကို မျှဝေရန် (Share Website)
              </h3>

              <div className="flex justify-center bg-white p-4 rounded-2xl w-fit mx-auto shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                <QRCodeSVG value={window.location.href} size={160} level="H" includeMargin={true} />
              </div>

              <p className="text-xs text-gray-400">
                ဖုန်းဖြင့် Scan ဖတ်၍ဖြစ်စေ၊ အောက်ပါခလုတ်များမှတဆင့်ဖြစ်စေ သူငယ်ချင်းများထံ မျှဝေနိုင်ပါသည်
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <button
                  onClick={handleCopyLink}
                  className="bg-[#121212] hover:bg-[#1a1a1a] border border-[#d4af37] text-[#f3e5ab] px-6 py-3 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-md"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-[#d4af37]" />}
                  <span>{copiedLink ? "Link ကူးယူပြီးပါပြီ!" : "Copy Link"}</span>
                </button>

                <button
                  onClick={handleWebShare}
                  className="bg-gradient-to-r from-[#d4af37] via-[#f3e5ab] to-[#aa771c] text-black px-6 py-3 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(212,175,55,0.3)] hover:opacity-90"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Web Share</span>
                </button>
              </div>
            </div>

            {/* GRAND FINALE SURPRISE */}
            <div className="text-center bg-gradient-to-r from-[#0c0c0c] via-[#050505] to-[#0c0c0c] border-2 border-[#d4af37] rounded-3xl p-8 sm:p-12 shadow-[0_0_60px_rgba(212,175,55,0.4)] space-y-6 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#d4af37]/20 rounded-full blur-3xl pointer-events-none"></div>

              <div className="flex justify-center space-x-3">
                <Heart className="w-9 h-9 text-[#d4af37] animate-pulse" />
                <Sparkles className="w-9 h-9 text-[#d4af37] animate-bounce" />
                <Heart className="w-9 h-9 text-[#d4af37] animate-pulse" />
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#aa771c] uppercase">
                ပျော်ရွှင်ဖွယ်မွေးနေ့ပါ Ko Jack ရေ 🥳❤️
              </h2>

              <p className="text-sm sm:text-base text-gray-200 max-w-xl mx-auto leading-relaxed">
                "May your dreams become reality. May your business grow bigger, your wallet become heavier, and your happiness never end!"
              </p>

              <div className="pt-4">
                <button
                  onClick={() => {
                    setCandlesBlown(false);
                    setCurrentPage(1);
                  }}
                  className="bg-[#050505] border-2 border-[#d4af37] hover:bg-[#123524] text-[#f3e5ab] px-8 py-3 rounded-full font-bold text-xs uppercase shadow-[0_0_20px_rgba(212,175,55,0.3)] cursor-pointer transition-all"
                >
                  အစမှပြန်စရန် 🎁
                </button>
              </div>
            </div>

            <div className="flex justify-start pt-4">
              <button 
                onClick={() => setCurrentPage(3)} 
                className="bg-[#0c0c0c] hover:bg-[#123524] border border-[#d4af37] text-[#f3e5ab] px-6 py-3 rounded-xl text-sm font-bold flex items-center space-x-2 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>နောက်သို့</span>
              </button>
            </div>
          </section>
        )}

      </main>

      {/* GLASSMORPHISM POPUP CARD WHEN CLICKING PHOTO */}
      {selectedGlassPhoto && (
        <div 
          onClick={() => setSelectedGlassPhoto(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer animate-fadeIn"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-[#080808]/90 backdrop-blur-2xl border-2 border-[#d4af37] rounded-3xl p-6 shadow-[0_0_50px_rgba(212,175,55,0.4)] space-y-4"
          >
            <button 
              onClick={() => setSelectedGlassPhoto(null)}
              className="absolute top-4 right-4 bg-[#d4af37] text-black p-2.5 rounded-full shadow-lg hover:scale-110 transition-transform z-50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-full h-[50vh] rounded-2xl overflow-hidden bg-black flex items-center justify-center">
              <img src={selectedGlassPhoto.url} alt={selectedGlassPhoto.title} className="w-full h-full object-contain" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-bold text-xl text-[#f3e5ab]">{selectedGlassPhoto.title}</h3>
              <p className="text-sm text-gray-300">{selectedGlassPhoto.caption}</p>
              <button
                onClick={() => {
                  const url = selectedGlassPhoto.url;
                  setSelectedGlassPhoto(null);
                  setFullscreenImage(url);
                }}
                className="mt-2 bg-gradient-to-r from-[#d4af37] to-[#aa771c] text-black font-bold px-6 py-2.5 rounded-xl text-sm shadow-md hover:opacity-95 transition-all cursor-pointer"
              >
                Full Photo ကြည့်ရန် 🔍
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN PHOTO MODAL */}
      {fullscreenImage && (
        <div 
          onClick={() => setFullscreenImage(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-5xl max-h-[90vh] w-full flex items-center justify-center">
            <button 
              onClick={() => setFullscreenImage(null)}
              className="absolute top-4 right-4 bg-[#d4af37] text-black p-3 rounded-full shadow-lg hover:scale-110 transition-transform z-50 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img 
              src={fullscreenImage} 
              alt="Ko Jack Fullscreen" 
              className="max-h-[85vh] max-w-full object-contain rounded-2xl border-4 border-[#d4af37] shadow-[0_0_50px_rgba(212,175,55,0.4)]"
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-gray-500 border-t border-[#d4af37]/20 mt-16 bg-[#040404]">
        <p>© 2026 Ko Jack Luxury Christmas Birthday Celebration • All rights reserved.</p>
      </footer>
    </div>
  );
}

// Falling Mini Photo Snow Component
function FallingPhotoSnow({ photos }: { photos: string[] }) {
  const [snowItems, setSnowItems] = useState<Array<{ id: number; src: string; left: number; duration: number; size: number; delay: number; rotate: number }>>([]);

  useEffect(() => {
    const items = Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      src: photos[i % photos.length],
      left: Math.random() * 100,
      duration: 14 + Math.random() * 16,
      size: 45 + Math.random() * 30,
      delay: Math.random() * 10,
      rotate: -15 + Math.random() * 30
    }));
    setSnowItems(items);
  }, [photos]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {snowItems.map((item) => (
        <div
          key={item.id}
          className="absolute top-[-100px] opacity-25 animate-fall rounded-xl border border-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.3)] bg-[#050505] overflow-hidden"
          style={{
            left: `${item.left}%`,
            width: `${item.size}px`,
            height: `${item.size * 1.25}px`,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
            animationIterationCount: 'infinite',
            animationTimingFunction: 'linear',
            transform: `rotate(${item.rotate}deg)`
          }}
        >
          <img src={item.src} alt="falling snow" className="w-full h-full object-cover opacity-80" />
        </div>
      ))}
    </div>
  );
}

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Sparkles, Heart, Star, Check, Instagram, Twitter, Facebook, Youtube, Download, AlertCircle, ArrowLeft } from 'lucide-react';

/**
 * PIGGY & KAY - THE SPARKLE WITHIN
 * A Framer-style, high-conversion launch site.
 */

// --- CONFIGURATION ---
const GOOGLE_SHEET_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzdi0VNKpXWY50NO2UHExKTs5k1jMnMuxbw67Kx2LuAowWIU7AFHrGXxF1IAdXPw5LU/exec"; 
// Use environment variable for backend API URL, defaults to same-origin /api for production
const BACKEND_API_URL = import.meta.env.VITE_BACKEND_API_URL || "/api"; 

const FONTS = {
  head: "font-['Bubblegum_Sans',_sans-serif]",
  title: "font-['Great_Vibes',_cursive]",
  // TODO: swap for the exact interior font used in the book if available
  book: "font-['Libre_Baskerville',_Georgia,_serif]",
  body: "font-['Nunito',_sans-serif]",
};

// Cream used in all of the book illustrations — page background matches so art blends seamlessly
const CREAM = '#FBF8EE';
const INK = '#46648A'; // dusty blue from the cover lettering (5.7:1 on cream)
// Primary button rose #C04D78 (from Piggy) — white text passes WCAG AA (4.6:1)

// USD — display only. Stripe charges the prices in api/create-checkout-session.js and server.js (keep all three in sync).
const BOOK_PRICES = {
  standard: { price: 24.99, label: 'Hardcover', note: 'Hardcover First Edition' },
  signed: { price: 29.99, label: 'Signed Hardcover', note: 'Personally signed by Amanda' },
};

// TODO: fill in before launch — footer links only render when set
const SITE_LINKS = {
  instagram: '',
  email: '',
};

// Class strings must be literal so Tailwind can detect them (#C04D78 = rose, #46648A = INK)
const BTN_PRIMARY = 'bg-[#C04D78] hover:bg-[#A83F66] text-white font-bold rounded-full shadow-lg transition-colors duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C04D78]/40';
const BTN_SECONDARY = 'bg-white/80 hover:bg-white font-bold rounded-full border-2 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#46648A]/30';

// Drop new artwork into /public/images using these names (w/h = intrinsic size, prevents layout shift)
const IMAGES = {
  snowAngels: { src: '/images/snow-angels.jpeg', width: 1021, height: 1032 },
  peekInside: { src: '/images/peek-inside-squirrel.jpeg', width: 1820, height: 1320 },
  authorPhoto: { src: '/images/amanda-and-piggy.png', width: 622, height: 921 },
  noses: { src: '/images/piggy-kay-noses.jpeg', width: 996, height: 1245 },
  cover: { src: '/images/PiggyKayWS_Cover.png', width: 1180, height: 1485 },
};

const PEEK_INSIDE_VERSES = [
  ['“It isn’t fair, Piggy! He’s ruining our day.', 'He grabs what he wants, and he runs right away!”'],
  ['“When moments feel tricky, or things fall apart,', 'That’s when we look deeper inside our own heart.”'],
  ['“The earth grows its treasures for all living there,', 'So we borrow from nature and learn how to share.”'],
];

// --- COMPONENTS ---

const TitleHeader = () => (
  <header className="w-full text-center shrink-0">
    <p className={`${FONTS.title} text-2xl md:text-4xl leading-tight`} style={{ color: INK }}>
      Piggy &amp; Kay
    </p>
    <h1 className={`${FONTS.title} text-5xl sm:text-6xl md:text-7xl md:tall:text-8xl leading-[1.1]`} style={{ color: INK }}>
      A Winter Sparkle
    </h1>
  </header>
);

const StoryImage = ({ image, alt, className = '', priority = false, ...rest }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`${className} flex items-center justify-center min-h-[140px] rounded-2xl border-2 border-dashed border-slate-300 text-slate-500 text-sm p-6 text-center`}>
        Add image: public{image.src}
      </div>
    );
  }
  return (
    <img
      src={image.src}
      width={image.width}
      height={image.height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : 'auto'}
      decoding={priority ? 'sync' : 'async'}
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
};

const CtaButtons = ({ onOrder, onWaitlist, className = 'sm:justify-center' }) => (
  <div className={`grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3 sm:items-center w-full ${className}`}>
    <button
      onClick={onOrder}
      className={`${BTN_PRIMARY} whitespace-nowrap text-[15px] sm:text-lg px-3 sm:px-8 py-3 sm:py-4 flex items-center justify-center gap-2`}
    >
      Order the Book
      <Sparkles size={18} className="hidden sm:inline text-yellow-100" aria-hidden="true" />
    </button>
    <button
      onClick={onWaitlist}
      className={`${BTN_SECONDARY} whitespace-nowrap text-[15px] sm:text-lg px-3 sm:px-8 py-3 sm:py-4`}
      style={{ color: INK, borderColor: INK }}
    >
      Join the Waitlist
    </button>
  </div>
);

const SparkleCursor = () => {
  const [sparkles, setSparkles] = useState([]);
  const sparkleCount = useRef(0);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (Math.random() > 0.3) return;
      const newSparkle = {
        id: sparkleCount.current++,
        x: e.clientX,
        y: e.clientY,
        size: Math.random() * 4 + 2, 
        style: { left: e.clientX, top: e.clientY, animationDuration: `${Math.random() * 0.8 + 0.4}s` }
      };
      setSparkles(prev => [...prev.slice(-15), newSparkle]); 
    };
    const allowSparkles = window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (allowSparkles) window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => { if (sparkles.length > 0) setSparkles(prev => prev.slice(1)); }, 100);
    return () => clearInterval(interval);
  }, [sparkles.length]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      {sparkles.map(s => (
        <div key={s.id} className="absolute rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(253,230,138,0.8)] animate-cursor-sparkle" style={{ ...s.style, width: s.size, height: s.size }} />
      ))}
    </div>
  );
};

// --- SNOW ---
const rand = (min, max) => Math.random() * (max - min) + min;

// Six-point crystal echoing the snowflakes drawn in the illustrations
const SnowCrystal = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#A9C1DD" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M12 2l-2.2 2.2M12 2l2.2 2.2M12 22l-2.2-2.2M12 22l2.2-2.2" />
  </svg>
);

const SnowDot = ({ size, blur = 0 }) => (
  <div
    className="rounded-full bg-white"
    style={{ width: size, height: size, boxShadow: '0 0 3px 1px rgba(110, 140, 185, 0.35)', filter: blur ? `blur(${blur}px)` : undefined }}
  />
);

// Far → near: small/slow/soft in the back, bigger/faster/crisper up front
const SNOW_LAYERS = [
  { count: 18, size: [2, 3], opacity: 0.55, duration: [18, 26], sway: 8, blur: 1 },
  { count: 12, size: [4, 6], opacity: 0.75, duration: [12, 18], sway: 16, blur: 0 },
  { count: 6, size: [8, 12], opacity: 0.9, duration: [9, 13], sway: 26, blur: 0, crystals: true },
];

// Fixed page-wide snowfall behind all content. Memoized so flakes don't jump on re-render (e.g. typing in the form).
const Snowfall = () => {
  const flakes = useMemo(() => {
    const scale = window.matchMedia('(max-width: 640px)').matches ? 0.6 : 1; // fewer flakes on phones (battery)
    return SNOW_LAYERS.flatMap((layer, li) =>
      [...Array(Math.round(layer.count * scale))].map((_, i) => {
        const duration = rand(...layer.duration);
        return {
          key: `${li}-${i}`,
          left: `${rand(0, 100)}%`,
          size: Math.round(rand(...layer.size)),
          opacity: layer.opacity,
          blur: layer.blur,
          crystal: layer.crystals && i % 2 === 0,
          duration: `${duration}s`,
          delay: `${-rand(0, duration)}s`, // negative delay = already mid-fall on page load
          swayDuration: `${rand(3, 6)}s`,
          sway: `${layer.sway}px`,
        };
      })
    );
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" style={{ backgroundColor: CREAM }} aria-hidden="true">
      <div className="snow-layer">
        {flakes.map(f => (
          <div key={f.key} className="absolute top-0 snow-fall" style={{ left: f.left, opacity: f.opacity, animationDuration: f.duration, animationDelay: f.delay }}>
            <div className="snow-sway" style={{ '--sway': f.sway, animationDuration: f.swayDuration, animationDelay: f.delay }}>
              {f.crystal ? <SnowCrystal size={f.size + 4} /> : <SnowDot size={f.size} blur={f.blur} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// A few flakes drifting over an illustration. Clipped to the image, so they can never cover text.
const IllustrationSnow = ({ count = 6 }) => {
  const flakes = useMemo(() => [...Array(count)].map((_, i) => {
    const duration = rand(7, 12);
    return {
      key: i,
      left: `${rand(5, 95)}%`,
      size: Math.round(rand(3, 6)),
      duration: `${duration}s`,
      delay: `${-rand(0, duration)}s`,
      swayDuration: `${rand(3, 5)}s`,
    };
  }), [count]);

  return (
    <div className="snow-layer absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {flakes.map(f => (
        <div key={f.key} className="absolute inset-0 illus-snow-fall" style={{ animationDuration: f.duration, animationDelay: f.delay }}>
          <div className="absolute top-0 snow-sway" style={{ left: f.left, '--sway': '10px', animationDuration: f.swayDuration }}>
            <SnowDot size={f.size} />
          </div>
        </div>
      ))}
    </div>
  );
};

const PiggyAndKayHero = ({ className, id }) => {
  const [imgSrc, setImgSrc] = useState("./images/piggy-kay-hero.png");
  return (
    <div className={`${className} relative flex items-center justify-center`}>
      <img 
        id={id} 
        src={imgSrc}
        crossOrigin="anonymous"
        onError={() => setImgSrc("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' width='600' height='500' viewBox='0 0 600 500'%3e%3crect width='600' height='500' fill='%23FFF0F5' rx='20' ry='20'/%3e%3ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%23EC4899'%3eImage Not Found%3c/text%3e%3c/svg%3e")}
        alt="Piggy and Kay sitting in the snow" 
        className="w-full h-auto object-contain drop-shadow-2xl hover:scale-[1.02] transition-transform duration-700 ease-in-out"
        style={{
            // Mask Updated: Starts fading at 10% (black 10%) instead of 30%, making it super soft
            maskImage: 'radial-gradient(ellipse 95% 90% at 50% 45%, black 10%, transparent 85%)',
            WebkitMaskImage: 'radial-gradient(ellipse 95% 90% at 50% 45%, black 10%, transparent 85%)'
        }}
      />
      <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[20%] left-[20%] w-2 h-2 bg-white rounded-full animate-pulse shadow-[0_0_10px_white]" style={{animationDelay: '0s'}}></div>
          <div className="absolute top-[40%] right-[30%] w-1.5 h-1.5 bg-white rounded-full animate-pulse shadow-[0_0_8px_white]" style={{animationDelay: '1.5s'}}></div>
          <div className="absolute bottom-[30%] left-[40%] w-1 h-1 bg-yellow-100 rounded-full animate-pulse" style={{animationDelay: '3s'}}></div>
      </div>
    </div>
  );
};

const SectionHeading = ({ id, children }) => (
  <h2 id={id} className={`${FONTS.title} text-5xl md:text-6xl text-center mb-6 md:mb-8`} style={{ color: INK }}>
    {children}
  </h2>
);

// Little "page turn" ornament between sections
const Divider = () => (
  <p aria-hidden="true" className="text-2xl select-none opacity-70" style={{ color: INK }}>✧</p>
);

// --- PEEK INSIDE ---
const PeekInside = () => (
  <section aria-labelledby="peek-inside" className="w-full max-w-3xl mx-auto">
    <SectionHeading id="peek-inside">Peek Inside</SectionHeading>

    {/* Full illustration always visible — no cropping. Edge-to-edge on phones (cream blends into the page). */}
    <div className="relative -mx-6 sm:mx-0">
      <StoryImage
        image={IMAGES.peekInside}
        alt="A squirrel running away with the snowman's arm while Piggy and Kay look on"
        className="block w-full h-auto"
      />
      <IllustrationSnow count={5} />
    </div>

    <div className={`${FONTS.book} text-center text-slate-700 text-base sm:text-lg md:text-xl leading-[2] mt-10 px-1 text-balance`}>
      {PEEK_INSIDE_VERSES.map((verse, i) => (
        <React.Fragment key={i}>
          {i > 0 && <p aria-hidden="true" className="my-6 tracking-[0.3em]">…</p>}
          <p>
            <span className="block">{verse[0]}</span>
            <span className="block">{verse[1]}</span>
          </p>
        </React.Fragment>
      ))}
    </div>
  </section>
);

// --- BUY BOX ---
const BuyBox = ({ onOrder, onWaitlist }) => (
  <section aria-labelledby="buy-box" className="w-full max-w-3xl mx-auto bg-white/70 rounded-[2rem] shadow-xl border border-white p-6 md:p-8 flex flex-col sm:flex-row items-center gap-6 md:gap-8">
    <StoryImage
      image={IMAGES.cover}
      alt="Book cover of Piggy & Kay: A Winter Sparkle"
      className="w-36 md:w-44 h-auto rounded-lg shadow-2xl shrink-0"
    />
    <div className="flex-1 min-w-0 w-full text-center sm:text-left space-y-2">
      <h2 id="buy-box" className="text-xl md:text-2xl font-extrabold text-slate-800">
        Piggy &amp; Kay: A Winter Sparkle
      </h2>
      <p className="text-slate-600">Hardcover First Edition • Ages 3–7</p>
      <p className="text-3xl font-extrabold" style={{ color: INK }}>
        ${BOOK_PRICES.standard.price.toFixed(2)} <span className="text-base font-semibold text-slate-600">USD</span>
      </p>
      <p className="text-base font-semibold text-slate-700">
        Signed copy ${BOOK_PRICES.signed.price.toFixed(2)}
      </p>
      <p className="text-sm text-slate-600 pb-2">Save 10% on 3+ copies • 15% on 5+ — perfect for gifting</p>
      <CtaButtons onOrder={onOrder} onWaitlist={onWaitlist} className="sm:justify-start" />
    </div>
  </section>
);

// --- FOOTER ---
const Footer = () => (
  <footer className="w-full mt-16 pt-8 border-t border-slate-200 text-center text-sm text-slate-600 space-y-3">
    {(SITE_LINKS.instagram || SITE_LINKS.email) && (
      <div className="flex justify-center items-center gap-6">
        {SITE_LINKS.instagram && (
          <a href={SITE_LINKS.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold hover:underline" style={{ color: INK }}>
            <Instagram size={18} aria-hidden="true" /> Instagram
          </a>
        )}
        {SITE_LINKS.email && (
          <a href={`mailto:${SITE_LINKS.email}`} className="font-semibold hover:underline" style={{ color: INK }}>
            Contact
          </a>
        )}
      </div>
    )}
    <p>We only use your email to share Piggy &amp; Kay news. Unsubscribe anytime.</p>
    <p>© {new Date().getFullYear()} Piggy &amp; Kay. All rights reserved.</p>
  </footer>
);

// --- MEET THE AUTHOR ---
const AuthorSection = () => (
  <section aria-labelledby="meet-author" className="w-full max-w-3xl mx-auto">
    <SectionHeading id="meet-author">Meet the Author</SectionHeading>

    {/* Side by side on every screen size — both frames are 4:5 so the real & storybook pair line up */}
    <div className="grid grid-cols-2 gap-3 sm:gap-6 items-start">
      <figure>
        {/* Bottom-weighted crop trims the empty space above Amanda's head */}
        <div className="aspect-[4/5] overflow-hidden rounded-2xl sm:rounded-3xl shadow-lg">
          <StoryImage
            image={IMAGES.authorPhoto}
            alt="Amanda Kay holding the real Piggy against her cheek"
            className="w-full h-full object-cover"
            style={{ objectPosition: '50% 80%' }}
          />
        </div>
        <figcaption className={`${FONTS.book} mt-3 text-sm sm:text-base italic text-slate-600 text-center`}>
          The real Piggy &amp; Kay
        </figcaption>
      </figure>
      <figure>
        <div className="relative aspect-[4/5]">
          <StoryImage
            image={IMAGES.noses}
            alt="Illustration of Piggy and Kay touching noses"
            className="w-full h-full object-contain"
          />
          <IllustrationSnow count={4} />
        </div>
        <figcaption className={`${FONTS.book} mt-3 text-sm sm:text-base italic text-slate-600 text-center`}>
          The storybook Piggy &amp; Kay
        </figcaption>
      </figure>
    </div>

    {/* Letter: left-aligned body for readability, centered heading + sign-off */}
    <div className={`${FONTS.book} max-w-prose mx-auto text-slate-700 text-lg leading-[1.8] mt-14`}>
      <h3 className={`${FONTS.title} text-4xl md:text-5xl mb-8 text-center`} style={{ color: INK }}>
        ✧ Meet the Real Piggy &amp; Kay ✧
      </h3>
      <div className="space-y-5 text-left">
      <p>Long before Piggy lived within the pages of a storybook, he lived in the arms of a little girl named Amanda Kay.</p>
      <p>The little girl in these stories borrowed my middle name. Piggy came as himself.</p>
      <p>As a professional athlete representing Canada, I have spent years exploring the intricacies of my own mind and the curious relationship between my thoughts, emotions and behaviours.</p>
      <p>Among the most valuable lessons I have learned is how to keep one difficult moment from becoming an entire day.</p>
      <p>What a gift, I thought, to encounter such wisdom in childhood, tucked between the pages of a bedtime story.</p>
      <p>And so began the adventures of Piggy and Kay.</p>
      <p>My hope is that the wisdom children first discover within these pages, they will one day recognize within themselves.</p>
      </div>
      <div className="text-center mt-8 space-y-5">
        <p className="italic">Their very own sparkle within.</p>
        <p aria-hidden="true" className="text-2xl" style={{ color: INK }}>✧</p>
        <div>
          <p>With love and a little wonder,</p>
          <p className={`${FONTS.title} text-4xl md:text-5xl mt-3 leading-tight`} style={{ color: INK }}>Amanda Kay van Uden</p>
          <p className={`${FONTS.title} text-3xl md:text-4xl leading-tight`} style={{ color: INK }}>&amp; the real Piggy</p>
        </div>
      </div>
    </div>
  </section>
);

// --- MAIN APP ---

export default function App() {
  const [view, setView] = useState('landing');
  const [userData, setUserData] = useState({ firstName: '', lastName: '', email: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [supporterNumber, setSupporterNumber] = useState(2348); 

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("success")) setView("success");
  }, []);

  const handleJoin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    if (GOOGLE_SHEET_WEB_APP_URL && GOOGLE_SHEET_WEB_APP_URL.startsWith("https://script.google.com")) {
        try {
            await fetch(GOOGLE_SHEET_WEB_APP_URL, {
                method: 'POST',
                mode: 'no-cors', 
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(userData)
            });
        } catch (error) { console.error("Error saving:", error); }
    } else {
        await new Promise(resolve => setTimeout(resolve, 1500));
    }
    setIsSubmitting(false);
    setView('preorder');
    // Scroll to top of page on form submit
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToForm = () => {
    document.getElementById('join-section').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('join-first-name')?.focus({ preventScroll: true }), 600);
  };

  const goToOrder = () => {
    setView('preorder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Mobile sticky "Order" bar only appears once the hero buttons have scrolled out of view
  const heroCtaRef = useRef(null);
  const [showSticky, setShowSticky] = useState(false);
  useEffect(() => {
    if (view !== 'landing' || !heroCtaRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setShowSticky(!entry.isIntersecting));
    observer.observe(heroCtaRef.current);
    return () => observer.disconnect();
  }, [view]);

  const inputClass = "w-full px-4 py-3 text-base rounded-xl border border-slate-200 bg-white/90 focus:bg-white focus:ring-2 focus:ring-[#C04D78]/40 focus:border-[#C04D78] focus:outline-none transition";

  return (
    <div className={`min-h-screen relative text-slate-800 ${FONTS.body} selection:bg-pink-200 cursor-auto overflow-x-hidden`}>
      <Snowfall />
      <SparkleCursor />

      {/* pb-28 on mobile leaves room for the sticky order bar */}
      <main className={`relative z-10 max-w-5xl mx-auto px-6 pb-28 md:pb-12 min-h-screen flex flex-col ${view === 'landing' ? 'pt-0' : 'pt-6'}`}>
        
        {view !== 'landing' && (
          <div className="w-full flex justify-center pt-4 md:pt-8 pb-2">
            <TitleHeader />
          </div>
        )}

        {view === 'landing' && (
          <div className="w-full flex-grow flex flex-col items-center gap-12 md:gap-16">
            
            {/* SECTION 1: HERO — exactly one screen tall. Image takes whatever height is left, so the buttons are never below the fold. */}
            <section className="hero-fit w-full flex flex-col items-center text-center pt-3 pb-4 md:pt-6 md:pb-6">
              <TitleHeader />

              <div className="relative flex-1 min-h-[140px] w-full my-2 md:my-3">
                <div className="fit-box absolute inset-0 flex items-center justify-center">
                  <div className="relative" style={{ width: `min(100cqw, calc(100cqh * ${IMAGES.snowAngels.width} / ${IMAGES.snowAngels.height}), 640px)`, aspectRatio: `${IMAGES.snowAngels.width} / ${IMAGES.snowAngels.height}` }}>
                    <StoryImage
                      image={IMAGES.snowAngels}
                      alt="Piggy and Kay making snow angels together"
                      className="block w-full h-full object-contain"
                      priority
                    />
                    <IllustrationSnow count={6} />
                  </div>
                </div>
              </div>

              <div className={`${FONTS.book} shrink-0 space-y-2 md:space-y-3 text-slate-700 max-w-2xl px-1 text-balance`}>
                <p className="text-lg md:text-xl italic leading-snug">
                  For every little one who’s ever said, ‘It isn’t fair!’
                </p>
                <p className="text-base sm:text-lg leading-relaxed">
                  A whimsical winter adventure about navigating big feelings, discovering new perspectives and finding the sparkle within.
                </p>
                <p className={`${FONTS.body} text-xs sm:text-sm font-bold uppercase tracking-[0.25em]`} style={{ color: INK }}>
                  Ages 3–7
                </p>
              </div>

              <div ref={heroCtaRef} className="shrink-0 mt-4 md:mt-5 w-full max-w-xl">
                <CtaButtons onOrder={goToOrder} onWaitlist={scrollToForm} />
              </div>
            </section>

            {/* SECTION 2: PEEK INSIDE */}
            <PeekInside />

            {/* SECTION 3: BUY BOX (second CTA, right after Peek Inside) */}
            <BuyBox onOrder={goToOrder} onWaitlist={scrollToForm} />

            <Divider />

            {/* SECTION 4: MEET THE AUTHOR */}
            <AuthorSection />

            <Divider />

            {/* SECTION 5: EMAIL SIGN UP */}
            <div id="join-section" className="scroll-mt-8 w-full max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-8 md:gap-12 bg-white/60 backdrop-blur-lg p-8 rounded-[2rem] shadow-xl border border-white relative overflow-hidden">
                {/* Decorative BG element */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-pink-200 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>

                <div className="w-full md:w-1/2 text-center md:text-left relative z-10">
                    <h2 className={`${FONTS.title} text-4xl md:text-5xl mb-2`} style={{ color: INK }}>
                        Join the Sparkle Club
                    </h2>
                    <p className="text-slate-600">
                        Be the first to hear about new Piggy &amp; Kay adventures, signed copies and little bits of sparkle for your family.
                    </p>
                </div>

                <div className="w-full md:w-1/2 relative z-10">
                  <form id="join-form" onSubmit={handleJoin} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <label htmlFor="join-first-name" className="sr-only">First name</label>
                      <input 
                        required
                        id="join-first-name"
                        type="text" 
                        autoComplete="given-name"
                        placeholder="First Name"
                        className={inputClass}
                        value={userData.firstName}
                        onChange={(e) => setUserData({...userData, firstName: e.target.value})}
                      />
                      <label htmlFor="join-last-name" className="sr-only">Last name (optional)</label>
                      <input 
                        id="join-last-name"
                        type="text" 
                        autoComplete="family-name"
                        placeholder="Last Name (optional)"
                        className={inputClass}
                        value={userData.lastName}
                        onChange={(e) => setUserData({...userData, lastName: e.target.value})}
                      />
                    </div>
                    <label htmlFor="join-email" className="sr-only">Email</label>
                    <input 
                      required
                      id="join-email"
                      type="email" 
                      autoComplete="email"
                      placeholder="Best email for magical updates"
                      className={inputClass}
                      value={userData.email}
                      onChange={(e) => setUserData({...userData, email: e.target.value})}
                    />
                    
                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className={`${BTN_PRIMARY} flex w-full text-lg md:text-xl py-4 justify-center items-center gap-2 group disabled:opacity-70`}
                    >
                      {isSubmitting ? (
                        <span className="animate-pulse">Sending magic...</span>
                      ) : (
                        <>
                          Join the Sparkle Club 
                          <Star size={20} className="group-hover:rotate-180 transition-transform duration-500 text-yellow-200 fill-yellow-200" />
                        </>
                      )}
                    </button>
                    <p className="text-center text-sm text-slate-600 leading-relaxed">
                      By joining, you’ll receive occasional emails from Amanda about Piggy &amp; Kay. Unsubscribe anytime.
                    </p>
                    <p className="text-center text-xs text-slate-600 font-semibold uppercase tracking-widest">
                      Piggy promises: No spam, only snacks...oh, and magic.
                    </p>
                  </form>
                </div>
            </div>

            {/* MOBILE STICKY ORDER BAR — slides in after the hero buttons scroll away */}
            <div
              aria-hidden={!showSticky}
              className={`fixed bottom-0 left-0 right-0 px-3 pt-3 backdrop-blur-md border-t border-pink-100 md:hidden z-50 transition-[transform,visibility] duration-300 ${showSticky ? 'translate-y-0 visible' : 'translate-y-full invisible'}`}
              style={{ backgroundColor: 'rgba(251, 248, 238, 0.92)', paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
            >
                <button 
                  onClick={goToOrder}
                  tabIndex={showSticky ? 0 : -1}
                  className={`${BTN_PRIMARY} w-full text-lg py-3 flex justify-center items-center gap-2`}
                >
                  Order the Book
                  <Sparkles size={18} className="text-yellow-100" aria-hidden="true" />
                </button>
            </div>

          </div>
        )}

        {/* --- VIEW 2: PRE-ORDER --- */}
        {view === 'preorder' && (
          <PreOrderView 
            userData={userData} 
            toSuccess={() => setView('success')} 
            onBack={() => setView('landing')}
          />
        )}

        {/* --- VIEW 3: SUCCESS --- */}
        {view === 'success' && (
          <SuccessView 
            userData={userData} 
            supporterNumber={supporterNumber} 
          />
        )}

        <Footer />
      </main>
    </div>
  );
}

// --- SUB-COMPONENTS ---

// Bulk discount tiers apply to the TOTAL number of copies across both editions
const MAX_COPIES = 20;
const getDiscountRate = (copies) => (copies >= 5 ? 0.15 : copies >= 3 ? 0.10 : 0);

function PreOrderView({ userData, toSuccess, onBack }) {
  const [quantities, setQuantities] = useState({ standard: 1, signed: 0 });
  const [donation, setDonation] = useState(0);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);

  const copies = quantities.standard + quantities.signed;
  const discountRate = getDiscountRate(copies);

  const changeQty = (key, delta) => {
    setQuantities(q => {
      const next = Math.max(0, q[key] + delta);
      const others = copies - q[key];
      return { ...q, [key]: Math.min(next, MAX_COPIES - others) };
    });
  };

  // Money maths in cents, rounded per edition line — identical to the server so the total matches Stripe exactly
  let subtotalCents = 0;
  let discountCents = 0;
  Object.entries(BOOK_PRICES).forEach(([key, e]) => {
    const line = quantities[key] * Math.round(e.price * 100);
    subtotalCents += line;
    discountCents += Math.round(line * discountRate);
  });
  const total = (subtotalCents - discountCents) / 100 + Number(donation || 0);

  // Handle checkout: call backend to create Stripe session
  const handleCheckout = async (e) => {
    e.preventDefault();
    if (copies < 1) return;
    setIsCheckingOut(true);
    setCheckoutError(null);

    try {
      const response = await fetch(`${BACKEND_API_URL}/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: quantities,
          donation: Number(donation)
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create checkout session');
      }

      const data = await response.json();
      
      // Redirect to Stripe Checkout
      window.location.href = data.sessionUrl;
    } catch (error) {
      console.error('Checkout error:', error);
      setCheckoutError(error.message || 'Something went wrong. Please try again.');
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 max-w-2xl mx-auto w-full pt-6">

      <button onClick={onBack} className="mb-6 inline-flex items-center gap-1 text-sm font-semibold hover:underline" style={{ color: INK }}>
        <ArrowLeft size={16} /> Back to the story
      </button>
      
      {/* Header Copy */}
      <div className="text-center mb-8 space-y-4">
        {userData.firstName ? (
          <>
        {/* Sparkle Badge */}
        <div className="flex justify-center mb-6">
          <div className="relative w-20 h-20 flex items-center justify-center group">
              <div className="absolute inset-0 bg-gradient-to-tr from-pink-300 to-purple-400 rounded-full animate-pulse opacity-70 blur-md"></div>
              <div className="relative w-full h-full bg-gradient-to-br from-pink-100 to-white rounded-full border-4 border-pink-200 flex items-center justify-center shadow-xl animate-bounce-gentle">
                  <Sparkles className="text-yellow-400 w-10 h-10 fill-yellow-400 drop-shadow-sm" />
              </div>
              <div className="absolute -top-2 -right-2"><Star size={16} className="text-yellow-300 fill-yellow-300 animate-spin-slow" /></div>
              <div className="absolute -bottom-1 -left-2"><Star size={12} className="text-purple-300 fill-purple-300 animate-pulse" /></div>
          </div>
        </div>
        
        <h2 className={`${FONTS.head} text-3xl md:text-4xl font-bold text-slate-800`}>
          It's official, you're in {userData.firstName}!
        </h2>
        
        <p className="text-slate-600 font-medium px-4 text-lg max-w-lg mx-auto leading-relaxed">
          You have joined a community of <span className="text-pink-600 font-bold">2,347</span> parents waiting for <span className="font-bold underline decoration-black decoration-2 underline-offset-2">Piggy & Kay: A Winter Sparkle</span>.
        </p>

        <div className="pt-2">
            <span className="inline-block bg-white/60 backdrop-blur-sm px-6 py-2 rounded-full text-purple-700 font-bold shadow-sm border border-purple-100 animate-pulse">
                Secure your copy by pre-ordering below!
            </span>
        </div>
          </>
        ) : (
          <h2 className={`${FONTS.title} text-5xl md:text-6xl`} style={{ color: INK }}>
            Bring home the sparkle
          </h2>
        )}
      </div>

      {/* Product Card */}
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        
        {/* Book Image & Details */}
        <div className="p-8 text-center relative overflow-hidden group cursor-pointer" style={{ backgroundColor: CREAM }}>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-300 via-purple-300 to-yellow-300" />
          
          <div className="relative inline-block transform group-hover:scale-105 transition-transform duration-500 perspective-1000">
             <img 
               src="/images/PiggyKayWS_Cover.png" 
               alt="Piggy & Kay: A Winter Sparkle Book Cover"
               className="w-40 md:w-48 h-56 md:h-64 object-cover rounded-lg shadow-2xl relative z-10"
               onError={() => console.log('Image failed to load')}
             />
          </div>
          
          <div className="mt-6">
            <h3 className="text-xl font-bold text-slate-800">Piggy & Kay: A Winter Sparkle</h3>
            <p className="text-slate-600 text-sm">Hardcover First Edition • Ages 3–7</p>
          </div>
        </div>

        {/* Controls */}
        <div className="p-6 md:p-8 space-y-6 md:space-y-8">

          <div className="space-y-3">
             <div className="flex justify-between items-center gap-2">
               <h3 className="font-bold text-slate-700">Choose your copies</h3>
               {discountRate > 0 && (
                 <span className="text-xs font-bold text-green-800 bg-green-100 px-2 py-1 rounded-full">
                   {(discountRate * 100).toFixed(0)}% off unlocked!
                 </span>
               )}
             </div>

             {Object.entries(BOOK_PRICES).map(([key, e]) => (
               <div key={key} className={`flex items-center justify-between gap-3 p-3 rounded-2xl border-2 transition ${quantities[key] > 0 ? 'border-[#C04D78] bg-pink-50' : 'border-slate-200 bg-white'}`}>
                 <div className="min-w-0">
                   <p className="font-bold text-slate-800">{e.label}</p>
                   <p className="text-sm text-slate-600">{e.note}</p>
                   <p className="text-lg font-extrabold" style={{ color: INK }}>${e.price.toFixed(2)}</p>
                 </div>
                 <div className="flex items-center gap-2 shrink-0" role="group" aria-label={`${e.label} quantity`}>
                   <button
                     type="button"
                     onClick={() => changeQty(key, -1)}
                     disabled={quantities[key] === 0}
                     aria-label={`Remove one ${e.label}`}
                     className="w-10 h-10 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center font-bold text-slate-700 hover:bg-pink-50 disabled:opacity-40 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C04D78]/30"
                   >−</button>
                   <span className="w-8 text-center font-bold text-xl" aria-live="polite">{quantities[key]}</span>
                   <button
                     type="button"
                     onClick={() => changeQty(key, 1)}
                     disabled={copies >= MAX_COPIES}
                     aria-label={`Add one ${e.label}`}
                     className="w-10 h-10 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center font-bold text-slate-700 hover:bg-pink-50 disabled:opacity-40 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C04D78]/30"
                   >+</button>
                 </div>
               </div>
             ))}

             <p className="text-xs text-slate-600">Discounts apply to the total number of copies, signed or not.</p>
             <div className="flex gap-2 text-xs">
                <div className={`flex-1 p-2 rounded text-center transition-colors ${copies >= 3 && copies < 5 ? 'bg-green-100 text-green-800 font-bold border border-green-200' : 'bg-slate-100 text-slate-600'}`}>
                  Buy 3 get 10% off
                </div>
                <div className={`flex-1 p-2 rounded text-center transition-colors ${copies >= 5 ? 'bg-green-100 text-green-800 font-bold border border-green-200' : 'bg-slate-100 text-slate-600'}`}>
                  Buy 5 get 15% off
                </div>
             </div>
          </div>

          <div className="space-y-3 pt-6 border-t border-dashed border-slate-200">
            <label className="font-bold text-slate-700 flex items-center gap-2">
              <Heart size={16} className="text-pink-500 fill-pink-500" />
              Help Piggy & Kay travel to local libraries.
            </label>
            <div className="grid grid-cols-4 gap-2">
               {[10, 25, 50].map(amt => (
                 <button 
                   key={amt}
                   onClick={() => setDonation(amt)}
                   className={`px-2 py-2 rounded-lg border font-medium text-sm transition ${donation === amt ? 'bg-pink-500 text-white border-pink-500' : 'bg-white border-slate-200 text-slate-600 hover:border-pink-300'}`}
                 >
                   ${amt}
                 </button>
               ))}
               <div className="relative">
                 <span className="absolute left-2 top-2 text-slate-400 text-sm">$</span>
                 <input 
                   type="number" 
                   value={donation}
                   onChange={(e) => setDonation(Number(e.target.value))}
                   className="w-full pl-5 pr-1 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:outline-none text-sm"
                   placeholder="Other"
                 />
               </div>
            </div>
            <p className="text-xs text-slate-500">Helps us create free resources for teachers.</p>
          </div>

          {/* Checkout Button */}
          <button 
            onClick={handleCheckout}
            disabled={isCheckingOut || copies < 1}
            className={`${BTN_PRIMARY} w-full disabled:bg-gray-400 py-4 text-lg flex items-center justify-between px-6 group cursor-pointer`}
          >
            <span>{isCheckingOut ? 'Creating checkout...' : copies < 1 ? 'Add a copy to continue' : 'Pre-order Now'}</span>
            <span className="bg-white/20 px-3 py-1 rounded-lg text-white font-mono group-hover:bg-white/30 transition-colors">
              ${total.toFixed(2)}
            </span>
          </button>

          {/* Delivery Timeline Note */}
          <p className="text-xs text-slate-500 text-center leading-relaxed">
            We want to get this right! Please allow 3–5 weeks for delivery on our first run. Thank you for your support!
          </p>

          {/* Error Message */}
          {checkoutError && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-sm">
              {checkoutError}
            </div>
          )}
          
          <div className="flex justify-center gap-6 opacity-60 hover:opacity-100 transition-opacity">
            <Instagram size={20} className="cursor-pointer hover:text-pink-600 transition-colors" />
            <Twitter size={20} className="cursor-pointer hover:text-blue-400 transition-colors" />
            <Facebook size={20} className="cursor-pointer hover:text-blue-700 transition-colors" />
            <Youtube size={20} className="cursor-pointer hover:text-red-600 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
}

function SuccessView({ userData, supporterNumber }) {
  const particles = Array.from({ length: 50 });
  const cardRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(null);

  useEffect(() => {
    if (!window.html2canvas) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadError(null);
    
    if (!window.html2canvas) {
        await new Promise(resolve => setTimeout(resolve, 500));
    }

    try {
      if (window.html2canvas && cardRef.current) {
        let canvas = null;
        
        canvas = await window.html2canvas(cardRef.current, {
          backgroundColor: null, 
          scale: 2, 
          useCORS: true, 
          logging: false,
          allowTaint: false 
        });

        canvas.toBlob((blob) => {
            if (!blob) {
                throw new Error("Canvas is empty");
            }
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `PiggyAndKay-Founder-${userData.firstName || 'Member'}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            setIsDownloading(false);
        }, 'image/png');

      } else {
        throw new Error("Library not loaded");
      }
    } catch (err) {
      console.error("Failed to download card:", err);
      
       try {
          const heroImage = document.getElementById('card-hero-image');
          const heroFallback = document.getElementById('card-hero-fallback');
          
          if(heroImage) heroImage.style.display = 'none';
          if(heroFallback) heroFallback.style.display = 'flex';

          const safeCanvas = await window.html2canvas(cardRef.current, {
              backgroundColor: null, 
              scale: 2, 
              useCORS: false, 
              logging: false
          });

          if(heroImage) heroImage.style.display = 'block';
          if(heroFallback) heroFallback.style.display = 'none';

          safeCanvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `PiggyAndKay-Founder-${userData.firstName || 'Member'}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                setIsDownloading(false);
          }, 'image/png');
       } catch (finalErr) {
           setDownloadError("Security settings blocked the image generation. Please try taking a screenshot instead!");
           setIsDownloading(false);
       }
    }
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-700 flex flex-col items-center w-full pt-10 pb-20">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {particles.map((_, i) => (
          <div 
            key={i}
            className="absolute w-2 h-2 rounded-sm animate-fall"
            style={{
               left: `${Math.random() * 100}%`,
               top: `-20px`,
               backgroundColor: ['#FFD700', '#FF69B4', '#E6E6FA', '#FFFFFF'][Math.floor(Math.random() * 4)],
               animationDuration: `${Math.random() * 2 + 3}s`,
               animationDelay: `${Math.random() * 0.5}s`
            }}
          />
        ))}
      </div>
      <div className="text-center mb-10 relative z-10 px-4">
        <h2 className={`${FONTS.head} text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600 mb-4`}>
          Welcome to the Inner Circle!
        </h2>
        <p className="text-lg md:text-xl text-slate-600">
           The magic is officially yours, {userData.firstName}.
        </p>
      </div>

      {/* CARD CONTAINER (This is what gets downloaded) */}
      <div className="relative group perspective-1000 mb-8 px-4">
        <div className="absolute -inset-1 bg-gradient-to-r from-red-400 via-yellow-400 to-purple-400 rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000 animate-pulse"></div>
        
        {/* The Card DOM Element */}
        <div 
          ref={cardRef}
          className="relative bg-white w-full max-w-sm rounded-xl p-6 shadow-2xl border border-slate-100 flex flex-col items-center text-center transform transition-transform group-hover:rotate-1"
        >
          <div className="w-full h-1 bg-gradient-to-r from-pink-300 via-yellow-200 to-purple-300 mb-6 rounded-full" />
          
          {/* We add an ID to the Hero image so we can toggle it during screenshot */}
          <div id="card-hero-image">
             <PiggyAndKayHero className="w-40 h-32 mb-4" />
          </div>

          {/* FALLBACK BADGE */}
          <div id="card-hero-fallback" style={{display: 'none'}} className="w-32 h-32 mb-4 rounded-full bg-pink-100 items-center justify-center border-4 border-pink-200">
             <div className="text-center">
                <Star className="w-12 h-12 text-yellow-400 mx-auto fill-yellow-400" />
                <span className={`text-pink-600 font-bold ${FONTS.head} text-lg`}>Piggy & Kay</span>
             </div>
          </div>

          <div className="bg-green-500 border border-green-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            Official Sparkle Holder
          </div>
          <h3 className={`${FONTS.head} text-3xl font-bold text-slate-800 mb-1`}>
            {userData.firstName} {userData.lastName}
          </h3>
          <p className="text-slate-400 text-sm mb-6">Supporter #{supporterNumber}</p>
          <div className="text-xs text-slate-500 italic border-t border-slate-100 pt-4 w-full">
            "You are now a part of Piggy & Kay's Sparkle Club where magic lives forever."
          </div>
        </div>
      </div>

      {/* Buttons: Download & Share */}
      <div className="flex flex-col gap-4 w-full max-w-xs justify-center items-center">
        
        {downloadError && (
             <div className="w-full mb-2 bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm flex items-start gap-2">
                 <AlertCircle size={16} className="mt-0.5 shrink-0" />
                 <span>{downloadError}</span>
             </div>
        )}

        <button 
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-slate-700 transition transform hover:scale-105 active:scale-95 mb-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isDownloading ? (
             <span className="animate-pulse">Creating Magic...</span>
          ) : (
             <>
               <Download size={18} />
               <span>Download Card</span>
             </>
          )}
        </button>

        <div className="flex gap-4 w-full justify-center">
            <a 
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent("I just pre-ordered my copy of \"Piggy & Kay: A Winter Sparkle.\" I can't wait to read this with the kids!")}&url=${encodeURIComponent("https://piggy-and-kay.vercel.app")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-[#1DA1F2] text-white px-4 py-3 rounded-full font-bold shadow-lg hover:bg-[#1a91da] transition transform hover:scale-105 active:scale-95 text-sm cursor-pointer"
            >
              <Twitter size={18} />
              <span>Tweet</span>
            </a>
            <a 
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent("https://piggy-and-kay.vercel.app")}&quote=${encodeURIComponent("I just pre-ordered my copy of \"Piggy & Kay: A Winter Sparkle.\" I can't wait to read this with the kids!")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-[#4267B2] text-white px-4 py-3 rounded-full font-bold shadow-lg hover:bg-[#365899] transition transform hover:scale-105 active:scale-95 text-sm cursor-pointer"
            >
              <Facebook size={18} />
              <span>Share</span>
            </a>
        </div>
      </div>
    </div>
  );
}

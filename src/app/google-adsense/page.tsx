"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Star,
  ChevronDown,
  Zap,
  Users,
  Shield,
  TrendingUp,
  Clock,
  Play,
  Sparkles,
  Lock,
  Award,
  X,
  Loader2,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const features = [
  "100% AdSense Approval Strategy",
  "Safe Loading Methods (No Ban)",
  "High CPC Niche Selection",
  "Premium Themes & Plugins",
  "Traffic Arbitrage Secrets",
  "Step-by-Step Video Modules",
  "Lifetime Access & Updates",
  "Secret Traffic Sources",
  "One-Time Payment",
  "Dedicated VIP Support",
];

const topics = [
  "AdSense Approval Masterclass",
  "How to Find $50+ CPC Keywords",
  "Automated Traffic Generation",
  "Safe AdSense Loading Techniques",
  "Avoiding Ad Limits & Bans",
  "Premium WordPress Setup",
  "Content Generation Secrets",
  "Social Media Arbitrage",
  "Scaling to $100/Day",
];

const lifeLessons = [
  "तेजी से AdSense अप्रूवल (Fast AdSense Approval)",
  "सुरक्षित लोडिंग तरीके (Safe Loading Methods)",
  "हाई CPC कीवर्ड्स (High CPC Keywords)",
  "ट्रैफिक आर्बिट्रेज (Traffic Arbitrage)",
  "अकाउंट बैन से बचाव (Protecting Account from Bans)",
  "प्रीमियम थीम्स (Premium Themes Access)",
  "डॉलर में कमाई (Earning in Dollars)",
];

const faqs = [
  {
    question: "क्या मुझे Life Time Access मिलेगा?",
    answer: "जी हाँ, एक बार पेमेंट करने के बाद आपको लाइफटाइम एक्सेस मिलेगा।",
  },
  {
    question: "क्या यह लोडिंग मेथड सुरक्षित है?",
    answer:
      "बिल्कुल, हम आपको 100% सुरक्षित और टेस्टेड तरीके सिखाते हैं जिससे आपके AdSense अकाउंट पर कोई खतरा नहीं होगा।",
  },
  {
    question: "Payment करने के बाद कोर्स कैसे मिलेगा?",
    answer:
      "पेमेंट कंफर्म होते ही आपको तुरंत वीडियो कोर्स, थीम्स और प्लगइन्स का डाउनलोड लिंक मिल जाएगा।",
  },
  {
    question: "क्या मुझे प्रीमियम थीम्स मुफ्त में मिलेंगी?",
    answer:
      "हाँ, इस कॉम्बो के साथ आपको GeneratePress, Astra Pro जैसी कई प्रीमियम थीम्स बिल्कुल मुफ्त दी जाएंगी।",
  },
  {
    question: "क्या कोर्स हिंदी में है?",
    answer:
      "जी हाँ, सभी वीडियो और गाइड आसान हिंदी भाषा में हैं ताकि आप सब कुछ अच्छे से समझ सकें।",
  },
];

const testimonials = [
  {
    name: "Vikas Sharma",
    badge: "Earned $450 in First Month",
    avatar: "https://i.pravatar.cc/100?img=11",
    quote:
      "Applied the loading methods and my CPC went from $0.02 to $1.4. The traffic arbitrage module alone is worth 10x the price of this course. Safe and effective.",
  },
  {
    name: "Neha Patel",
    badge: "Got Approval in 4 Days",
    avatar: "https://i.pravatar.cc/100?img=32",
    quote:
      "I was rejected 4 times by AdSense for 'Low Value Content'. Watched the approval module, made the exact changes, and got approved in just 4 days! Thanks a lot!",
  },
  {
    name: "Rohan K.",
    badge: "Scaled to $50/Day",
    avatar: "https://i.pravatar.cc/100?img=68",
    quote:
      "The premium themes included in the bundle are legit. Installed GeneratePress Pro, used their niche strategy, and my site speed + layout got me instant approval.",
  },
];

export default function GoogleAdsensePage() {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 15, seconds: 0 });
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    firstname: "",
    email: "",
    phone: "",
  });

  const handleOpenCheckout = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowCheckoutModal(true);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstname || !formData.email || !formData.phone) {
      toast.error("Please fill in all details");
      return;
    }

    try {
      setIsProcessing(true);
      const payload = {
        amount: 299,
        productinfo: "Google AdSense Loading and Approval Course",
        firstname: formData.firstname,
        email: formData.email,
        phone: formData.phone,
        userId: "guest",
        productId: "adsense_course_299",
        finalAmount: 299,
        isOfferPurchase: true,
      };

      const response = await axios.post("/api/payu/initiate", payload);

      if (response.data.success) {
        const { hash, txnid, key, udf1, udf2, udf3 } = response.data;

        const form = document.createElement("form");
        form.action = "https://secure.payu.in/_payment";
        form.method = "POST";

        const createInput = (name: string, value: string) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = name;
          input.value = value;
          return input;
        };

        form.appendChild(createInput("key", key));
        form.appendChild(createInput("txnid", txnid));
        form.appendChild(createInput("amount", payload.amount.toString()));
        form.appendChild(createInput("productinfo", payload.productinfo));
        form.appendChild(createInput("firstname", payload.firstname));
        form.appendChild(createInput("email", payload.email));
        form.appendChild(createInput("phone", payload.phone));

        const baseUrl = window.location.origin;
        form.appendChild(
          createInput("surl", `${baseUrl}/api/payu/offers-callback`)
        );
        form.appendChild(
          createInput("furl", `${baseUrl}/api/payu/offers-callback`)
        );
        form.appendChild(createInput("hash", hash));

        form.appendChild(createInput("udf1", udf1));
        form.appendChild(createInput("udf2", udf2));
        form.appendChild(createInput("udf3", udf3));

        document.body.appendChild(form);
        form.submit();
      } else {
        toast.error(response.data.message || "Failed to initiate payment");
        setIsProcessing(false);
      }
    } catch (error: any) {
      console.error("PayU initiation error:", error);
      toast.error(
        error.response?.data?.message || "Failed to connect to payment gateway"
      );
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0)
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0)
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 0, minutes: 15, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const padZero = (num: number) => num.toString().padStart(2, "0");

  return (
    <div className="min-h-screen bg-[#fdf8f1] text-[#0b1220] font-sans selection:bg-orange-500 selection:text-white overflow-x-hidden pb-24 md:pb-0">
      {/* Top Announcement Strip */}
      <div className="bg-orange-500 text-white text-center py-2 px-3 text-[11px] sm:text-xs font-bold tracking-wide">
        🚀 Start Earning $100/Day with our Safe AdSense Loading & Approval Protocol — Limited Time ₹299 Offer!
      </div>

      {/* Dark Navy Hero Section */}
      <section className="relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-orange-500/15 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-orange-400/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 relative z-10">
          {/* Urgency Countdown Badge */}
          <div className="flex justify-center mb-5 sm:mb-6">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-white/5 border border-orange-500/40 px-3.5 py-1.5 rounded-full text-xs sm:text-sm">
              <span className="flex h-2 w-2 rounded-full bg-orange-500 animate-pulse shrink-0" />
              <span className="font-bold text-orange-400 tracking-wide">
                100% WORKING IN 2026
              </span>
              <span className="text-white/30">|</span>
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-semibold">
                <Clock className="w-3.5 h-3.5 text-orange-400" />
                Ends in {padZero(timeLeft.hours)}:{padZero(timeLeft.minutes)}:
                {padZero(timeLeft.seconds)}
              </span>
            </div>
          </div>

          {/* Headline & Hindi/English Value Prop */}
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12] text-white mb-4">
              Google AdSense{" "}
              <span className="text-orange-400">Loading &amp; Approval</span>{" "}
              Masterclass
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Fast AdSense Approval पाएं और बिना Account Ban के सुरक्षित तरीके से{" "}
              <span className="text-white font-semibold">
                $50+ CPC Keywords &amp; Traffic Arbitrage
              </span>{" "}
              से अपनी कमाई स्केल करें।
            </p>
          </div>

          {/* Hero Split Grid */}
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-white/5 p-2 shadow-2xl">
                <div className="absolute top-3 left-3 bg-orange-500 text-white font-bold px-3 py-1 rounded-full z-20 text-[11px] uppercase tracking-wider shadow">
                  Unreleased Secret 🔥
                </div>
                <div
                  onClick={handleOpenCheckout}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleOpenCheckout(e as unknown as React.MouseEvent);
                    }
                  }}
                  className="aspect-video bg-[#070c16] rounded-xl overflow-hidden relative flex items-center justify-center border border-white/10 cursor-pointer group"
                >
                  <div className="absolute inset-0 bg-[url('/offers/adsense.jpg')] bg-cover bg-center opacity-80 group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220]/80 via-[#0b1220]/20 to-transparent" />
                  <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/40 group-hover:scale-110 transition-transform">
                    <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white ml-1" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Quick Unlock + CTA */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="lg:col-span-6 flex flex-col"
            >
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-6 mb-5">
                <h2 className="text-white font-bold text-base sm:text-lg mb-3.5 flex items-center gap-2 border-b border-white/10 pb-3">
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400 fill-orange-400 shrink-0" />
                  What You&apos;ll Unlock Today
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {features.slice(0, 6).map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
                      <span className="text-slate-200 text-xs sm:text-sm font-medium">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <motion.button
                onClick={handleOpenCheckout}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black text-base sm:text-lg py-4 px-6 rounded-xl shadow-lg shadow-orange-500/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>JOIN NOW FOR JUST ₹299</span>
                <Zap className="w-5 h-5 fill-white shrink-0" />
              </motion.button>

              <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">
                    Regular Price:{" "}
                    <span className="line-through text-slate-400">₹4,999</span>
                  </span>
                  <span className="bg-orange-500/20 text-orange-300 font-bold px-2 py-0.5 rounded-full text-xs">
                    Save 94%
                  </span>
                </div>
                <span className="text-slate-300 flex items-center gap-1.5 font-medium">
                  <Shield className="w-3.5 h-3.5 text-orange-400" />
                  Instant Access • Hindi + English
                </span>
              </div>
            </motion.div>
          </div>

          {/* Trust Strip */}
          <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-white/5 rounded-xl p-3 sm:p-4 border border-white/10">
              <div className="text-xl sm:text-2xl font-black text-white">
                ₹1.2Cr+
              </div>
              <div className="text-[11px] sm:text-xs text-orange-400 font-semibold uppercase tracking-wider mt-0.5">
                Earnings Generated
              </div>
            </div>
            <div className="bg-white/5 rounded-xl p-3 sm:p-4 border border-white/10">
              <div className="text-xl sm:text-2xl font-black text-white">
                98%
              </div>
              <div className="text-[11px] sm:text-xs text-orange-400 font-semibold uppercase tracking-wider mt-0.5">
                Approval Success
              </div>
            </div>
            <div className="bg-white/5 rounded-xl p-3 sm:p-4 border border-white/10">
              <div className="text-xl sm:text-2xl font-black text-white">
                5,400+
              </div>
              <div className="text-[11px] sm:text-xs text-orange-400 font-semibold uppercase tracking-wider mt-0.5">
                Active Students
              </div>
            </div>
            <div className="bg-white/5 rounded-xl p-3 sm:p-4 border border-white/10">
              <div className="text-xl sm:text-2xl font-black text-white">
                4.9/5
              </div>
              <div className="text-[11px] sm:text-xs text-orange-400 font-semibold uppercase tracking-wider mt-0.5">
                Verified Rating
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Modules / Topics */}
      <section className="py-10 sm:py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0b1220] text-orange-400 text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Course Curriculum
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-[#0b1220] tracking-tight mb-2.5">
              Inside The{" "}
              <span className="text-orange-600">AdSense Masterclass</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Everything you need to bypass strict Google policies, get fast
              approval, and scale your revenue safely.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {topics.map((topic, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04 }}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3.5 shadow-xs hover:border-orange-300 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0 font-bold text-sm">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                    Module {idx + 1}
                  </p>
                  <h3 className="text-sm sm:text-base font-bold text-[#0b1220] leading-snug">
                    {topic}
                  </h3>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-700 px-4 py-2 rounded-full text-xs sm:text-sm font-bold mb-5">
              <TrendingUp className="w-4 h-4 shrink-0" />
              Includes $500+ Worth of Premium WP Themes &amp; Plugins Free
            </div>
          </div>
        </div>
      </section>

      {/* What You'll Learn (lifeLessons + features) */}
      <section className="py-10 sm:py-16 px-4 sm:px-6 border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-4xl font-black text-[#0b1220] tracking-tight mb-3">
              Why Do 99% Beginners Fail in AdSense?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Most people waste months struggling for approval or get hit with{" "}
              <strong className="text-[#0b1220]">Ad Limits</strong> and{" "}
              <strong className="text-[#0b1220]">Account Bans</strong> using
              outdated tricks. Learn the exact safe workflow in Hindi &amp;
              English.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Hindi + English Key Outcomes */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#0b1220]">
                    What You Will Learn (हिंदी + English)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Step-by-step practical lessons
                  </p>
                </div>
              </div>
              <div className="space-y-2.5">
                {lifeLessons.map((lesson, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 bg-[#fdf8f1] border border-slate-200/80 rounded-xl p-3"
                  >
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm font-semibold text-[#0b1220]">
                      {lesson}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Complete Bundle Features */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#0b1220]">
                      Everything Included in ₹299
                    </h3>
                    <p className="text-xs text-slate-500">
                      One-time fee, lifetime access
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 bg-[#fdf8f1] border border-slate-200/80 rounded-xl p-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
                      <span className="text-xs sm:text-sm font-semibold text-[#0b1220]">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleOpenCheckout}
                className="mt-6 w-full bg-[#0b1220] hover:bg-orange-500 text-white font-bold py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
              >
                <span>Get Instant Access — ₹299</span>
                <Zap className="w-4 h-4 text-orange-400 fill-orange-400" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Student Testimonials */}
      <section className="py-10 sm:py-16 px-4 sm:px-6 border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-4xl font-black text-[#0b1220] tracking-tight">
              Real Results From Students
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 flex items-center justify-center gap-1.5">
              <Users className="w-4 h-4 text-orange-500" />
              Trusted by 5,400+ bloggers &amp; digital creators
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {testimonials.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.avatar}
                        alt={item.name}
                        className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-[#0b1220] text-sm sm:text-base flex items-center gap-1 truncate">
                          {item.name}
                          <CheckCircle2 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        </h4>
                        <p className="text-xs font-semibold text-orange-600 truncate">
                          {item.badge}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-1 mt-4 pt-3 border-t border-slate-100">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-orange-400 text-orange-400"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing / Offer Box */}
      <section className="py-10 sm:py-16 px-4 sm:px-6 border-t border-slate-200/80">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-[#0b1220] text-white p-5 sm:p-8 text-center relative">
              <span className="inline-block bg-orange-500 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3">
                Limited Time Offer • Save 94%
              </span>
              <h2 className="text-xl sm:text-3xl font-black tracking-tight">
                Price Increases to ₹4,999 In:
              </h2>

              <div className="flex items-center justify-center gap-2.5 sm:gap-4 mt-5">
                <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 sm:px-5 sm:py-3 min-w-[64px] sm:min-w-[84px]">
                  <div className="text-2xl sm:text-4xl font-black text-white">
                    {padZero(timeLeft.hours)}
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-300 uppercase tracking-wider font-semibold">
                    Hours
                  </div>
                </div>
                <span className="text-2xl sm:text-3xl font-black text-orange-400">
                  :
                </span>
                <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 sm:px-5 sm:py-3 min-w-[64px] sm:min-w-[84px]">
                  <div className="text-2xl sm:text-4xl font-black text-white">
                    {padZero(timeLeft.minutes)}
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-300 uppercase tracking-wider font-semibold">
                    Minutes
                  </div>
                </div>
                <span className="text-2xl sm:text-3xl font-black text-orange-400">
                  :
                </span>
                <div className="bg-orange-500/20 border border-orange-500/40 rounded-xl px-3.5 py-2.5 sm:px-5 sm:py-3 min-w-[64px] sm:min-w-[84px]">
                  <div className="text-2xl sm:text-4xl font-black text-orange-400">
                    {padZero(timeLeft.seconds)}
                  </div>
                  <div className="text-[10px] sm:text-xs text-orange-200 uppercase tracking-wider font-semibold">
                    Seconds
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-8 text-center">
              <div className="flex items-baseline justify-center gap-3 mb-2">
                <span className="text-lg sm:text-xl text-slate-400 line-through font-bold">
                  ₹4,999
                </span>
                <span className="text-4xl sm:text-5xl font-black text-[#0b1220]">
                  ₹299
                </span>
                <span className="text-xs sm:text-sm font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                  One-Time
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mb-6">
                Includes full video masterclass + GeneratePress &amp; Astra Pro
                themes + lifetime updates.
              </p>

              <motion.button
                onClick={handleOpenCheckout}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto sm:min-w-[300px] bg-orange-500 hover:bg-orange-600 text-white font-black text-base sm:text-lg py-4 px-8 rounded-xl shadow-lg shadow-orange-500/25 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>UNLOCK COURSE — ₹299</span>
                <Zap className="w-5 h-5 fill-white" />
              </motion.button>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-orange-500" /> Secure PayU
                  Checkout
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-orange-500" /> 256-bit Encrypted
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-10 sm:py-16 px-4 sm:px-6 border-t border-slate-200/80">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-4xl font-black text-[#0b1220] tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full text-left p-4 sm:p-5 font-bold text-[#0b1220] flex justify-between items-center gap-3 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base">{faq.question}</span>
                  <span
                    className={`transform transition-transform p-1.5 rounded-full shrink-0 ${
                      openFaq === idx
                        ? "rotate-180 bg-orange-50 text-orange-600"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                </button>
                <AnimatePresence>
                  {openFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          <p className="text-center mt-10 text-slate-500 text-xs sm:text-sm font-medium">
            © 2026 AdSense Masterclass. All rights reserved.
          </p>
        </div>
      </section>

      {/* Sticky Mobile Bottom CTA Bar */}
      <div className="fixed bottom-0 inset-x-0 px-4 py-3 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-8px_24px_rgba(11,18,32,0.12)] z-50 md:hidden flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] text-slate-400 font-bold line-through">
            ₹4,999 Original
          </div>
          <div className="text-lg font-black text-[#0b1220] leading-tight">
            ₹299/- <span className="text-xs font-bold text-orange-600">Only</span>
          </div>
        </div>
        <button
          onClick={handleOpenCheckout}
          className="bg-orange-500 hover:bg-orange-600 text-white font-black text-sm uppercase tracking-wide py-3 px-6 rounded-xl shadow-md shadow-orange-500/30 active:scale-95 transition-all cursor-pointer"
        >
          Buy Now
        </button>
      </div>

      {/* Mobile-Friendly PayU Checkout Modal */}
      <AnimatePresence>
        {showCheckoutModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-[#0b1220]/75 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-[calc(100vw-1.5rem)] sm:max-w-md overflow-hidden relative my-auto"
            >
              {/* Header */}
              <div className="bg-[#0b1220] p-5 sm:p-6 text-white relative border-b border-white/10">
                <button
                  type="button"
                  aria-label="Close checkout modal"
                  onClick={() => setShowCheckoutModal(false)}
                  className="absolute top-4 right-4 text-slate-300 hover:text-white transition-colors bg-white/10 p-1.5 rounded-full cursor-pointer"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Complete Purchase
                </h3>
                <p className="text-orange-400 font-medium text-xs sm:text-sm mt-0.5">
                  Secure your spot &amp; get instant access
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleCheckoutSubmit} className="p-5 sm:p-6">
                <div className="flex justify-between items-center mb-5 bg-[#fdf8f1] p-3.5 sm:p-4 rounded-xl border border-slate-200">
                  <div>
                    <h4 className="font-bold text-[#0b1220] text-sm">
                      AdSense Masterclass
                    </h4>
                    <p className="text-xs text-slate-600 font-medium mt-0.5">
                      + Premium Themes &amp; Plugins
                    </p>
                  </div>
                  <div className="text-xl sm:text-2xl font-black text-[#0b1220]">
                    ₹299
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-[#0b1220] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.firstname}
                      onChange={(e) =>
                        setFormData({ ...formData, firstname: e.target.value })
                      }
                      className="w-full px-3.5 py-3 rounded-xl bg-[#fdf8f1] border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all placeholder:text-slate-400 text-[#0b1220] text-sm font-medium"
                      placeholder="e.g. Rahul Kumar"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-[#0b1220] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full px-3.5 py-3 rounded-xl bg-[#fdf8f1] border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all placeholder:text-slate-400 text-[#0b1220] text-sm font-medium"
                      placeholder="Course access will be sent here"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-[#0b1220] mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full px-3.5 py-3 rounded-xl bg-[#fdf8f1] border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all placeholder:text-slate-400 text-[#0b1220] text-sm font-medium"
                      placeholder="10-digit mobile number"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full mt-6 bg-orange-500 hover:bg-orange-600 text-white font-black uppercase tracking-wider py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Processing...
                    </>
                  ) : (
                    <>
                      Pay ₹299 Securely <Shield className="w-5 h-5" />
                    </>
                  )}
                </button>

                <div className="mt-4 flex items-center justify-center gap-4 text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Shield size={14} className="text-orange-500" />
                    <span className="text-xs font-semibold">256-bit Secure</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap size={14} className="text-orange-500" />
                    <span className="text-xs font-semibold">
                      Instant Delivery
                    </span>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

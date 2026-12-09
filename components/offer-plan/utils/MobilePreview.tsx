import React, { useState, useEffect } from 'react';
import { Icons } from '@/config/icons';
import { getImageUrl } from '@/lib/utils/image.utils';
import { CreateOfferPlanInput } from '@/lib/types/offer-plan.types';

interface MobilePreviewProps {
  formData: Partial<CreateOfferPlanInput>;
  liveBgImage?: string | null;
}

export default function MobilePreview({ formData, liveBgImage }: MobilePreviewProps) {
  const bgImage = liveBgImage || getImageUrl(formData.bgImage);
  const badgeText = formData.badgeText || '24 HOURS ONLY!';
  const title = formData.title || 'SPECIAL OFFER';
  const subtitle = formData.subtitle || 'Just for you!';
  const price = formData.price || 0;
  const originalPrice = formData.originalPrice;
  const features = formData.features || ['High Quality', 'Fast Generation', 'For Any Style'];
  const buttonText = formData.buttonText || `GET ${formData.promptLimit || 5} IMAGES FOR ₹${price}`;
  const promptLimit = formData.promptLimit || 5;

  const [currentTime, setCurrentTime] = useState<string>('12:00');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const [isDarkBg, setIsDarkBg] = useState(true);

  useEffect(() => {
    if (!bgImage) {
      setIsDarkBg(true);
      return;
    }

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = bgImage;
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width || 1;
        // We only care about the top ~10% where the status bar sits
        canvas.height = Math.max(30, Math.floor((img.height || 100) * 0.1));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        
        let r = 0, g = 0, b = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
        }
        
        const count = data.length / 4;
        r = Math.floor(r / count);
        g = Math.floor(g / count);
        b = Math.floor(b / count);
        
        // HSP brightness calculation
        const hsp = Math.sqrt(
          0.299 * (r * r) +
          0.587 * (g * g) +
          0.114 * (b * b)
        );
        
        setIsDarkBg(hsp < 150); // 150 is a good threshold for "dark enough for white text"
      } catch (err) {
        // Fallback if cross-origin canvas read fails
        setIsDarkBg(true);
      }
    };
  }, [bgImage]);

  const [timeLeft, setTimeLeft] = useState<{days?: string, hours: string, minutes: string, seconds: string}>({ hours: '23', minutes: '59', seconds: '59' });

  useEffect(() => {
    const limitHours = formData.timeLimit || 24;
    // Set a fake end time "limitHours" from now for the preview
    const endTime = new Date(Date.now() + limitHours * 3600 * 1000);

    const updateCountdown = () => {
      const diffMs = endTime.getTime() - new Date().getTime();

      if (diffMs <= 0) {
        setTimeLeft({ hours: '00', minutes: '00', seconds: '00' });
        return;
      }

      const totalSeconds = Math.floor(diffMs / 1000);
      const d = Math.floor(totalSeconds / 86400);
      const h = Math.floor((totalSeconds % 86400) / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;

      setTimeLeft({
        days: d > 0 ? d.toString().padStart(2, '0') : undefined,
        hours: h.toString().padStart(2, '0'),
        minutes: m.toString().padStart(2, '0'),
        seconds: s.toString().padStart(2, '0'),
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [formData.timeLimit]);

  return (
    <div className="sticky top-24 flex justify-center items-start">
      {/* Mobile Device Frame */}
      <div className="relative w-[370px] h-[680px] bg-background rounded-[3rem] border-[8px] border-primary shadow-2xl overflow-hidden flex flex-col items-center select-none">
        {/* Notch */}
        <div className="absolute top-0 w-32 h-6 bg-primary rounded-b-3xl z-50 pointer-events-none"></div>

        {/* Status Bar */}
        <div className={`w-full h-8 flex justify-between items-center px-6 pt-2 z-40 text-xs font-bold relative transition-colors duration-500 pointer-events-none ${isDarkBg ? 'text-white' : 'text-black'}`}>
          <span className="z-40 relative tracking-wider drop-shadow-sm">{currentTime}</span>
          <div className="flex gap-1.5 z-40 relative items-center drop-shadow-sm">
            {/* Cellular Signal Icon */}
            <svg width="14" height="10" viewBox="0 0 14 10" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <rect x="0" y="6" width="3" height="4" rx="1" />
              <rect x="5" y="4" width="3" height="6" rx="1" />
              <rect x="10" y="0" width="3" height="10" rx="1" />
            </svg>
            <span className="text-[10px] mx-0.5">5G</span>
            {/* Battery Icon */}
            <svg width="20" height="10" viewBox="0 0 20 10" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <rect x="0" y="0" width="18" height="10" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <rect x="2" y="2" width="10" height="6" rx="1" />
              <path d="M19 3V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Background Layer */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          {bgImage ? (
            <img src={bgImage} alt="Offer Background" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-primary" />
          )}
          {/* Subtle gradient to ensure bottom content readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/90"></div>
        </div>

        {/* Scrollable Content Area */}
        <div className="z-10 w-full flex-1 overflow-y-auto relative flex flex-col items-center pt-2 pb-6 px-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">

          {/* Top Actions */}
          <div className="w-full flex justify-start mb-2">
            <Icons.x className="text-white cursor-pointer" size={24} />
          </div>

          {/* Badge */}
          {badgeText && (
            <div className="bg-gradient-to-r from-accent to-accent/80 text-background px-4 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 mb-3 shadow-lg shadow-accent/30 uppercase tracking-wide">
              <Icons.clock size={14} className="stroke-[2.5]" /> {badgeText}
            </div>
          )}

          {/* Title */}
          <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent/80 text-center uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] leading-none mb-2 font-heading tracking-tight">
            {title}
          </h2>

          {/* Subtitle */}
          <div className="flex items-center justify-center gap-3 mb-auto text-white">
            <Icons.chevronRight className="text-accent rotate-180 stroke-[3]" size={16} />
            <p className="text-[15px] font-bold tracking-wider text-center">{subtitle}</p>
            <Icons.chevronRight className="text-accent stroke-[3]" size={16} />
          </div>

          {/* Glassmorphic Card */}
          <div className="w-full bg-white/5 backdrop-blur-md border border-white/20 rounded-3xl mt-16 flex flex-col items-center pt-10 pb-6 px-4 relative shadow-[0_0_40px_rgba(0,0,0,0.5)]">

            {/* The Big Number (Prompt Limit) floating at the top */}
            <div className="absolute -top-[4.5rem] flex flex-col items-center justify-center w-full">
              <span className="text-[7rem] font-black leading-none text-transparent bg-clip-text bg-gradient-to-b from-accent via-accent to-accent/80 drop-shadow-[0_10px_10px_rgba(0,0,0,0.6)] font-heading">
                {promptLimit}
              </span>
            </div>

            {/* Premium Text */}
            <div className="mt-2 flex flex-col items-center w-full">
              <p className="text-white font-black text-center leading-tight tracking-[0.2em] uppercase text-[20px]">
                PREMIUM<br />AI IMAGES
              </p>
            </div>

            {/* Features Row */}
            {features.length > 0 && (
              <div className="mt-4 flex items-center justify-center gap-2 text-[9px] text-white/80 uppercase tracking-widest text-center flex-wrap px-2">
                {features.map((feat, idx) => (
                  <React.Fragment key={idx}>
                    <span>{feat}</span>
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Price Container */}
            <div className="mt-6 w-full border border-white/10 rounded-2xl bg-primary/40 relative flex flex-col items-center justify-center py-4">
              <div className="absolute -top-2.5 bg-gradient-to-r from-accent to-accent/80 text-background text-[10px] font-black px-4 py-0.5 rounded-full uppercase tracking-widest">
                SPECIAL PRICE
              </div>

              <div className="flex items-center justify-center gap-4 mt-1">
                {/* Decorative Left Beams */}
                <div className="flex flex-col gap-1 opacity-60">
                  <div className="w-1.5 h-0.5 bg-white rotate-45 translate-x-1"></div>
                  <div className="w-2.5 h-0.5 bg-white"></div>
                  <div className="w-1.5 h-0.5 bg-white -rotate-45 translate-x-1"></div>
                </div>

                {/* Price Number */}
                <div className="flex flex-col items-center justify-center">
                  {originalPrice !== undefined && originalPrice > price && (
                    <div className="text-white/50 text-xl font-black line-through decoration-primary-500 decoration-2 mb-1">
                      ₹{originalPrice}
                    </div>
                  )}
                  <div className="flex items-start text-transparent bg-clip-text bg-gradient-to-r from-accent via-background to-background font-black leading-none">
                    <span className="text-3xl mt-1.5">₹</span>
                    <span className="text-[4rem] leading-none tracking-tighter">{price}</span>
                  </div>
                </div>

                {/* Decorative Right Beams */}
                <div className="flex flex-col gap-1 opacity-60">
                  <div className="w-1.5 h-0.5 bg-white -rotate-45 -translate-x-1"></div>
                  <div className="w-2.5 h-0.5 bg-white"></div>
                  <div className="w-1.5 h-0.5 bg-white rotate-45 -translate-x-1"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Countdown Widget */}
          <div className="mt-4 w-10/12 border border-accent/30 bg-primary/60 rounded-[1.25rem] py-2 px-4 flex items-center justify-center gap-4 backdrop-blur-md">
            <div className="w-10 h-10 rounded-full border-2 border-accent flex items-center justify-center bg-accent/20 text-accent">
              <Icons.clock size={20} className="stroke-[2.5]" />
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-[7px] text-white/50 tracking-[0.2em] uppercase mb-1">OFFER EXPIRES IN</span>
              <div className="flex items-center gap-2 text-white font-black text-lg tracking-wider">
                {timeLeft.days && (
                  <>
                    <div className="flex flex-col items-center">
                      <span className="leading-none">{timeLeft.days}</span>
                      <span className="text-[5px] text-white/40 mt-1 uppercase">DAYS</span>
                    </div>
                    <span className="mb-2 text-accent">:</span>
                  </>
                )}
                <div className="flex flex-col items-center">
                  <span className="leading-none">{timeLeft.hours}</span>
                  <span className="text-[5px] text-white/40 mt-1 uppercase">HOURS</span>
                </div>
                <span className="mb-2 text-accent">:</span>
                <div className="flex flex-col items-center">
                  <span className="leading-none">{timeLeft.minutes}</span>
                  <span className="text-[5px] text-white/40 mt-1 uppercase">MINS</span>
                </div>
                <span className="mb-2 text-accent">:</span>
                <div className="flex flex-col items-center">
                  <span className="leading-none">{timeLeft.seconds}</span>
                  <span className="text-[5px] text-white/40 mt-1 uppercase">SECS</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Button */}
          <button className="mt-5 w-full rounded-full bg-gradient-to-r from-accent via-accent to-accent/80 py-3.5 px-6 flex items-center justify-center gap-2 text-background font-black text-[13px] uppercase tracking-wider shadow-[0_0_20px_var(--tw-shadow-color)] shadow-accent/40 transition-transform hover:scale-[1.02] active:scale-[0.98]">
            <span>{buttonText}</span>
            <Icons.chevronRight size={22} className="stroke-[3]" />
          </button>

          {/* Subtle Reject Link */}
          <button className="mt-4 text-white/50 text-[10px] font-medium border-b border-white/30 pb-0.5 hover:text-white transition-colors tracking-widest font-body">
            No thanks, maybe later
          </button>
        </div>

        {/* Home Indicator */}
        <div className="absolute bottom-2 w-32 h-1 bg-white/30 rounded-full z-50"></div>
      </div>
    </div>
  );
}

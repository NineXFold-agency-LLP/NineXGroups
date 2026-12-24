"use client";
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { navigationItems } from '@/components/layout/Navigation';

interface ServiceCard {
  title: string;
  href: string;
  filter: string;
  img: string;
  desc: string;
  solutions: string[];
}

type FilterType = string;

const whatWeDoGroups = navigationItems.find((item) => item.label === "What We Do")?.children ?? [];
const groupImages: Record<string, string> = {
  NineXFold: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=320&q=80",
  NineXDevOps: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=320&q=80",
  NineXConnect: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=320&q=80",
  NineXScale: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=320&q=80",
};
// Photo IDs point to existing Unsplash photography; reused where subjects overlap.
const servicePhotoIds: Record<string, string> = {
  "Revenue Systems": "photo-1460925895917-afdab827c52f",
  "Sales Systems": "photo-1552664730-d307ca884978",
  "AI & Automation": "photo-1518770660439-4636190af475",
  "Marketing Systems": "photo-1432888622747-4eb9a8efeb07",
  "Brand Intelligence System": "photo-1553877522-43269d4ea984",
  "Demand Generation System": "photo-1552664730-d307ca884978",
  "Search Visibility System": "photo-1460925895917-afdab827c52f",
  "Content & Social Authority System": "photo-1499750310107-5fef28a66643",
  "Digital Infrastructure System": "photo-1558494949-ef010cbdcc31",
  "Cloud & Infrastructure": "photo-1558494949-ef010cbdcc31",
  "AI & Generative AI": "photo-1518770660439-4636190af475",
  "AI Agent Development": "photo-1498050108023-c5249f4df085",
  "Cybersecurity": "photo-1550751827-4bd374c3f58b",
  "CX Systems": "photo-1552664730-d307ca884978",
  "ERP Enterprise Applications": "photo-1460925895917-afdab827c52f",
  "Digital Engineering": "photo-1498050108023-c5249f4df085",
  "DevOps & Automation": "photo-1518770660439-4636190af475",
  "Data Engineering & Analytics": "photo-1551288049-bebda4e38f71",
  "Custom Software Development": "photo-1498050108023-c5249f4df085",
  "IoT & Edge Computing": "photo-1518770660439-4636190af475",
  "Networks & Digital Workspace": "photo-1558494949-ef010cbdcc31",
  "CRM Implementation": "photo-1552664730-d307ca884978",
  "Sales Automation": "photo-1460925895917-afdab827c52f",
  "Customer Journey Design": "photo-1553877522-43269d4ea984",
  "Contact Center Solutions": "photo-1521737711867-e3b97375f902",
  "Marketing Platforms": "photo-1432888622747-4eb9a8efeb07",
  "Go-To-Market Strategy": "photo-1454165804606-c3d57bc86b40",
  "Market Entry & Expansion": "photo-1521737711867-e3b97375f902",
  "Business Expansion Planning": "photo-1552664730-d307ca884978",
  "Investor Relations": "photo-1454165804606-c3d57bc86b40",
  "Competitive Intelligence": "photo-1551288049-bebda4e38f71",
  "Revenue Growth Architecture": "photo-1460925895917-afdab827c52f",
};
const ALL_DATA: ServiceCard[] = whatWeDoGroups.flatMap((group) =>
  (group.children ?? []).map((service) => ({
    title: service.label,
    href: service.href,
    filter: group.label,
    img: servicePhotoIds[service.label] ? `https://images.unsplash.com/${servicePhotoIds[service.label]}?auto=format&fit=crop&w=320&q=80` : groupImages[group.label] ?? groupImages.NineXFold,
    desc: `Explore ${service.label} from ${group.label}.`,
    solutions: (group.children ?? []).filter((related) => related.href !== service.href).slice(0, 3).map((related) => related.label),
  }))
);

// ── Constants ──
const CARD_WIDTH = 290;
const GAP = 20;

// ── Main Component ──
const WhatWeDo: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeData, setActiveData] = useState<ServiceCard[]>(ALL_DATA);

  // ── Drag state ──
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const dragOffsetRef = useRef(0);
  const touchStartY = useRef<number | null>(null);
  const didDrag = useRef(false);

  // ── Responsive step (real card width + gap, measured from DOM) ──
  const trackRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(CARD_WIDTH + GAP);
  const [visibleCards, setVisibleCards] = useState(1);

  // Filter data when filter changes
  useEffect(() => {
    const filtered = activeFilter === 'all'
      ? ALL_DATA
      : ALL_DATA.filter(item => item.filter === activeFilter);
    setActiveData(filtered);
    setCurrentIndex(0);
  }, [activeFilter]);

  // Measure real card width per breakpoint so snapping stays accurate on every screen
  useEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const first = track.querySelector('.card') as HTMLElement | null;
      if (first) {
        const cardStep = first.offsetWidth + GAP;
        setStep(cardStep);
        setVisibleCards(Math.max(1, Math.floor(((track.parentElement?.clientWidth || first.offsetWidth) + GAP) / cardStep)));
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeData]);

  const maxIndex = Math.max(0, activeData.length - visibleCards);
  const offset = currentIndex * step;

  // Loop helper — wraps around so last → first and first → last
  const wrapIndex = (index: number) => {
    const count = maxIndex + 1;
    return ((index % count) + count) % count;
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(wrapIndex(index));
  };

  const handlePrev = () => goToSlide(currentIndex - 1);
  const handleNext = () => goToSlide(currentIndex + 1);

  // ── Shared drag logic (works for both mouse + touch) ──
  const beginDrag = (x: number) => {
    didDrag.current = false;
    dragStartX.current = x;
    dragOffsetRef.current = 0;
    setDragOffset(0);
    setIsDragging(true);
  };

  const updateDrag = (x: number) => {
    if (dragStartX.current === null) return;
    const dx = x - dragStartX.current;
    if (Math.abs(dx) > 5) didDrag.current = true;
    dragOffsetRef.current = dx;
    setDragOffset(dx);
  };

  const finishDrag = () => {
    if (dragStartX.current === null) {
      setIsDragging(false);
      return;
    }
    const moved = Math.round(dragOffsetRef.current / step);
    if (moved !== 0) {
      setCurrentIndex(prev => wrapIndex(prev - moved));
    }
    setIsDragging(false);
    setDragOffset(0);
    dragOffsetRef.current = 0;
    dragStartX.current = null;
  };

  // Mouse drag — track pointer on window so it keeps following even outside the card
  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: MouseEvent) => updateDrag(e.clientX);
    const onUp = () => finishDrag();
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDragging, step, maxIndex]);

  return (
    <>
      <style>{`
        /* ── Section wrapper ── */
        .wwd {
          max-width: 1280px;
          margin: 0 auto;
          padding: 40px 96px 100px;
          background: #ffffff;
          color: #0a0a0a;
        }

        /* ── Header ── */
        .wwd__header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 80px;
          margin-bottom: 48px;
        }

        .wwd__title {
          font-size: clamp(3rem, 5vw, 4.5rem);
          font-weight: 500;
          color: #0a0a0a;
          line-height: 1.04;
          letter-spacing: -0.03em;
          font-style: normal;
        }

        .wwd__subtitle {
          max-width: 520px;
          font-size: 16px;
          font-style: normal;
          font-weight: 400;
          color: #6b6b6b;
          line-height: 1.7;
          padding-top: 6px;
        }

        /* ── Filter buttons ── */
        .wwd__filters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 32px;
          align-items: center;
        }

        .wwd__filters button {
          font-size: 12px;
          font-weight: 400;
          padding: 6px 18px;
          border-radius: 100px;
          border: 1px solid rgba(0,0,0,0.10);
          background: transparent;
          color: #6b6b6b;
          cursor: pointer;
          transition: all 0.18s ease;
          letter-spacing: 0.02em;
        }

        .wwd__filters button:hover {
          border-color: rgba(0,0,0,0.22);
          color: #0a0a0a;
        }

        .wwd__filters button.active {
          background: #0a0a0a;
          color: #ffffff;
          border-color: #0a0a0a;
        }

        .wwd__count-label {
          font-size: 12px;
          color: #6b6b6b;
          margin-left: 8px;
        }

        /* ── Carousel ── */
        .wwd__outer {
          overflow: hidden;
          position: relative;
          touch-action: pan-y;
          cursor: grab;
          user-select: none;
          -webkit-user-select: none;
        }

        .wwd__outer.is-dragging {
          cursor: grabbing;
        }

        .wwd__track {
          display: flex;
          gap: 20px;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }

        /* ── Card ── */
        .card {
          flex: 0 0 290px;
          background: #0d0d0d;
          border-radius: 0;
          padding: 28px 24px 30px;
          display: flex;
          flex-direction: column;
          min-height: 420px;
          position: relative;
          overflow: hidden;
          cursor: pointer;
          text-decoration: none;
          transition: transform 0.22s ease;
        }

        .card:hover { transform: translateY(-5px); }

        .card__top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
          gap: 8px;
        }

        .card__title {
          font-size: 1.15rem;
          font-weight: 600;
          color: #ffffff;
          line-height: 1.2;
          flex: 1;
          letter-spacing: -0.01em;
        }

        .card__tag {
          font-size: 9.5px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 100px;
          white-space: nowrap;
          flex-shrink: 0;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .tag--core {
          background: rgba(255,255,255,0.07);
          color: rgba(255,255,255,0.35);
        }

        .tag--hot {
          background: rgba(255,120,70,0.2);
          color: #ff8c5a;
        }

        /* ── Circle image ── */
        .card__ring {
          width: 148px;
          height: 148px;
          border-radius: 50%;
          position: relative;
          margin: 0 auto 14px;
          flex-shrink: 0;
        }

        .card__ring::before {
          content: '';
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.22);
        }

        .card__ring::after {
          content: '';
          position: absolute;
          inset: -11px;
          border-radius: 50%;
          border: 1.5px dashed rgba(255,255,255,0.10);
        }

        .card__ring img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          display: block;
        }

        /* ── CAGR badge ── */
        .card__cagr {
          text-align: center;
          font-size: 10px;
          color: rgba(255,255,255,0.32);
          margin-bottom: 14px;
          letter-spacing: 0.03em;
          min-height: 16px;
        }

        .card__cagr span {
          color: rgba(255,255,255,0.55);
          font-weight: 500;
        }

        /* ── Desc ── */
        .card__desc {
          font-size: 12.5px;
          font-style: normal;
          color: rgba(255,255,255,0.44);
          line-height: 1.7;
          margin-bottom: 16px;
        }

        /* ── Solutions ── */
        .card__sols {
          list-style: none;
          border-top: 1px solid rgba(255,255,255,0.08);
          padding-top: 14px;
          margin-top: auto;
        }

        .card__sols li {
          font-size: 11px;
          color: rgba(255,255,255,0.30);
          padding: 3px 0 3px 14px;
          position: relative;
          letter-spacing: 0.01em;
        }

        .card__sols li::before {
          content: '—';
          position: absolute;
          left: 0;
          color: rgba(255,255,255,0.15);
        }

        /* ── Nav ── */
        .wwd__nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 28px;
        }

        .wwd__dots {
          display: flex;
          gap: 6px;
          align-items: center;
        }

        .wwd__dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #d0ceca;
          border: none;
          cursor: pointer;
          padding: 0;
          transition: all 0.2s ease;
        }

        .wwd__dot.active {
          background: #0a0a0a;
          width: 22px;
          border-radius: 4px;
        }

        .wwd__slide-info {
          font-size: 12px;
          color: #6b6b6b;
          margin-left: 12px;
          font-variant-numeric: tabular-nums;
        }

        .wwd__arrows {
          display: flex;
          gap: 8px;
        }

        .wwd__arrows button {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid rgba(0,0,0,0.10);
          background: #ffffff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #0a0a0a;
          transition: all 0.15s ease;
          font-size: 0;
        }

        .wwd__arrows button:hover {
          background: #f5f4f1;
          border-color: rgba(0,0,0,0.22);
        }

        .wwd__arrows button:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .wwd__arrows button svg {
          width: 16px;
          height: 16px;
          stroke: currentColor;
          stroke-width: 2;
          fill: none;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        /* ── Responsive ── */
        @media (max-width: 1400px) {
          .wwd {
            padding: 40px 80px 100px;
          }
        }

        @media (max-width: 1200px) {
          .wwd {
            padding: 40px 64px 80px;
          }
          .wwd__header {
            gap: 60px;
          }
        }

        @media (max-width: 900px) {
          .wwd { 
            padding: 60px 40px 80px; 
          }
          .wwd__header { 
            flex-direction: column; 
            gap: 24px; 
          }
          .wwd__subtitle { 
            max-width: 100%; 
          }
          .card { 
            flex: 0 0 260px; 
          }
        }

        @media (max-width: 768px) {
          .wwd {
            padding: 48px 24px 64px;
          }
          .wwd__title {
            font-size: clamp(2.5rem, 8vw, 3.5rem);
          }
          .wwd__subtitle {
            font-size: 15px;
          }
        }

        @media (max-width: 600px) {
          .wwd { 
            padding: 48px 16px 64px; 
          }
          .card { 
            flex: 0 0 240px; 
            min-height: 380px; 
          }
        }
      `}</style>

      <section className="wwd">
        {/* Header */}
        <div className="wwd__header">
          <h2 className="wwd__title">What We Do</h2>
          <p className="wwd__subtitle">
            We help businesses build scalable systems and drive consistent growth through strategies 
            that strengthen their market position and connect with the right audience.
          </p>
        </div>

        {/* Filters */}
        <div className="wwd__filters">
          <button className={activeFilter === 'all' ? 'active' : ''} onClick={() => setActiveFilter('all')}>All Services</button>
          {whatWeDoGroups.map(group => <button key={group.label} className={activeFilter === group.label ? 'active' : ''} onClick={() => setActiveFilter(group.label)}>{group.label}</button>)}
          <span className="wwd__count-label">{activeData.length} services</span>
        </div>

        {/* Carousel */}
        <div
          className={`wwd__outer${isDragging ? ' is-dragging' : ''}`}
          onMouseDown={(e) => {
            beginDrag(e.clientX);
          }}
          onTouchStart={(e) => {
            touchStartY.current = e.touches[0].clientY;
            beginDrag(e.touches[0].clientX);
          }}
          onTouchMove={(e) => {
            if (dragStartX.current === null || touchStartY.current === null) return;
            const dx = e.touches[0].clientX - dragStartX.current;
            const dy = Math.abs(e.touches[0].clientY - touchStartY.current);
            // only hijack as horizontal drag when it's predominantly horizontal,
            // otherwise let the page scroll vertically
            if (Math.abs(dx) > dy) {
              e.preventDefault();
              updateDrag(e.touches[0].clientX);
            }
          }}
          onTouchEnd={() => {
            touchStartY.current = null;
            finishDrag();
          }}
        >
          <div
            ref={trackRef}
            className="wwd__track"
            style={{
              transform: `translateX(${-offset + dragOffset}px)`,
              transition: isDragging ? 'none' : undefined,
            }}
          >
            {activeData.map((item) => (
              <Link key={item.href} href={item.href} className="card" onClick={(event) => { if (didDrag.current) { event.preventDefault(); didDrag.current = false; } }}>
                <div className="card__top">
                  <div className="card__title">{item.title}</div>
                  <span className="card__tag tag--core">
                    {item.filter}
                  </span>
                </div>
                <div className="card__ring">
                  <img
                    src={item.img}
                    alt={item.title}
                    loading="lazy"
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                  />
                </div>
                <p className="card__desc">{item.desc}</p>
                <ul className="card__sols">
                  {item.solutions.map((solution, sidx) => (
                    <li key={sidx}>{solution}</li>
                  ))}
                </ul>
              </Link>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="wwd__nav">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div className="wwd__dots">
              {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                <button
                  key={idx}
                  className={`wwd__dot ${idx === currentIndex ? 'active' : ''}`}
                  onClick={() => goToSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
            <span className="wwd__slide-info">
              {currentIndex + 1} / {maxIndex + 1}
            </span>
          </div>
          <div className="wwd__arrows">
            <button 
              onClick={handlePrev} 
              aria-label="Previous slide"
            >
              <svg viewBox="0 0 24 24">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button 
              onClick={handleNext} 
              aria-label="Next slide"
            >
              <svg viewBox="0 0 24 24">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

export default WhatWeDo;

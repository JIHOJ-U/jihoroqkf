import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiArrowRight, HiCode } from 'react-icons/hi';
import { getPortfolios, getImageUrl } from '../api';
import Marquee from '../components/Marquee';
import DeviceShowcase from '../components/DeviceShowcase';
import ProcessSection from '../components/ProcessSection';
import TestimonialsMarquee from '../components/TestimonialsMarquee';
import FaqSection from '../components/FaqSection';
import TrustSection from '../components/TrustSection';
import MetricsStrip from '../components/MetricsStrip';
import AvailabilityBadge from '../components/AvailabilityBadge';
import BlurImage from '../components/BlurImage';
import useViewTransitionNavigate, { tagForViewTransition } from '../hooks/useViewTransitionNavigate';
import useMediaQuery from '../hooks/useMediaQuery';
import useSpotlight from '../hooks/useSpotlight';
import InquiryCTA from '../components/InquiryCTA';
import PricingTiers from '../components/PricingTiers';
import MaintenanceTiers from '../components/MaintenanceTiers';
import CustomerProblems from '../components/CustomerProblems';
import ParallaxBridge from '../components/ParallaxBridge';
import TrustCompliance from '../components/TrustCompliance';
import RecentInquiriesBoard from '../components/RecentInquiriesBoard';
import { useLanguage } from '../contexts/LanguageContext';
import './Home.css';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.7, delay: i * 0.12, ease: [0.25, 0.46, 0.45, 0.94] }
  })
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: {
    opacity: 1, scale: 1,
    transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

function Home() {
  const { t, lang } = useLanguage();
  const [portfolios, setPortfolios] = useState([]);
  const onSpot = useSpotlight();
  // Above-tablet only. Below this width the heavy / desktop-only sections
  // (viewport tester, trust badges) skip rendering entirely so mobile
  // doesn't pay their JS / iframe cost.
  const isDesktop = useMediaQuery('(min-width: 769px)');
  const transitionNavigate = useViewTransitionNavigate();
  const handleWorkClick = (e, id) => {
    if (
      typeof document === 'undefined' ||
      typeof document.startViewTransition !== 'function'
    ) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const img = e.currentTarget.querySelector('.work-image img');
    tagForViewTransition(img, 'pf-hero');
    transitionNavigate(`/portfolio/${id}`);
  };
  const heroText = t.hero;
  const heroCard = t.hero.heroCard;

  useEffect(() => {
    getPortfolios().then(res => setPortfolios(res.data.slice(0, 6))).catch(() => {});
  }, []);

  // FAQPage JSON-LD (Google/Naver rich result). Injected only while Home is
  // mounted so other routes don't inherit it. Rebuilds on language switch so
  // Q/A text matches the currently displayed FAQ.
  useEffect(() => {
    const faqItems = t.faq?.items || [];
    if (faqItems.length === 0) return undefined;
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    };
    const id = 'faq-schema';
    let tag = document.getElementById(id);
    if (!tag) {
      tag = document.createElement('script');
      tag.type = 'application/ld+json';
      tag.id = id;
      document.head.appendChild(tag);
    }
    tag.textContent = JSON.stringify(schema);
    return () => {
      const existing = document.getElementById(id);
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    };
  }, [t.faq]);

  const techLogos = ['React', 'Node.js', 'TypeScript', 'Next.js', 'Python', 'PostgreSQL'];

  const cardFade = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
  };

  return (
    <div className="home">
      {/* Customer-outcome problem framing — sits above the IDE hero so the
          first thing SMB owners read is a mirror of their own pain, not our
          stack. Dark ink keeps continuity with the hero below. */}
      <div id="home-problems"><CustomerProblems /></div>

      {/* Hero — plain-language headline leads, IDE editor card demoted to a
          supporting proof visual (see CLAUDE memory: first-impression polish
          pass, 2026-10). A non-technical visitor reads the headline/CTA first;
          the code card backs up the "I actually build this" claim second. */}
      <section
        id="home-hero"
        className="hero-full"
        aria-label={heroCard.ariaLabel}
      >
        <div className="hero-full__bg" />

        <div className="hero-full__layout">
          <div className="hero-full__copy">
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
            >
              <AvailabilityBadge variant="chip" />
            </motion.div>

            <motion.h1
              className="hero-full__title"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {heroText.title}
            </motion.h1>

            <motion.p
              className="hero-full__subtitle"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {heroText.subtitle}
            </motion.p>

            <motion.div
              className="hero-ctas"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <Link
                to="/contact"
                className="hero-cta hero-cta--primary"
                aria-label={lang === 'ko' ? '상담 시작하기 - 문의 페이지로 이동' : 'Start a project - go to contact page'}
              >
                {heroCard.primaryCta}
              </Link>
              <Link to="/portfolio" className="hero-cta hero-cta--secondary">
                {heroCard.secondaryCta}
              </Link>
            </motion.div>
          </div>

          <motion.div
            className="hero-proof"
            variants={cardFade}
            initial="hidden"
            animate="visible"
            aria-label={lang === 'ko' ? '실제로 만든 사이트 화면' : 'Screens from sites we actually built'}
          >
            <img className="hero-proof__img hero-proof__img--1" src="/autowant/1.webp" alt="Autowant" loading="lazy" />
            <img className="hero-proof__img hero-proof__img--2" src="/carplayauto/1.webp" alt="CarplayAuto" loading="lazy" />
            <img className="hero-proof__img hero-proof__img--3" src="/sonara/1.png" alt="Sonara" loading="lazy" />
            <img className="hero-proof__img hero-proof__img--4" src="/qr-order/3.png" alt="QR 테이블 오더" loading="lazy" />
            <span className="hero-proof__pin">{lang === 'ko' ? '실제로 배포된 화면' : 'Actually shipped'}</span>
          </motion.div>
        </div>

        {/* Circular scroll indicator */}
        <div className="scroll-circle">
          <svg className="scroll-circle__svg" viewBox="0 0 100 100">
            <defs>
              <path id="circlePath" d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
            </defs>
            <text className="scroll-circle__text">
              <textPath href="#circlePath">
                SCROLL DOWN - SCROLL DOWN - SCROLL DOWN -&nbsp;
              </textPath>
            </text>
          </svg>
          <div className="scroll-circle__arrow">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </div>
        </div>
      </section>

      {/* Curtain wrapper — content slides UP over the sticky hero */}
      <div className="home-curtain">

      {/* Trust & compliance strip — sits right at the top of the curtain so
          it renders "immediately after" the hero once the curtain rolls up. */}
      <TrustCompliance />

      {/* Recent consultation requests — real, masked inquiry data from
          /api/inquiries/public. Renders nothing until there's at least one
          real submission (no placeholder rows). */}
      <RecentInquiriesBoard />

      {/* Pricing — the single source of build prices (3 products), shown on
          every device so mobile visitors also see what things cost. */}
      <div id="home-pricing"><PricingTiers /></div>

      {/* Monthly maintenance tiers — orchestrated slide-in reveal. Sits right
          after PricingTiers to complete the "build cost → ongoing cost" story.
          Renders on mobile too; the 3-card grid stacks cleanly to 1-col. */}
      <MaintenanceTiers />

      {/* Atmospheric chapter-break — large scroll-parallax monospace text
          drifting in opposite directions. Sits between the pricing/care
          chunk and the mission/why chunk to create a rhythmic breath. */}
      <ParallaxBridge
        topText={t.parallaxBridge?.top}
        bottomText={t.parallaxBridge?.bottom}
      />

      {/* Intro Section — single-column now that ActivityHeatmap is removed. */}
      <section className="intro-section">
        <div className="container-wide">
          <motion.div className="intro-solo" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="section-label">{t.intro.label}</span>
            <h2 className="intro-title">
              {t.intro.title.split('\n').map((line, i, arr) => (
                <React.Fragment key={i}>
                  {line}
                  {i < arr.length - 1 && <br />}
                </React.Fragment>
              ))}
            </h2>
            <p className="intro-desc">{t.intro.desc}</p>
            <div className="intro-techs">
              {techLogos.map((tech, i) => (
                <motion.span key={i} className="intro-tech-badge" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.08 }}>
                  {tech}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why Full-Stack */}
      <section className="why-section">
        <div className="why-bg-decor" aria-hidden="true">
          <span className="why-symbol why-symbol--1">{'</>'}</span>
          <span className="why-symbol why-symbol--2">{'{ }'}</span>
          <span className="why-symbol why-symbol--3">{'<! -- -->'}</span>
        </div>
        <div className="container-wide">
          <motion.div className="section-header why-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="section-label">{t.why.label}</span>
            <h2 className="section-title">{t.why.title}</h2>
            <p className="why-desc">
              {t.why.desc1}<br />
              <strong>{t.why.desc2}</strong>
            </p>
          </motion.div>

          {/* Comparison Table */}
          <motion.div className="compare-table" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
            <div className="compare-header">
              <div className="compare-cell compare-cell--head" />
              <div className="compare-cell compare-cell--head compare-cell--builder">
                <span className="compare-tag compare-tag--gray">{lang === 'ko' ? '빌더 서비스' : 'Builder Service'}</span>
                <h3>{lang === 'ko' ? '아임웹 / Wix' : "I'mWeb / Wix"}</h3>
              </div>
              <div className="compare-cell compare-cell--head compare-cell--custom">
                <span className="compare-tag compare-tag--brand" translate="no">Dev.Vibe</span>
                <h3>{lang === 'ko' ? '풀스택 개발' : 'Full-Stack Dev'}</h3>
                <span className="compare-recommended">RECOMMENDED</span>
              </div>
            </div>

            {(lang === 'ko' ? [
              { feature: '디자인 자유도', builder: '템플릿 기반, 제한적', custom: '완전한 커스터마이징 가능', win: 'custom' },
              { feature: '월 구독료', builder: '월 25,000원 ~ 50,000원', custom: '도메인/호스팅만 (연 5만원~)', win: 'custom' },
              { feature: '확장성', builder: '플랫폼 종속, 마이그레이션 어려움', custom: '소스코드 소유, 자유로운 확장', win: 'custom' },
              { feature: 'SEO 최적화', builder: '기본 수준, 깊은 제어 불가', custom: 'SSR / 메타 / 스키마 완전 제어', win: 'custom' },
              { feature: '성능 (속도)', builder: '공용 인프라, 무거운 빌더 코드', custom: '최적화된 코드, CDN 직접 설정', win: 'custom' },
              { feature: '복잡한 기능', builder: '플러그인 한계 / 외부 연동 제한', custom: '결제·CRM·API 자유롭게 통합', win: 'custom' },
              { feature: '데이터 소유권', builder: '플랫폼 보관 (이전 어려움)', custom: '본인 DB 완전 소유', win: 'custom' },
              { feature: '초기 제작 속도', builder: '빠름 (드래그앤드롭)', custom: '설계 단계 필요', win: 'builder' },
            ] : [
              { feature: 'Design Freedom', builder: 'Template-based, limited', custom: 'Fully customizable', win: 'custom' },
              { feature: 'Monthly Fee', builder: '$20 ~ $40 / month', custom: 'Domain/hosting only (~$50/yr)', win: 'custom' },
              { feature: 'Scalability', builder: 'Platform-locked, hard to migrate', custom: 'Source-owned, freely extensible', win: 'custom' },
              { feature: 'SEO Control', builder: 'Basic, limited deep control', custom: 'Full SSR / Meta / Schema control', win: 'custom' },
              { feature: 'Performance', builder: 'Shared infra, heavy builder code', custom: 'Optimized code, custom CDN', win: 'custom' },
              { feature: 'Complex Features', builder: 'Plugin limits / 3rd-party blocks', custom: 'Free integration: PG, CRM, API', win: 'custom' },
              { feature: 'Data Ownership', builder: 'Platform-stored (hard to export)', custom: 'You own the database', win: 'custom' },
              { feature: 'Time to Launch', builder: 'Fast (drag-and-drop)', custom: 'Requires design phase', win: 'builder' },
            ]).map((row, i) => (
              <motion.div
                key={i}
                className="compare-row"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.5 }}
              >
                <div className="compare-cell compare-cell--feature">{row.feature}</div>
                <div className={`compare-cell ${row.win === 'builder' ? 'compare-cell--winner' : ''}`}>
                  <span className={row.win === 'builder' ? 'compare-mark compare-mark--good' : 'compare-mark compare-mark--bad'}>
                    {row.win === 'builder' ? '✓' : '✕'}
                  </span>
                  <span className="compare-text">{row.builder}</span>
                </div>
                <div className={`compare-cell ${row.win === 'custom' ? 'compare-cell--winner' : ''}`}>
                  <span className={row.win === 'custom' ? 'compare-mark compare-mark--good' : 'compare-mark compare-mark--bad'}>
                    {row.win === 'custom' ? '✓' : '✕'}
                  </span>
                  <span className="compare-text">{row.custom}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Device Showcase — desktop only (600px stage + laptop/phone floats are
          decorative; mobile already lives on a real device). Sits after the
          why-section so the "왜" argument is made before the visual proof. */}
      {isDesktop && <DeviceShowcase />}

      {/* Process — how we work */}
      <div id="home-process"><ProcessSection /></div>

      {/* Dark mini-strip — light→dark→light rhythm + at-a-glance trust signal */}
      <MetricsStrip />

      {/* Testimonials — paused for now, keep the component/data ready to re-enable */}
      {/* <TestimonialsMarquee /> */}

      {/* Works */}
      <section id="home-works" className="works-section">
        <div className="container-wide">
          <motion.div className="section-header-row" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <div>
              <span className="section-label">{t.works.label}</span>
              <h2 className="section-title">{t.works.title}</h2>
            </div>
            <Link to="/portfolio" className="view-all">
              {t.works.viewAll} <HiArrowRight className="view-all-icon" />
            </Link>
          </motion.div>

          {portfolios.length > 0 ? (
            <div className="works-grid">
              {portfolios.map((item, i) => (
                <motion.div key={item.id} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i % 2}>
                  <Link
                    to={`/portfolio/${item.id}`}
                    className="work-card"
                    data-spotlight=""
                    onMouseMove={onSpot}
                    onClick={(e) => handleWorkClick(e, item.id)}
                  >
                    <div className="work-image">
                      {item.thumbnail ? (
                        <BlurImage
                          src={getImageUrl(item.thumbnail)}
                          alt={item.title}
                          imgClassName={item.thumbnailFit === 'contain' ? 'work-thumb--contain' : ''}
                        />
                      ) : (
                        <div className="work-placeholder"><HiCode /></div>
                      )}
                      <div className="work-dimmed" />
                      <div className="work-tag-box">
                        <span className="work-tag-text">
                          {item.serviceTag || item.category}
                        </span>
                      </div>
                    </div>
                    <div className="work-meta">
                      <span className="work-client">{item.client || item.category}</span>
                      <h3 className="work-name">{item.title}</h3>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="works-empty">
              <div className="works-empty-img">
                <img
                  src="https://images.unsplash.com/photo-1597733336794-12d05021d510?w=500&q=80"
                  alt={lang === 'ko' ? '등록된 프로젝트가 없을 때 표시되는 마이크로칩 일러스트' : 'Microchip illustration shown when no projects are registered yet'}
                />
              </div>
              <h3>{lang === 'ko' ? '아직 등록된 프로젝트가 없습니다' : 'No projects registered yet'}</h3>
              <p>{lang === 'ko' ? '첫 번째 포트폴리오를 등록해보세요.' : 'Add your first portfolio.'}</p>
              <Link to="/portfolio/new" className="btn btn-dark">{lang === 'ko' ? '포트폴리오 등록' : 'Add portfolio'}</Link>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <FaqSection />

      {/* Trust / guarantees — desktop only; mobile trims the heavy dark band */}
      {isDesktop && <TrustSection />}

      {/* Marquee 2 — desktop only (the infinite scroll is editorial accent;
          on mobile it adds horizontal motion right above the final CTA) */}
      {isDesktop && (
        <Marquee text="Dev.Vibe  -  LET'S WORK TOGETHER  -  PROJECT INQUIRY  -  FREE CONSULTATION  -  Dev.Vibe  -  LET'S WORK TOGETHER" speed="slow" noTranslate />
      )}

      </div>{/* end .home-curtain */}

      {/* CTA — vertical word slider, full-bleed */}
      <div id="home-contact"><InquiryCTA /></div>
    </div>
  );
}

export default Home;

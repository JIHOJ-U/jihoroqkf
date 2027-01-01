import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi';
import { FaReact, FaNodeJs, FaPython, FaVuejs, FaGitAlt, FaHtml5, FaCss3Alt, FaNpm } from 'react-icons/fa';
import { SiJavascript } from 'react-icons/si';
import ValueChip from '../components/ValueChip';
import ProcessPipeline from '../components/ProcessPipeline';
import DevTerminal from '../components/DevTerminal';
import GithubPanel from '../components/GithubPanel';
import BlogPanel from '../components/BlogPanel';
import BuildLog from '../components/BuildLog';
import NotesTeaser from '../components/NotesTeaser';
import { useAchievement, ACHIEVEMENTS } from '../contexts/AchievementContext';
import { useLanguage } from '../contexts/LanguageContext';
import './About.css';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.7, delay: i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }
  })
};

const LOGO_IMAGE = '/devvibelogo.jpg';

const COPY = {
  ko: {
    aboutMe: 'ABOUT ME',
    titlePre: '프리랜서', titleAccent: '풀스택 개발자', titlePost: ' 긴밤 · 홈페이지공방 소개',
    heroDesc: '사용자 경험을 최우선으로 생각하며, 비즈니스 가치를 극대화하는 개발을 추구합니다. 기획부터 배포까지, 프로젝트의 모든 단계를 함께합니다.',
    stats: [
      { num: '12+', label: '프로젝트' },
      { num: '3+', label: '경력 (년)' },
      { num: '99%', label: '만족도' },
    ],
    skillsTitle: '기술 스택', skillsDesc: '실제로 다루는 프론트엔드·백엔드 스택',
    activityTitle: '개발 활동', activityDesc: '실제 개발 활동과 기술 글을 통해 꾸준히 성장하고 있습니다.',
    trophyTitle: '트로피 룸', trophyPre: '사이트를 탐색하며 발견한 이스터에그들. ', trophyPost: ' 달성',
    locked: '잠금 해제하려면 탐색해보세요',
    valuesTitle: '핵심 가치',
    valueDescs: [
      '사이트가 빠르고 안정적으로 돌아가도록, 상황에 맞는 방식으로 만듭니다.',
      '약속한 일정과 품질을 끝까지 책임지고 지킵니다.',
      '진행 상황을 숨김없이 공유하고, 연락하면 빠르게 답합니다.',
    ],
    valueTags: [
      ['빠른 로딩', '모바일 최적화', '안정적 운영', '꼼꼼한 코드'],
      ['정시 납품', '오픈 전 전수 테스트', '직접 검수', 'A/S 대응'],
      ['카톡 소통', '진행 상황 공유', '정기 보고', '빠른 답변'],
    ],
    processTitle: '작업 프로세스', processDesc: '상담부터 배포까지, 검증된 4단계 파이프라인',
    exploreTitle: '명령어로 둘러보세요', exploreDescPre: '직접 입력하거나 칩을 클릭해 Dev.Vibe를 탐색해보세요. ', exploreDescPost: ' 부터 시작.',
    ctaTitle: '함께 일해보실까요?', ctaDesc: '프로젝트에 대해 이야기해주세요. 최적의 솔루션을 제안해드립니다.', ctaBtn: '프로젝트 문의하기',
  },
  en: {
    aboutMe: 'ABOUT ME',
    titlePre: 'About', titleAccent: 'Full-Stack Developer', titlePost: ' Jin · Dev.Vibe',
    heroDesc: 'I put user experience first and build to maximize business value. From planning to deployment, I\'m with you at every stage of the project.',
    stats: [
      { num: '12+', label: 'Projects' },
      { num: '3+', label: 'Years exp.' },
      { num: '99%', label: 'Satisfaction' },
    ],
    skillsTitle: 'Tech Stack', skillsDesc: 'The stack I actually build with, front to back',
    activityTitle: 'Developer Activity', activityDesc: 'Growing steadily through real development work and technical writing.',
    trophyTitle: 'Trophy Room', trophyPre: 'Easter eggs found while exploring the site. ', trophyPost: ' unlocked',
    locked: 'Keep exploring to unlock',
    valuesTitle: 'Core Values',
    valueDescs: [
      'I build whatever keeps your site fast and stable for your situation.',
      'I keep the schedule and quality I promised, all the way through.',
      'I share progress openly and reply quickly when you reach out.',
    ],
    valueTags: [
      ['Fast loading', 'Mobile-first', 'Reliable hosting', 'Clean code'],
      ['On-time delivery', 'Tested pre-launch', 'Careful review', 'Post-launch support'],
      ['Real-time chat', 'Shared progress', 'Regular updates', 'Quick replies'],
    ],
    processTitle: 'Work Process', processDesc: 'A proven 4-step pipeline from consultation to deployment',
    exploreTitle: 'Explore by command', exploreDescPre: 'Type a command or click a chip to explore Dev.Vibe. Start with ', exploreDescPost: '.',
    ctaTitle: 'Shall we work together?', ctaDesc: 'Tell us about your project and we\'ll propose the best solution.', ctaBtn: 'Start a project inquiry',
  },
};

function About() {
  const { lang, t } = useLanguage();
  const c = COPY[lang] || COPY.ko;
  const mission = t.about?.mission;
  const { unlocked, totalCount, unlockedCount } = useAchievement();

  const skills = [
    { icon: <SiJavascript />, name: 'JavaScript', color: '#F7DF1E' },
    { icon: <FaReact />, name: 'React', color: '#61DAFB' },
    { icon: <FaVuejs />, name: 'Vue.js', color: '#4FC08D' },
    { icon: <FaHtml5 />, name: 'HTML5', color: '#E34F26' },
    { icon: <FaCss3Alt />, name: 'CSS3', color: '#1572B6' },
    { icon: <FaNodeJs />, name: 'Node.js', color: '#339933' },
    { icon: <FaPython />, name: 'Python', color: '#3776AB' },
    { icon: <FaGitAlt />, name: 'Git', color: '#F05032' },
    { icon: <FaNpm />, name: 'npm', color: '#CB3837' },
  ];

  const values = [
    {
      title: 'EXPERTISE',
      desc: c.valueDescs[0],
      tags: c.valueTags[0],
      calibration: 96,
    },
    {
      title: 'COMMITMENT',
      desc: c.valueDescs[1],
      tags: c.valueTags[1],
      calibration: 99,
    },
    {
      title: 'DIALOGUE',
      desc: c.valueDescs[2],
      tags: c.valueTags[2],
      calibration: 94,
    },
  ];


  return (
    <div className="about-page">
      {/* Background symbols */}
      <div className="about-bg-symbols" aria-hidden="true">
        <span className="code-symbol">{'</>'}</span>
        <span className="code-symbol">{'{ }'}</span>
        <span className="code-symbol">{'=>'}</span>
        <span className="code-symbol">{'[ ]'}</span>
        <span className="code-symbol">{'< />'}</span>
        <span className="code-symbol">{'( )'}</span>
      </div>

      {/* Hero with photo */}
      <section className="about-hero">
        <div className="container">
          <div className="about-hero-grid">
            <motion.div className="about-hero-text" variants={fadeUp} initial="hidden" animate="visible" custom={0}>
              <span className="section-label">{c.aboutMe}</span>
              <h1 className="about-title">
                {c.titlePre}<br /><span className="accent-text">{c.titleAccent}</span>{c.titlePost}
              </h1>
              {mission && (
                <p className="about-mission">
                  {mission}
                </p>
              )}
              <p className="about-desc">
                {c.heroDesc}
              </p>
              <div className="about-stats">
                {c.stats.map((s, i) => (
                  <div className="about-stat" key={i}>
                    <span className="about-stat-num">{s.num}</span>
                    <span className="about-stat-label">{s.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div className="about-hero-photo" variants={fadeUp} initial="hidden" animate="visible" custom={2}>
              <div className="photo-frame">
                <div className="photo-slider">
                  <img src={LOGO_IMAGE} alt="Dev.Vibe" className="photo-img photo-img--logo" />
                </div>

                <div className="photo-deco photo-deco--1" />
                <div className="photo-deco photo-deco--2" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values — client trust content comes first, ahead of the developer-flex
          cluster (skills/GitHub/terminal/trophies) below. */}
      <section className="values-section">
        <div className="container">
          <motion.div className="section-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="section-label">VALUES</span>
            <h2 className="section-title">{c.valuesTitle}</h2>
          </motion.div>
          <div className="values-grid">
            {values.map((val, i) => (
              <motion.div key={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}>
                <ValueChip index={i} {...val} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="about-process-section">
        <div className="container">
          <motion.div className="section-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="section-label">PROCESS</span>
            <h2 className="section-title">{c.processTitle}</h2>
            <p className="section-desc">{c.processDesc}</p>
          </motion.div>
          <ProcessPipeline />
        </div>
      </section>

      {/* Skills with brand colors - FULL */}
      <section className="skills-section">
        <div className="container">
          <motion.div className="section-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="section-label">TECH STACK</span>
            <h2 className="section-title">{c.skillsTitle}</h2>
            <p className="section-desc">{c.skillsDesc}</p>
          </motion.div>
          <div className="skills-grid">
            {skills.map((skill, i) => (
              <motion.div key={i} className="skill-item" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.2}>
                <div className="skill-icon" style={{ color: skill.color }}>
                  {skill.icon}
                </div>
                <span className="skill-name">{skill.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* GitHub & Blog */}
      <section className="github-blog-section">
        <div className="container">
          <motion.div className="section-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="section-label">DEVELOPER ACTIVITY</span>
            <h2 className="section-title">{c.activityTitle}</h2>
            <p className="section-desc">{c.activityDesc}</p>
          </motion.div>
          <GithubPanel />
          <BlogPanel />
        </div>
      </section>

      {/* Build Log — recent changes feed (CLI-styled) */}
      <BuildLog />

      {/* Notes teaser — surface 3 latest blog posts here */}
      <NotesTeaser limit={3} />

      {/* Achievements */}
      <section className="achievements-section">
        <div className="container">
          <motion.div className="section-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="section-label">ACHIEVEMENTS</span>
            <h2 className="section-title">{c.trophyTitle}</h2>
            <p className="section-desc">
              {c.trophyPre}
              <strong style={{ color: '#6366f1' }}>{unlockedCount} / {totalCount}</strong>{c.trophyPost}
            </p>
          </motion.div>
          <div className="achievements-grid">
            {Object.values(ACHIEVEMENTS).map((ach, i) => {
              const isUnlocked = !!unlocked[ach.id];
              return (
                <motion.div
                  key={ach.id}
                  className={`ach-card ${isUnlocked ? 'ach-card--unlocked' : 'ach-card--locked'}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                >
                  <div className="ach-card-icon">{isUnlocked ? ach.icon : '🔒'}</div>
                  <strong>{isUnlocked ? ach.title : '???'}</strong>
                  <p>{isUnlocked ? ach.desc[lang] : c.locked}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA with Interactive Terminal */}
      <section className="about-cta">
        <div className="container">
          <motion.div className="section-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="section-label">$ EXPLORE</span>
            <h2 className="section-title">{c.exploreTitle}</h2>
            <p className="section-desc">{c.exploreDescPre}<code>help</code>{c.exploreDescPost}</p>
          </motion.div>
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <DevTerminal />
          </motion.div>

          <motion.div className="cta-bottom" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h3>{c.ctaTitle}</h3>
            <p>{c.ctaDesc}</p>
            <Link to="/contact" className="btn btn-dark btn-lg">
              {c.ctaBtn} <HiArrowRight />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default About;

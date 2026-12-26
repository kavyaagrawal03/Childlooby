import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Gamepad2, Globe, ShieldCheck, Sparkles, Star } from 'lucide-react';
import art from './source-art.json';
import { LittleBloomMark } from '@/src/components/LittleBloomLogo';
import './source-colors.css';
import './platform.css';

// Sanitize static bundled SVG before rendering so only safe vector markup appears.
function buildSafeSvg(rawSvg) {
  if (typeof rawSvg !== 'string') return '';
  return rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

function Artwork() {
  const ref = useRef(null);
  const safeSvg = useMemo(() => buildSafeSvg(art.svg), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const animations = [...el.querySelectorAll('g[class*=GroupContainer]')].map((g, i) => {
      g.style.transformBox = 'fill-box';
      g.style.transformOrigin = 'center';
      return g.animate(
        [
          { transform: 'translateY(-2px) rotate(-.9deg)' },
          { transform: 'translateY(2.5px) rotate(1.1deg)' },
          { transform: 'translateY(-2px) rotate(-.9deg)' },
        ],
        {
          duration: 3200 + (i % 7) * 230,
          delay: -i * 137,
          iterations: Infinity,
          easing: 'ease-in-out',
        },
      );
    });
    return () => animations.forEach((a) => a.cancel());
  }, []);

  return <div className="art" ref={ref} aria-hidden="true" dangerouslySetInnerHTML={{ __html: safeSvg }} />;
}

export default function NavigationAndWalletHero({
  language = 'en',
  onToggleLanguage,
  onGetStarted,
  onEnterDashboard,
  onStartPlaying,
  onOpenParentSignIn,
  onOpenExperience,
}) {
  const [modal, setModal] = useState(null);
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    function key(e) {
      if (e.key === 'Escape') {
        setModal(null);
        setMenu(null);
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  return (
    <>
      <div id="section-root">
        <header>
          <button type="button" className="logo" onClick={onEnterDashboard} aria-label="LittleBloom">
            <LittleBloomMark size={30} />
            <span>LittleBloom</span>
          </button>

          <nav>
            <div className="navitems">
              <div
                className="navitem"
                onMouseEnter={() => setMenu('Worlds')}
                onMouseLeave={() => setMenu(null)}
              >
                <button
                  type="button"
                  onClick={() => setMenu((m) => (m === 'Worlds' ? null : 'Worlds'))}
                  aria-expanded={menu === 'Worlds'}
                >
                  <span>Worlds</span>
                  <span className="chevron" />
                </button>
                <div className={'dropdown developers' + (menu === 'Worlds' ? ' open' : '')}>
                  <button type="button" onClick={onEnterDashboard}>
                    <span className="menu-icon" style={{ background: '#eeebff', color: '#6d4ce6' }}>
                      <BookOpen size={18} />
                    </span>
                    <div>
                      <strong>Learning Academies</strong>
                      <p>English, Hindi, Maths &amp; Science (UKG–Class 3).</p>
                    </div>
                  </button>
                  <button type="button" onClick={onStartPlaying}>
                    <span className="menu-icon" style={{ background: '#dcf8ec', color: '#059669' }}>
                      <Gamepad2 size={18} />
                    </span>
                    <div>
                      <strong>50+ Educational Games</strong>
                      <p>Maths Race, Safari, Safety &amp; more.</p>
                    </div>
                  </button>
                  {onOpenExperience && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenu(null);
                          onOpenExperience('orbit');
                        }}
                      >
                        <span className="menu-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
                          <Star size={18} />
                        </span>
                        <div>
                          <strong>3D Orbit Ring</strong>
                          <p>Spinning glass cards around your character.</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenu(null);
                          onOpenExperience('showcase');
                        }}
                      >
                        <span className="menu-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
                          <Globe size={18} />
                        </span>
                        <div>
                          <strong>3D Drag Showcase</strong>
                          <p>Tilt &amp; spin your interactive 3D world.</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenu(null);
                          onOpenExperience('sculpture');
                        }}
                      >
                        <span className="menu-icon" style={{ background: '#fce7f3', color: '#db2777' }}>
                          <Sparkles size={18} />
                        </span>
                        <div>
                          <strong>Liquid Particle Magic</strong>
                          <p>Brush the picture into flowing particles.</p>
                        </div>
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div
                className="navitem"
                onMouseEnter={() => setMenu('Parents')}
                onMouseLeave={() => setMenu(null)}
              >
                <button
                  type="button"
                  onClick={() => setMenu((m) => (m === 'Parents' ? null : 'Parents'))}
                  aria-expanded={menu === 'Parents'}
                >
                  <span>Parents</span>
                  <span className="chevron" />
                </button>
                <div className={'dropdown resources' + (menu === 'Parents' ? ' open' : '')}>
                  <button type="button" onClick={() => setModal('safety')}>
                    <strong>Safety &amp; Privacy</strong>
                  </button>
                  <button type="button" onClick={onOpenParentSignIn}>
                    <strong>Parent Hub (PIN)</strong>
                  </button>
                  <button type="button" onClick={onGetStarted}>
                    <strong>Start Setup</strong>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleLanguage}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 999,
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                <Globe size={15} />
                <span>{language === 'en' ? 'हिंदी' : 'EN'}</span>
              </button>
            </div>

            <div className="nav-actions">
              {onOpenParentSignIn && (
                <button type="button" className="small light" onClick={onOpenParentSignIn}>
                  Log In
                </button>
              )}
              <button
                type="button"
                className="small dark"
                onClick={() => {
                  setMenu(null);
                  onGetStarted?.();
                }}
              >
                Get Started
              </button>
            </div>
          </nav>
        </header>

        <section id="join">
          <Artwork />

          <div className="hero-copy">
            <h1>
              <span>{language === 'hi' ? 'छोटे' : 'Little'}</span>{' '}
              <span>{language === 'hi' ? 'मन।' : 'minds.'}</span>
              <br />
              <span>{language === 'hi' ? 'असीमित' : 'Limitless'}</span>{' '}
              <span>{language === 'hi' ? 'भविष्य।' : 'futures.'}</span>
            </h1>
            <p>
              {language === 'hi'
                ? 'UKG से कक्षा 3 तक अंग्रेज़ी, हिंदी, गणित, विज्ञान और सुरक्षा — एक शांत, सुंदर और सुरक्षित दुनिया।'
                : 'Explore English, Hindi, Maths, Science, My Safety World & 50+ games — made simple, safe, and joyful for UKG to Class 3.'}
            </p>

            <div className="hero-actions">
              <button type="button" className="pill get-started" onClick={onGetStarted}>
                <Sparkles size={17} />
                <span>{language === 'hi' ? 'शुरू करें' : 'Get Started'}</span>
                <ArrowRight size={17} className="arrow-glide" />
              </button>
              <button type="button" className="pill light" onClick={onEnterDashboard}>
                <span>{language === 'hi' ? 'डैशबोर्ड खोलें' : 'Open Dashboard'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {modal === 'safety' && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div
            className="platform-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Safety & Privacy"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-title">
              <span>Safe &amp; Protected Learning</span>
              <button type="button" aria-label="Close overlay" onClick={() => setModal(null)}>
                ×
              </button>
            </div>
            <div className="ehZAiw">
              <button type="button" className="lb-choice-card" onClick={onOpenParentSignIn}>
                <ShieldCheck size={22} color="#059669" />
                <strong style={{ fontSize: 15.5, color: '#171717' }}>Encrypted Parent Hub</strong>
                <span style={{ fontSize: 13, color: '#6b6a67', lineHeight: 1.45 }}>
                  Salted PIN lock with 30-second cooldown after 5 wrong tries and safe offline backups.
                </span>
              </button>
              <button type="button" className="lb-choice-card" onClick={onEnterDashboard}>
                <Star size={22} color="#7c6cf0" />
                <strong style={{ fontSize: 15.5, color: '#171717' }}>100% Ad-Free &amp; Equal</strong>
                <span style={{ fontSize: 13, color: '#6b6a67', lineHeight: 1.45 }}>
                  Zero ads, no public chat, and every subject, game, and colour stays open to everyone.
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

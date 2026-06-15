import React from 'react';
import { Sparkles, Eye, BookOpen, Key, Book } from 'lucide-react';

export default function Hero({ currentUser, setActiveView }) {
  const handleAction = () => {
    if (currentUser) {
      setActiveView('grimoire');
    } else {
      setActiveView('auth');
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '4rem auto', padding: '0 2rem', textAlign: 'center' }}>
      {/* Hero Header */}
      <div style={{ marginBottom: '4rem' }}>
        <h1 className="mystical-header" style={{ fontSize: '3rem', marginBottom: '1rem', lineHeight: '1.2' }} id="hero-title">
          The Obsidian Grimoire
        </h1>
        <p style={{ 
          fontSize: '1.2rem', 
          color: 'var(--color-text-secondary)', 
          maxWidth: '700px', 
          margin: '0 auto 2.5rem',
          lineHeight: '1.8',
          fontStyle: 'italic'
        }}>
          Scribe your twilight visions, unlock the locked portals of your subconscious, and consult the Astral Oracle to interpret the cosmic signs hidden in your dreams.
        </p>

        <button 
          id="hero-cta-btn"
          className="mystical-btn" 
          onClick={handleAction}
          style={{ fontSize: '1.1rem', padding: '1rem 2.5rem' }}
        >
          <BookOpen size={20} />
          <span>Scribe Your Dreams</span>
        </button>
      </div>

      {/* Major Themes: Tarot Deck Previews */}
      <div style={{ marginTop: '6rem' }}>
        <h2 className="mystical-header" style={{ fontSize: '2rem', marginBottom: '1rem' }}>
          Explore the Three Arcana
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '3rem', fontStyle: 'italic' }}>
          Hover over or touch each tarot scroll to reveal its ancient secrets.
        </p>

        <div className="tarot-grid" id="tarot-card-grid">
          {/* Card 1: Scribing */}
          <div className="tarot-card-scene" id="tarot-card-scribing">
            <div className="tarot-card-inner">
              <div className="tarot-card-front">
                <div className="tarot-card-symbol-seal">
                  <Book size={32} />
                </div>
                <h3 className="mystical-header" style={{ fontSize: '1.2rem', marginTop: '1.5rem' }}>Arcanum I</h3>
                <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--color-gold-light)', marginTop: '0.5rem' }}>The Scribe</h4>
              </div>
              <div className="tarot-card-back">
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                  <div>
                    <h3 className="mystical-header" style={{ fontSize: '1.3rem', borderBottom: '1px solid rgba(212,175,55,0.3)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>The Scribe</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', textAlign: 'justify', lineHeight: '1.6' }}>
                      To scribe your dreams is to anchor the liquid fabric of the astral realm into physical clay. Scribing builds cognitive bridges, enhances dream recall memory, and relieves emotional shadows, letting your conscious soul process deep-seated energies.
                    </p>
                  </div>
                  <button 
                    id="tarot-read-btn-1"
                    className="mystical-btn-secondary" 
                    style={{ width: '100%', fontSize: '0.75rem', padding: '0.5rem' }}
                    onClick={() => setActiveView('articles')}
                  >
                    Read the Scroll
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Mental Health */}
          <div className="tarot-card-scene" id="tarot-card-reflection">
            <div className="tarot-card-inner">
              <div className="tarot-card-front">
                <div className="tarot-card-symbol-seal">
                  <Key size={32} />
                </div>
                <h3 className="mystical-header" style={{ fontSize: '1.2rem', marginTop: '1.5rem' }}>Arcanum II</h3>
                <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--color-gold-light)', marginTop: '0.5rem' }}>The Mirror</h4>
              </div>
              <div className="tarot-card-back">
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                  <div>
                    <h3 className="mystical-header" style={{ fontSize: '1.3rem', borderBottom: '1px solid rgba(212,175,55,0.3)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>The Mirror</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', textAlign: 'justify', lineHeight: '1.6' }}>
                      Dreams reflect your hidden psyche and unexpressed desires. When you interpret symbols, you reveal Jungian archetypes and unlock the shadow. By confronting what you repress, you integrate your fractured self and restore mental harmony.
                    </p>
                  </div>
                  <button 
                    id="tarot-read-btn-2"
                    className="mystical-btn-secondary" 
                    style={{ width: '100%', fontSize: '0.75rem', padding: '0.5rem' }}
                    onClick={() => setActiveView('articles')}
                  >
                    Read the Scroll
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Premonitions */}
          <div className="tarot-card-scene" id="tarot-card-prophecy">
            <div className="tarot-card-inner">
              <div className="tarot-card-front">
                <div className="tarot-card-symbol-seal">
                  <Eye size={32} />
                </div>
                <h3 className="mystical-header" style={{ fontSize: '1.2rem', marginTop: '1.5rem' }}>Arcanum III</h3>
                <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--color-gold-light)', marginTop: '0.5rem' }}>The Eye</h4>
              </div>
              <div className="tarot-card-back">
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                  <div>
                    <h3 className="mystical-header" style={{ fontSize: '1.3rem', borderBottom: '1px solid rgba(212,175,55,0.3)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>The Eye</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', textAlign: 'justify', lineHeight: '1.6' }}>
                      When linear time falls away in sleep, the spirit touches premonition nodes. Regular dream journaling activates a psychic frequency, enabling lucid dream state controls and revealing whispers of events yet to occur in the waking grid.
                    </p>
                  </div>
                  <button 
                    id="tarot-read-btn-3"
                    className="mystical-btn-secondary" 
                    style={{ width: '100%', fontSize: '0.75rem', padding: '0.5rem' }}
                    onClick={() => setActiveView('articles')}
                  >
                    Read the Scroll
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

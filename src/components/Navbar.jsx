import React, { useState } from 'react';
import { Moon, BookOpen, Sparkles, LogIn, LogOut, User, Volume2, VolumeX } from 'lucide-react';

export default function Navbar({ 
  activeView, 
  setActiveView, 
  currentUser, 
  onLogout,
  soundType,
  setSoundType,
  soundVolume,
  setSoundVolume
}) {
  const [showSoundMenu, setShowSoundMenu] = useState(false);

  return (
    <nav className="navigation-bar" id="navbar">
      <div className="logo-container" onClick={() => setActiveView('landing')} id="nav-logo">
        <Moon className="glow-text-gold" fill="currentColor" size={24} />
        <span>Obsidian Grimoire</span>
      </div>

      <ul className="nav-links">
        <li>
          <button
            id="nav-btn-landing"
            className={`nav-link-btn ${activeView === 'landing' ? 'active' : ''}`}
            onClick={() => setActiveView('landing')}
          >
            Sanctuary [Home]
          </button>
        </li>
        <li>
          <button
            id="nav-btn-articles"
            className={`nav-link-btn ${activeView === 'articles' ? 'active' : ''}`}
            onClick={() => setActiveView('articles')}
          >
            Scrolls [Articles]
          </button>
        </li>
        <li>
          <button
            id="nav-btn-grimoire"
            className={`nav-link-btn ${activeView === 'grimoire' ? 'active' : ''}`}
            onClick={() => {
              if (currentUser) {
                setActiveView('grimoire');
              } else {
                setActiveView('auth');
              }
            }}
          >
            Grimoire [Journal]
          </button>
        </li>
        <li>
          <button
            id="nav-btn-oracle"
            className={`nav-link-btn ${activeView === 'oracle' ? 'active' : ''}`}
            onClick={() => {
              if (currentUser) {
                setActiveView('oracle');
              } else {
                setActiveView('auth');
              }
            }}
          >
            Oracle Portal [Chat]
          </button>
        </li>
      </ul>

      <div className="auth-status-container" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        
        {/* Soundscape Control Widget */}
        <div style={{ position: 'relative' }}>
          <button
            id="sound-control-toggle"
            onClick={() => setShowSoundMenu(!showSoundMenu)}
            className="mystical-btn-secondary"
            style={{
              padding: '0.4rem 0.6rem',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              background: soundType !== 'mute' ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
              borderColor: soundType !== 'mute' ? 'var(--color-gold)' : 'rgba(212, 175, 55, 0.4)'
            }}
            title="Ambient Music Controls"
          >
            {soundType === 'mute' ? <VolumeX size={16} /> : <Volume2 size={16} className="glow-text-gold" />}
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-sans)' }}>Music</span>
          </button>

          {showSoundMenu && (
            <div 
              id="sound-dropdown-menu"
              style={{
                position: 'absolute',
                top: '40px',
                right: '0',
                background: 'var(--bg-parchment)',
                border: '1px solid var(--color-gold)',
                borderRadius: '8px',
                padding: '1rem',
                minWidth: '220px',
                boxShadow: '0 8px 25px rgba(0,0,0,0.8), var(--glow-gold)',
                zIndex: 200,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="mystical-label" style={{ margin: 0, fontSize: '0.7rem' }}>Ambient Tune:</span>
                <button 
                  onClick={() => setShowSoundMenu(false)}
                  style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '0.8rem' }}
                >
                  ✕
                </button>
              </div>

              {/* Sound Select Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {[
                  { value: 'mute', label: 'Silence [Mute]' },
                  { value: 'chords', label: 'Mystical Chords' },
                  { value: 'chimes', label: 'Astral Chimes' },
                  { value: 'drone', label: 'Cosmic Drone' }
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setSoundType(opt.value)}
                    style={{
                      padding: '0.4rem',
                      textAlign: 'left',
                      background: soundType === opt.value ? 'rgba(212, 175, 55, 0.12)' : 'transparent',
                      color: soundType === opt.value ? 'var(--color-gold-light)' : 'var(--color-text-secondary)',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontFamily: 'var(--font-sans)',
                      fontWeight: soundType === opt.value ? '600' : 'normal',
                      transition: 'all 0.2s'
                    }}
                  >
                    {soundType === opt.value ? '✦ ' : ''}{opt.label}
                  </button>
                ))}
              </div>

              {/* Volume Slider */}
              {soundType !== 'mute' && (
                <div style={{ borderTop: '1px solid rgba(212,175,55,0.2)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                  <label className="mystical-label" style={{ fontSize: '0.65rem', marginBottom: '0.2rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Volume:</span>
                    <span>{Math.round(soundVolume * 100)}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    className="custom-slider"
                    style={{ margin: 0, height: '4px' }}
                    value={soundVolume}
                    onChange={(e) => setSoundVolume(Number(e.target.value))}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Badge */}
        {currentUser ? (
          <div className="user-badge" id="nav-user-badge">
            <User size={14} className="glow-text-gold" />
            <span style={{ marginRight: '0.75rem', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-gold-light)', maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser.username}
            </span>
            <button
              id="logout-btn"
              onClick={onLogout}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '0.2rem'
              }}
              title="Leave Sanctuary"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            id="login-btn"
            className="mystical-btn"
            style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
            onClick={() => setActiveView('auth')}
          >
            <LogIn size={14} />
            <span>Enter Portal</span>
          </button>
        )}
      </div>
    </nav>
  );
}

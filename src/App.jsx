import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Articles from './components/Articles';
import Auth from './components/Auth';
import Grimoire from './components/Grimoire';
import OracleChat from './components/OracleChat';
import { getCurrentUser, logoutUser, getReviews, addReview } from './utils/storage';
import { startSoundscape, stopSoundscape, setSoundVolume } from './utils/audioSynth';
import { isFirebaseConfigured } from './utils/firebase';
import { Star, PlusCircle } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState('landing'); 
  const [currentUser, setCurrentUser] = useState(null);

  // Soundscape State
  const [soundType, setSoundType] = useState('mute'); 
  const [soundVolume, setSoundVolume] = useState(0.35);

  // Reviews State
  const [reviews, setReviews] = useState([]);
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSuccess, setRevSuccess] = useState('');

  // Initialize session & reviews on mount
  useEffect(() => {
    const session = getCurrentUser();
    if (session) {
      setCurrentUser(session);
    }
    const loadReviews = async () => {
      try {
        const revs = await getReviews();
        setReviews(revs);
      } catch (err) {
        console.error("Failed to load reviews:", err);
      }
    };
    loadReviews();
  }, []);

  // Sync Synth Soundscape
  useEffect(() => {
    if (soundType === 'mute') {
      stopSoundscape();
    } else {
      startSoundscape(soundType);
      setSoundVolume(soundVolume);
    }
    return () => {
      stopSoundscape();
    };
  }, [soundType]);

  // Sync Volume
  useEffect(() => {
    setSoundVolume(soundVolume);
  }, [soundVolume]);

  const handleLoginSuccess = (session) => {
    setCurrentUser(session);
    setActiveView('grimoire');
  };

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
    setActiveView('landing');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!revComment.trim()) return;

    const nameToUse = revName.trim() || (currentUser ? currentUser.username.split('@')[0] : 'Anonymous Seeker');
    try {
      const updatedReviews = await addReview(nameToUse, revRating, revComment);
      setReviews(updatedReviews);

      // Reset Form
      setRevName('');
      setRevRating(5);
      setRevComment('');
      setRevSuccess('Your testimonial has been inscribed on the scroll!');
      setTimeout(() => setRevSuccess(''), 3000);
    } catch (err) {
      console.error("Failed to submit review:", err);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      
      {/* Mystical Starry & Nebula Backdrop */}
      <div className="mystical-background">
        <div className="stars"></div>
        <div className="nebula"></div>
      </div>

      {/* Floating Glassmorphic Header */}
      <Navbar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        currentUser={currentUser} 
        onLogout={handleLogout} 
        soundType={soundType}
        setSoundType={setSoundType}
        soundVolume={soundVolume}
        setSoundVolume={setSoundVolume}
      />

      {/* Local Sandbox Info Banner */}
      {!isFirebaseConfigured && (
        <div style={{
          background: 'rgba(212, 175, 55, 0.15)',
          borderBottom: '1px solid rgba(212, 175, 55, 0.3)',
          textAlign: 'center',
          padding: '0.4rem 1rem',
          fontSize: '0.75rem',
          color: 'var(--color-gold-light)',
          fontFamily: 'var(--font-sans)',
          zIndex: 90
        }}>
          💡 Running in <strong>Local Sandbox Mode</strong>. Connect Firebase to send real Gmail reset links. 
          <button 
            onClick={() => setActiveView('auth')} 
            style={{ background: 'none', border: 'none', color: '#fff', textDecoration: 'underline', cursor: 'pointer', marginLeft: '0.5rem', fontWeight: 'bold' }}
          >
            Setup Guide
          </button>
        </div>
      )}

      {/* Dynamic View Router */}
      <div style={{ flexGrow: 1, paddingBottom: '4rem' }} id="app-view-container">
        {activeView === 'landing' && (
          <div>
            <Hero currentUser={currentUser} setActiveView={setActiveView} />
            
            {/* About Obsidian Grimoire Section (SEO and User visible) */}
            <div 
              style={{ 
                maxWidth: '850px', 
                margin: '5rem auto 0', 
                padding: '0 2rem', 
                textAlign: 'center' 
              }} 
              id="about-grimoire-section"
            >
              <h2 className="mystical-header" style={{ fontSize: '2rem', marginBottom: '1.2rem' }}>
                About Obsidian Grimoire
              </h2>
              <div 
                className="grimoire-card" 
                style={{ 
                  padding: '2rem', 
                  lineHeight: '1.8', 
                  color: 'var(--color-text-secondary)',
                  fontSize: '1.05rem',
                  background: 'rgba(24,16,48,0.25)', 
                  border: '1px solid rgba(212,175,55,0.1)' 
                }}
              >
                <p style={{ margin: 0 }}>
                  Obsidian Grimoire is an AI-powered dream interpretation platform that helps users record dreams, analyze dream symbols, maintain a dream journal, and discover possible meanings behind recurring dream patterns. Explore recurring themes, uncover symbolic insights, and build a personal archive of your dream experiences.
                </p>
              </div>
            </div>

            {/* Reviews board at bottom of landing page */}
            <div style={{ maxWidth: '850px', margin: '5rem auto 2rem', padding: '0 2rem' }} id="landing-reviews-section">
              <h2 className="mystical-header" style={{ fontSize: '2rem', marginBottom: '1rem' }}>
                Traveler Reviews & Testimonials
              </h2>
              <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', fontStyle: 'italic', marginBottom: '3rem' }}>
                Scrolls inscribed by seekers who have crossed the threshold of the grimoire.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem', alignItems: 'start' }}>
                
                {/* Left: Add Review Form */}
                <div className="grimoire-card" style={{ padding: '1.5rem' }}>
                  <h3 className="mystical-header" style={{ fontSize: '1.1rem', textAlign: 'left', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <PlusCircle size={18} className="glow-text-gold" />
                    <span>Leave a Testimonial</span>
                  </h3>
                  
                  {revSuccess && (
                    <div style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid var(--color-gold)', borderRadius: '6px', padding: '0.5rem', fontSize: '0.8rem', color: 'var(--color-gold-light)', marginBottom: '1rem' }}>
                      {revSuccess}
                    </div>
                  )}

                  <form onSubmit={handleSubmitReview} id="review-submission-form">
                    <div className="mystical-group" style={{ marginBottom: '1rem' }}>
                      <label className="mystical-label" style={{ fontSize: '0.7rem' }} htmlFor="rev-name-input">Your Name / Alias</label>
                      <input
                        type="text"
                        id="rev-name-input"
                        className="mystical-input"
                        style={{ padding: '0.5rem 0.8rem', fontSize: '0.85rem' }}
                        placeholder={currentUser ? currentUser.username.split('@')[0] : "Anonymous Seeker"}
                        value={revName}
                        onChange={(e) => setRevName(e.target.value)}
                      />
                    </div>

                    <div className="mystical-group" style={{ marginBottom: '1rem' }}>
                      <label className="mystical-label" style={{ fontSize: '0.7rem' }} htmlFor="rev-rating-input">Rating</label>
                      <select
                        id="rev-rating-input"
                        className="mystical-input"
                        style={{ padding: '0.5rem 0.8rem', fontSize: '0.85rem', background: 'var(--bg-parchment)' }}
                        value={revRating}
                        onChange={(e) => setRevRating(Number(e.target.value))}
                      >
                        <option value="5">★★★★★ (5 Stars - Magical)</option>
                        <option value="4">★★play (4 Stars - Great)</option>
                        <option value="3">★★★☆☆ (3 Stars - Average)</option>
                        <option value="2">★★☆☆☆ (2 Stars - Disappointed)</option>
                        <option value="1">★☆☆☆☆ (1 Star - Bad)</option>
                      </select>
                    </div>

                    <div className="mystical-group" style={{ marginBottom: '1.5rem' }}>
                      <label className="mystical-label" style={{ fontSize: '0.7rem' }} htmlFor="rev-comment-input">Testimonial Scroll</label>
                      <textarea
                        id="rev-comment-input"
                        className="mystical-input"
                        rows={4}
                        style={{ padding: '0.5rem 0.8rem', fontSize: '0.85rem', resize: 'none' }}
                        placeholder="Tell others how the Grimoire and Oracle have assisted your sleep..."
                        value={revComment}
                        onChange={(e) => setRevComment(e.target.value)}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      id="submit-review-btn"
                      className="mystical-btn"
                      style={{ width: '100%', fontSize: '0.8rem', padding: '0.6rem' }}
                    >
                      Inscribe Testimonial
                    </button>
                  </form>
                </div>

                {/* Right: Reviews List */}
                <div 
                  id="reviews-display-list"
                  style={{ 
                    maxHeight: '420px', 
                    overflowY: 'auto', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '1rem',
                    paddingRight: '0.5rem' 
                  }}
                >
                  {reviews.length > 0 ? (
                    reviews.map(r => (
                      <div 
                        key={r.id}
                        className="grimoire-card" 
                        style={{ 
                          padding: '1.2rem', 
                          background: 'rgba(24,16,48,0.25)', 
                          border: '1px solid rgba(212,175,55,0.1)' 
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <strong style={{ fontSize: '0.9rem', color: 'var(--color-gold-light)', fontFamily: 'var(--font-sans)' }}>{r.name}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{r.date}</span>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '0.1rem', marginBottom: '0.6rem', color: 'var(--color-gold)' }}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              size={12} 
                              fill={i < Math.round(r.rating) ? "currentColor" : "none"} 
                              style={{ opacity: i < Math.round(r.rating) ? 1 : 0.3 }}
                            />
                          ))}
                        </div>

                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: '1.5', fontStyle: 'italic' }}>
                          "{r.comment}"
                        </p>
                      </div>
                    ))
                  ) : (
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '4rem 1.5rem', 
                      border: '1px dashed rgba(212,175,55,0.15)', 
                      borderRadius: '8px', 
                      fontStyle: 'italic', 
                      color: 'var(--color-text-secondary)',
                      fontSize: '0.85rem'
                    }}>
                      No traveler testimonials inscribed yet. Be the first to leave your review!
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        )}
        
        {activeView === 'articles' && (
          <Articles />
        )}
        
        {activeView === 'auth' && (
          <Auth onLoginSuccess={handleLoginSuccess} />
        )}
        
        {activeView === 'grimoire' && currentUser && (
          <Grimoire currentUser={currentUser} />
        )}
        
        {activeView === 'oracle' && currentUser && (
          <OracleChat />
        )}
      </div>

      {/* Runic Footer */}
      <footer 
        style={{ 
          textAlign: 'center', 
          padding: '2rem', 
          borderTop: '1px solid rgba(212, 175, 55, 0.15)', 
          background: 'rgba(5, 4, 9, 0.9)', 
          color: 'var(--color-text-secondary)',
          fontSize: '0.8rem',
          fontFamily: 'var(--font-sans)',
          letterSpacing: '1px',
          zIndex: 10
        }}
        id="app-footer"
      >
        <div style={{ marginBottom: '0.5rem', color: 'var(--color-gold)' }}>
          ✦ THE OBSIDIAN GRIMOIRE ✦
        </div>
        <div>
          Deciphering sleep alignment since 2026. Built with mystical intent.
        </div>
      </footer>

    </div>
  );
}

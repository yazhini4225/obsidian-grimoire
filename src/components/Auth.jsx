import React, { useState } from 'react';
import { Key, User, Mail, ShieldAlert, Check, Moon, HelpCircle, Inbox, HelpCircle as HelpIcon } from 'lucide-react';
import { registerUser, loginUser, sendPasswordResetEmail, verifySandboxResetAndChange } from '../utils/storage';
import { isFirebaseConfigured } from '../utils/firebase';

export default function Auth({ onLoginSuccess }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'signup' | 'forgot'
  
  // Login / Signup State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Forgot Password State
  const [forgotStep, setForgotStep] = useState(1); // 1: email input, 2: code/reset input (Sandbox only)
  const [forgotUsername, setForgotUsername] = useState('');
  const [forgotAnswerCode, setForgotAnswerCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Magical Sandbox Mail State
  const [incomingMailCode, setIncomingMailCode] = useState('');

  // Help Modal State
  const [showHelp, setShowHelp] = useState(false);

  // Alerts
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const clearAlerts = () => {
    setError('');
    setSuccess('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearAlerts();
    setLoading(true);
    try {
      const session = await loginUser(username, password);
      // Capture the password in session memory to automate E2EE
      sessionStorage.setItem('grimoire_subconscious_key', password);
      
      setSuccess('Access granted. Entering the sanctuary...');
      setTimeout(() => {
        onLoginSuccess(session);
      }, 1000);
    } catch (err) {
      setError(err.message || 'Incorrect credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    clearAlerts();

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const session = await registerUser(username, password);
      // Capture the password in session memory to automate E2EE
      sessionStorage.setItem('grimoire_subconscious_key', password);

      setSuccess('Your account has been created! Entering...');
      setTimeout(() => {
        onLoginSuccess(session);
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to register account.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotStep1 = async (e) => {
    e.preventDefault();
    clearAlerts();
    setLoading(true);
    try {
      const result = await sendPasswordResetEmail(forgotUsername);
      if (isFirebaseConfigured) {
        // Firebase sends real email
        setSuccess('A real password reset email has been sent to your Gmail inbox by Google!');
      } else {
        // Sandbox returns code
        setIncomingMailCode(result);
        setForgotStep(2);
        setSuccess('A sandbox verification code has been dispatched locally.');
      }
    } catch (err) {
      setError(err.message || 'This email is not registered.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotStep2 = async (e) => {
    e.preventDefault();
    clearAlerts();
    setLoading(true);
    try {
      await verifySandboxResetAndChange(forgotUsername, forgotAnswerCode, newPassword);
      setSuccess('Your password has been successfully reset.');
      setIncomingMailCode('');
      setTimeout(() => {
        setActiveTab('login');
        setForgotStep(1);
        setUsername(forgotUsername);
        setPassword('');
        clearAlerts();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Verification failed. Code is incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '480px', margin: '3rem auto', padding: '0 1.5rem' }}>
      
      {/* Sandbox Warning Banner */}
      {!isFirebaseConfigured && (
        <div style={{ 
          background: 'rgba(212, 175, 55, 0.08)', 
          border: '1px solid rgba(212,175,55,0.3)', 
          borderRadius: '8px', 
          padding: '0.8rem 1rem', 
          marginBottom: '1.5rem',
          fontSize: '0.75rem',
          color: 'var(--color-text-secondary)',
          lineHeight: '1.5',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.4rem'
        }}>
          <div>
            <strong style={{ color: 'var(--color-gold)' }}>⚠️ LOCAL SANDBOX PREVIEW</strong>
            <p>Vite is running locally using browser database. Real emails are simulated using popups on this screen.</p>
          </div>
          <button 
            type="button"
            onClick={() => setShowHelp(true)}
            style={{ 
              alignSelf: 'flex-start',
              background: 'none', 
              border: 'none', 
              color: 'var(--color-gold-light)', 
              textDecoration: 'underline', 
              cursor: 'pointer',
              fontSize: '0.75rem',
              padding: 0
            }}
          >
            How to enable real Gmail Resets?
          </button>
        </div>
      )}

      {/* Magical sandbox mail pop-up notification */}
      {!isFirebaseConfigured && incomingMailCode && (
        <div 
          id="mock-email-toast"
          style={{
            background: 'rgba(15, 11, 29, 0.95)',
            border: '2px solid var(--color-gold)',
            borderRadius: '12px',
            padding: '1.2rem',
            marginBottom: '1.5rem',
            boxShadow: '0 8px 30px rgba(0,0,0,0.9), var(--glow-gold)',
            animation: 'pulseSeal 3s infinite',
            position: 'relative'
          }}
        >
          <button 
            onClick={() => setIncomingMailCode('')}
            style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '0.8rem' }}
          >
            ✕
          </button>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
            <Inbox size={20} className="glow-text-gold" />
            <h4 className="mystical-header" style={{ fontSize: '0.9rem', margin: 0 }}>📨 COSMIC POST [Simulated Inbox]</h4>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
            A magic owl has delivered a reset letter to your mail. Open envelope:
          </p>
          <div style={{ background: 'rgba(5, 4, 9, 0.7)', border: '1px dashed rgba(212,175,55,0.4)', borderRadius: '6px', padding: '0.6rem', textAlign: 'center', margin: '0.75rem 0' }}>
            <span style={{ fontSize: '1rem', color: 'var(--color-gold-light)', fontFamily: 'var(--font-sans)', fontWeight: 'bold', letterSpacing: '4px' }}>
              {incomingMailCode}
            </span>
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
            Enter this 6-digit code below to verify your identity.
          </span>
        </div>
      )}

      <div className="grimoire-card" id="auth-portal-card">
        
        {/* Portal Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center', width: '50px', height: '50px', borderRadius: '50%', border: '1px solid var(--color-gold)', color: 'var(--color-gold)', marginBottom: '1rem', boxShadow: 'var(--glow-gold)' }}>
            <Moon size={22} fill="currentColor" />
          </div>
          {activeTab === 'login' && <h2 className="mystical-header" style={{ fontSize: '1.6rem' }}>Sign In</h2>}
          {activeTab === 'signup' && <h2 className="mystical-header" style={{ fontSize: '1.6rem' }}>Register Account</h2>}
          {activeTab === 'forgot' && <h2 className="mystical-header" style={{ fontSize: '1.6rem' }}>Reset Password</h2>}
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', fontStyle: 'italic', marginTop: '0.5rem' }}>
            {activeTab === 'login' && 'Enter credentials to access your Grimoire.'}
            {activeTab === 'signup' && 'Create your secure profile.'}
            {activeTab === 'forgot' && 'Reset your password securely via email.'}
          </p>
        </div>

        {/* Tab Selectors */}
        {activeTab !== 'forgot' && (
          <div style={{ display: 'flex', borderBottom: '1px solid rgba(212,175,55,0.2)', marginBottom: '2rem' }}>
            <button
              id="auth-tab-login"
              style={{
                flex: 1,
                background: 'none',
                border: 'none',
                padding: '0.75rem',
                color: activeTab === 'login' ? 'var(--color-gold)' : 'var(--color-text-secondary)',
                fontFamily: 'var(--font-sans)',
                fontWeight: '600',
                letterSpacing: '1px',
                cursor: 'pointer',
                borderBottom: activeTab === 'login' ? '2px solid var(--color-gold)' : 'none',
                transition: 'all 0.3s'
              }}
              onClick={() => { setActiveTab('login'); clearAlerts(); }}
            >
              Sign In
            </button>
            <button
              id="auth-tab-signup"
              style={{
                flex: 1,
                background: 'none',
                border: 'none',
                padding: '0.75rem',
                color: activeTab === 'signup' ? 'var(--color-gold)' : 'var(--color-text-secondary)',
                fontFamily: 'var(--font-sans)',
                fontWeight: '600',
                letterSpacing: '1px',
                cursor: 'pointer',
                borderBottom: activeTab === 'signup' ? '2px solid var(--color-gold)' : 'none',
                transition: 'all 0.3s'
              }}
              onClick={() => { setActiveTab('signup'); clearAlerts(); }}
            >
              Register
            </button>
          </div>
        )}

        {/* Errors/Success Notifications */}
        {error && (
          <div 
            id="auth-error"
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid #ef4444',
              borderRadius: '6px',
              padding: '0.75rem 1rem',
              color: '#f87171',
              fontSize: '0.85rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div 
            id="auth-success"
            style={{
              background: 'rgba(212, 175, 55, 0.1)',
              border: '1px solid var(--color-gold)',
              borderRadius: '6px',
              padding: '0.75rem 1rem',
              color: 'var(--color-gold-light)',
              fontSize: '0.85rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <Check size={16} />
            <span>{success}</span>
          </div>
        )}

        {/* 1. Login Form */}
        {activeTab === 'login' && (
          <form onSubmit={handleLogin} id="auth-login-form">
            <div className="mystical-group">
              <label className="mystical-label" htmlFor="login-username">Email address</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'rgba(212, 175, 55, 0.4)' }} />
                <input
                  type="email"
                  id="login-username"
                  className="mystical-input"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="name@email.com"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mystical-group">
              <label className="mystical-label" htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <Key size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'rgba(212, 175, 55, 0.4)' }} />
                <input
                  type="password"
                  id="login-password"
                  className="mystical-input"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ textAlign: 'right', marginBottom: '1.5rem' }}>
              <button
                type="button"
                id="forgot-password-link"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.75rem',
                  textDecoration: 'underline',
                  cursor: 'pointer'
                }}
                onClick={() => { setActiveTab('forgot'); setForgotStep(1); clearAlerts(); }}
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              className="mystical-btn"
              style={{ width: '100%', padding: '0.85rem' }}
              disabled={loading}
            >
              <span>{loading ? 'Entering Portal...' : 'Sign In'}</span>
            </button>
          </form>
        )}

        {/* 2. Signup Form */}
        {activeTab === 'signup' && (
          <form onSubmit={handleSignup} id="auth-signup-form">
            <div className="mystical-group">
              <label className="mystical-label" htmlFor="signup-username">Email Address</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'rgba(212, 175, 55, 0.4)' }} />
                <input
                  type="email"
                  id="signup-username"
                  className="mystical-input"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="name@email.com"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mystical-group">
              <label className="mystical-label" htmlFor="signup-password">Create Password</label>
              <div style={{ position: 'relative' }}>
                <Key size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'rgba(212, 175, 55, 0.4)' }} />
                <input
                  type="password"
                  id="signup-password"
                  className="mystical-input"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mystical-group">
              <label className="mystical-label" htmlFor="signup-confirm-password">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <Key size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'rgba(212, 175, 55, 0.4)' }} />
                <input
                  type="password"
                  id="signup-confirm-password"
                  className="mystical-input"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="Re-type password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              id="signup-submit-btn"
              className="mystical-btn"
              style={{ width: '100%', padding: '0.85rem', marginTop: '1.5rem' }}
              disabled={loading}
            >
              <span>{loading ? 'Binding Identity...' : 'Register'}</span>
            </button>
          </form>
        )}

        {/* 3. Forgot Password Flow */}
        {activeTab === 'forgot' && (
          <div>
            {forgotStep === 1 ? (
              <form onSubmit={handleForgotStep1} id="forgot-step1-form">
                <div className="mystical-group">
                  <label className="mystical-label" htmlFor="forgot-username-input">Enter Your Registered Email</label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'rgba(212, 175, 55, 0.4)' }} />
                    <input
                      type="email"
                      id="forgot-username-input"
                      className="mystical-input"
                      style={{ paddingLeft: '2.5rem' }}
                      placeholder="name@email.com"
                      value={forgotUsername}
                      onChange={(e) => setForgotUsername(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button
                    type="button"
                    className="mystical-btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => { setActiveTab('login'); clearAlerts(); setIncomingMailCode(''); }}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    id="forgot-step1-submit"
                    className="mystical-btn"
                    style={{ flex: 2 }}
                    disabled={loading}
                  >
                    <span>{isFirebaseConfigured ? 'Send Reset Link' : 'Get Sandbox Code'}</span>
                  </button>
                </div>
              </form>
            ) : (
              // Sandbox Step 2 Only
              <form onSubmit={handleForgotStep2} id="forgot-step2-form">
                <div className="mystical-group">
                  <label className="mystical-label" htmlFor="forgot-code-input">Sandbox Code (6 Digits)</label>
                  <input
                    type="text"
                    id="forgot-code-input"
                    className="mystical-input"
                    placeholder="Enter 6-digit code shown above"
                    value={forgotAnswerCode}
                    onChange={(e) => setForgotAnswerCode(e.target.value)}
                    required
                  />
                </div>

                <div className="mystical-group">
                  <label className="mystical-label" htmlFor="forgot-new-password">Choose New Password</label>
                  <input
                    type="password"
                    id="forgot-new-password"
                    className="mystical-input"
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button
                    type="button"
                    className="mystical-btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => { setForgotStep(1); clearAlerts(); }}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    id="forgot-step2-submit"
                    className="mystical-btn"
                    style={{ flex: 2 }}
                    disabled={loading}
                  >
                    <span>Reset Password</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

      </div>

      {/* Firebase Setup Modal Helper */}
      {showHelp && (
        <div className="mystical-modal-overlay" onClick={() => setShowHelp(false)} style={{ zIndex: 3000 }}>
          <div className="mystical-modal grimoire-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px', background: 'var(--bg-parchment)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-gold)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
              <h3 className="mystical-header" style={{ fontSize: '1.2rem', margin: 0 }}>How to Setup Real Gmail Reset</h3>
              <button onClick={() => setShowHelp(false)} style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '1.1rem' }}>✕</button>
            </div>
            
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '1rem', lineHeight: '1.6' }}>
              <p>To secure this app and enable actual Gmail verification links, complete these free steps:</p>
              <ol style={{ paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <li>Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" style={{ color: 'var(--color-gold)' }}>Firebase Console</a> and click <strong>Create a Project</strong>.</li>
                <li>Go to <strong>Build &gt; Authentication</strong> in the left menu, click <strong>Get Started</strong>, and enable the <strong>Email/Password</strong> sign-in method.</li>
                <li>Go to Project Settings (gear icon at top left) &gt; General. Scroll down to "Your Apps" and click the <strong>Web &lt;/&gt;</strong> icon to register your application.</li>
                <li>Copy the configuration keys displayed in the config object.</li>
                <li>Open the file <code style={{ color: 'var(--color-gold-light)' }}>.env</code> in this project folder and paste the corresponding keys.</li>
                <li>Restart your local server, and Firebase will be active! Google will now send real password reset emails to your Gmail automatically.</li>
              </ol>
            </div>
            
            <div style={{ borderTop: '1px solid rgba(212,175,55,0.2)', marginTop: '1.5rem', paddingTop: '1rem', textAlign: 'right' }}>
              <button className="mystical-btn" style={{ padding: '0.5rem 1.5rem', fontSize: '0.8rem' }} onClick={() => setShowHelp(false)}>Got it</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

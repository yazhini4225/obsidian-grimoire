import React, { useState, useRef, useEffect } from 'react';
import { Send, Moon, MessageSquare, Volume2, Settings } from 'lucide-react';
import { getOracleResponse } from '../utils/oracleEngine';

export default function OracleChat() {
  const [messages, setMessages] = useState([
    {
      id: 'msg_welcome',
      sender: 'oracle',
      text: "Greetings, voyager of the subconscious. I am the Astral Oracle. Within this chamber, you may ask me to interpret specific symbols, seek advice on lucid dreaming, or query the cosmic currents that rule your slumber. Speak, and let the veil be drawn."
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  
  // Settings State
  const [showSettings, setShowSettings] = useState(false);
  const [provider, setProvider] = useState(localStorage.getItem('grimoire_ai_provider') || 'gemini');
  const [geminiKey, setGeminiKey] = useState(localStorage.getItem('grimoire_user_gemini_key') || '');
  const [openaiKey, setOpenaiKey] = useState(localStorage.getItem('grimoire_user_openai_key') || '');
  const [keyStatus, setKeyStatus] = useState('');

  const historyEndRef = useRef(null);

  // Clean markdown and speak text aloud using SpeechSynthesis
  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // cancel previous speakings
      const cleanText = text.replace(/[*#`_\-]/g, '').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      
      const voices = window.speechSynthesis.getVoices();
      // Try to find a standard English voice
      const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      utterance.pitch = 0.85; // lower pitch for a mystical, deep voice
      utterance.rate = 0.9;   // slightly slower speed
      window.speechSynthesis.speak(utterance);
    }
  };

  // Provider change handler
  const handleProviderChange = (newProvider) => {
    setProvider(newProvider);
    localStorage.setItem('grimoire_ai_provider', newProvider);
    setKeyStatus(`Switched provider to ${newProvider === 'gemini' ? 'Google Gemini' : 'OpenAI'}.`);
    setTimeout(() => setKeyStatus(''), 3000);
  };

  // Save key locally
  const handleSaveKey = (e) => {
    e.preventDefault();
    localStorage.setItem('grimoire_ai_provider', provider);
    if (provider === 'gemini') {
      if (geminiKey.trim()) {
        localStorage.setItem('grimoire_user_gemini_key', geminiKey.trim());
        setKeyStatus('Gemini key saved! Connected to Google Gemini.');
      } else {
        localStorage.removeItem('grimoire_user_gemini_key');
        setKeyStatus('Gemini key cleared. Running in default/local mode.');
      }
    } else {
      if (openaiKey.trim()) {
        localStorage.setItem('grimoire_user_openai_key', openaiKey.trim());
        setKeyStatus('OpenAI key saved! Connected to OpenAI GPT.');
      } else {
        localStorage.removeItem('grimoire_user_openai_key');
        setKeyStatus('OpenAI key cleared. Running in default/local mode.');
      }
    }
    setTimeout(() => setKeyStatus(''), 3000);
  };

  // Auto scroll to bottom of chat
  useEffect(() => {
    historyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const query = inputText.trim();
    if (!query) return;

    // Add user message
    const userMsg = {
      id: 'msg_user_' + Date.now(),
      sender: 'user',
      text: query
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsThinking(true);

    const activeProvider = localStorage.getItem('grimoire_ai_provider') || 'gemini';
    const systemPrompt = `You are the Astral Oracle, the comforting, mysterious keeper of the Obsidian Grimoire. You translate the user's dream symbols and sleep queries with deep, mystical, and Jungian psychological insights. Always speak in character as a wise, magical guide. Keep your vocabulary simple and easy to understand for everyone, and ALWAYS explain any technical terms in brackets (e.g. explain "lucid dreaming [aware you are dreaming]").`;

    if (activeProvider === 'gemini') {
      // --- GOOGLE GEMINI MODE ---
      const savedUserKey = localStorage.getItem('grimoire_user_gemini_key');
      const devKey = import.meta.env.VITE_GEMINI_API_KEY;
      const apiKey = savedUserKey || devKey;

      if (apiKey) {
        try {
          // Format history for Gemini
          const contentsPayload = [];
          messages.forEach(m => {
            if (m.id !== 'msg_welcome') {
              contentsPayload.push({
                role: m.sender === 'user' ? 'user' : 'model',
                parts: [{ text: m.text }]
              });
            }
          });

          // Append active query
          contentsPayload.push({
            role: 'user',
            parts: [{ text: query }]
          });

          let response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              contents: contentsPayload,
              systemInstruction: {
                parts: [{ text: systemPrompt }]
              }
            })
          });

          // Fallback chain if gemini-2.5-flash is not found (404) or fails
          if (!response.ok) {
            const errData = await response.clone().json().catch(() => ({}));
            const errMsg = errData?.error?.message || "";
            if (response.status === 404 || errMsg.toLowerCase().includes("not found") || errMsg.toLowerCase().includes("not supported")) {
              console.warn("gemini-2.5-flash not found/supported, trying gemini-1.5-flash-latest...");
              const fallbackResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  contents: contentsPayload,
                  systemInstruction: {
                    parts: [{ text: systemPrompt }]
                  }
                })
              });
              
              if (fallbackResponse.ok) {
                response = fallbackResponse;
              } else {
                console.warn("gemini-1.5-flash-latest failed, trying gemini-1.5-flash...");
                const fallbackResponse2 = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json'
                  },
                  body: JSON.stringify({
                    contents: contentsPayload,
                    systemInstruction: {
                      parts: [{ text: systemPrompt }]
                    }
                  })
                });
                if (fallbackResponse2.ok) {
                  response = fallbackResponse2;
                } else {
                  // If all in the chain fail, throw the original response error
                  const finalErrData = await fallbackResponse2.json().catch(() => ({}));
                  const finalErrMsg = finalErrData?.error?.message || `Gemini API fallback error ${fallbackResponse2.status}`;
                  throw new Error(finalErrMsg);
                }
              }
            } else {
              const mainErrMsg = errData?.error?.message || `Gemini API error ${response.status}`;
              throw new Error(mainErrMsg);
            }
          }

          const data = await response.json();
          const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "The stars are silent.";

          const oracleMsg = {
            id: 'msg_oracle_' + Date.now(),
            sender: 'oracle',
            text: responseText
          };

          setMessages(prev => [...prev, oracleMsg]);
          setIsThinking(false);

          if (voiceEnabled) {
            speak(responseText);
          }
        } catch (error) {
          console.error("Gemini API Error:", error);
          // Fallback to local on error
          const fallbackText = getOracleResponse(query);
          const oracleMsg = {
            id: 'msg_oracle_' + Date.now(),
            sender: 'oracle',
            text: `⚠️ [Google Gemini API Error: ${error.message}]. Falling back to local interpreter:\n\n${fallbackText}`
          };
          setMessages(prev => [...prev, oracleMsg]);
          setIsThinking(false);
          if (voiceEnabled) {
            speak(fallbackText);
          }
        }
      } else {
        // --- DEFAULT LOCAL OFFLINE FALLBACK FOR GEMINI ---
        setTimeout(() => {
          const fallbackText = getOracleResponse(query);
          const oracleMsg = {
            id: 'msg_oracle_' + Date.now(),
            sender: 'oracle',
            text: `${fallbackText}\n\n🔮 *[Local Mode: Connect a free Google Gemini key in Configure AI settings to unlock advanced AI responses.]*`
          };
          setMessages(prev => [...prev, oracleMsg]);
          setIsThinking(false);
          if (voiceEnabled) {
            speak(fallbackText);
          }
        }, 1200);
      }
    } else {
      // --- OPENAI AI MODE ---
      const savedUserKey = localStorage.getItem('grimoire_user_openai_key');
      const devKey = import.meta.env.VITE_OPENAI_API_KEY;
      const apiKey = savedUserKey || devKey;

      if (apiKey) {
        try {
          const messagesPayload = [
            { role: 'system', content: systemPrompt }
          ];

          // Format history for OpenAI chat completions
          messages.forEach(m => {
            messagesPayload.push({
              role: m.sender === 'user' ? 'user' : 'assistant',
              content: m.text
            });
          });

          // Append active query
          messagesPayload.push({
            role: 'user',
            content: query
          });

          const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: messagesPayload,
              temperature: 0.7
            })
          });

          if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const errMsg = errData?.error?.message || `HTTP error ${response.status}`;
            throw new Error(errMsg);
          }

          const data = await response.json();
          const responseText = data.choices?.[0]?.message?.content || "The cosmos is silent.";

          const oracleMsg = {
            id: 'msg_oracle_' + Date.now(),
            sender: 'oracle',
            text: responseText
          };

          setMessages(prev => [...prev, oracleMsg]);
          setIsThinking(false);

          if (voiceEnabled) {
            speak(responseText);
          }
        } catch (error) {
          console.error("OpenAI API Error:", error);
          const fallbackText = getOracleResponse(query);
          const oracleMsg = {
            id: 'msg_oracle_' + Date.now(),
            sender: 'oracle',
            text: `⚠️ [OpenAI API Error: ${error.message}]. Falling back to local interpreter:\n\n${fallbackText}`
          };
          setMessages(prev => [...prev, oracleMsg]);
          setIsThinking(false);
          if (voiceEnabled) {
            speak(fallbackText);
          }
        }
      } else {
        // --- DEFAULT LOCAL OFFLINE FALLBACK FOR OPENAI ---
        setTimeout(() => {
          const fallbackText = getOracleResponse(query);
          const oracleMsg = {
            id: 'msg_oracle_' + Date.now(),
            sender: 'oracle',
            text: `${fallbackText}\n\n🔮 *[Local Mode: Connect your OpenAI key in Configure AI settings to unlock advanced AI responses.]*`
          };
          setMessages(prev => [...prev, oracleMsg]);
          setIsThinking(false);
          if (voiceEnabled) {
            speak(fallbackText);
          }
        }, 1200);
      }
    }
  };

  return (
    <div className="chat-container" id="oracle-chat-tab">
      
      {/* Oracle Banner */}
      <div className="grimoire-card" style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: '2rem', padding: '1.5rem 2rem' }}>
        <div>
          <h2 className="mystical-header" style={{ fontSize: '1.6rem', textAlign: 'left', marginBottom: '0.5rem' }}>
            Portal of the Astral Oracle
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', fontStyle: 'italic', lineHeight: '1.6' }}>
            Type your dreams or query sleep techniques. Speak of symbols like <strong>water</strong>, <strong>lake</strong>, <strong>flying</strong>, <strong>shadows</strong>, or <strong>keys</strong> to summon interpretations.
          </p>
          
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {/* Voice Reading Switch */}
            <button
              type="button"
              onClick={() => {
                const nextState = !voiceEnabled;
                setVoiceEnabled(nextState);
                if (nextState) {
                  speak("Oracle voice readings enabled.");
                } else {
                  window.speechSynthesis.cancel();
                }
              }}
              className="mystical-btn-secondary"
              style={{
                padding: '0.3rem 0.6rem',
                fontSize: '0.75rem',
                marginTop: '0.75rem',
                background: voiceEnabled ? 'rgba(20, 184, 166, 0.08)' : 'transparent',
                borderColor: voiceEnabled ? 'var(--color-teal)' : 'rgba(212, 175, 55, 0.4)',
                color: voiceEnabled ? 'var(--color-teal)' : 'var(--color-text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}
            >
              <Volume2 size={12} />
              <span>{voiceEnabled ? 'Voice: Enabled' : 'Voice: Muted'}</span>
            </button>

            {/* API Settings Switch */}
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="mystical-btn-secondary"
              style={{
                padding: '0.3rem 0.6rem',
                fontSize: '0.75rem',
                marginTop: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
                borderColor: showSettings ? 'var(--color-gold)' : 'rgba(212, 175, 55, 0.4)',
                color: showSettings ? 'var(--color-gold)' : 'var(--color-text-secondary)'
              }}
            >
              <Settings size={12} />
              <span>Configure AI</span>
            </button>
          </div>

          {/* AI Settings Drawer */}
          {showSettings && (
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              background: 'rgba(5, 4, 9, 0.5)', 
              border: '1px solid rgba(212, 175, 55, 0.2)', 
              borderRadius: '6px'
            }}>
              
              {/* Provider Toggler */}
              <label className="mystical-label" style={{ fontSize: '0.65rem', marginBottom: '0.4rem' }}>Choose AI Provider</label>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <button
                  type="button"
                  onClick={() => handleProviderChange('gemini')}
                  style={{
                    flex: 1,
                    padding: '0.4rem 0.6rem',
                    fontSize: '0.7rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    transition: 'all 0.3s ease',
                    border: '1px solid var(--color-gold)',
                    background: provider === 'gemini' ? 'var(--color-gold)' : 'transparent',
                    color: provider === 'gemini' ? 'var(--bg-obsidian)' : 'var(--color-gold)',
                    boxShadow: provider === 'gemini' ? 'var(--glow-gold)' : 'none'
                  }}
                >
                  Google Gemini (Free)
                </button>
                <button
                  type="button"
                  onClick={() => handleProviderChange('openai')}
                  style={{
                    flex: 1,
                    padding: '0.4rem 0.6rem',
                    fontSize: '0.7rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    transition: 'all 0.3s ease',
                    border: '1px solid var(--color-gold)',
                    background: provider === 'openai' ? 'var(--color-gold)' : 'transparent',
                    color: provider === 'openai' ? 'var(--bg-obsidian)' : 'var(--color-gold)',
                    boxShadow: provider === 'openai' ? 'var(--glow-gold)' : 'none'
                  }}
                >
                  OpenAI GPT (Paid)
                </button>
              </div>

              <form onSubmit={handleSaveKey}>
                <label className="mystical-label" style={{ fontSize: '0.65rem' }}>
                  {provider === 'gemini' ? 'Personal Google Gemini API Key' : 'Personal OpenAI API Key'}
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <input
                    type="password"
                    className="mystical-input"
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', flexGrow: 1 }}
                    placeholder={provider === 'gemini' ? 'AIzaSy...' : 'sk-proj-...'}
                    value={provider === 'gemini' ? geminiKey : openaiKey}
                    onChange={(e) => {
                      if (provider === 'gemini') {
                        setGeminiKey(e.target.value);
                      } else {
                        setOpenaiKey(e.target.value);
                      }
                    }}
                  />
                  <button type="submit" className="mystical-btn" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }}>
                    Save
                  </button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--color-gold-light)' }}>
                    {keyStatus || (
                      provider === 'gemini' ? (
                        <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" style={{ color: 'var(--color-gold)', textDecoration: 'underline' }}>
                          Get a Free Gemini Key from Google AI Studio
                        </a>
                      ) : (
                        <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" style={{ color: 'var(--color-gold)', textDecoration: 'underline' }}>
                          Get a Key from OpenAI Platform
                        </a>
                      )
                    )}
                  </span>
                  
                  {((provider === 'gemini' && localStorage.getItem('grimoire_user_gemini_key')) ||
                    (provider === 'openai' && localStorage.getItem('grimoire_user_openai_key'))) && (
                    <button 
                      type="button" 
                      onClick={() => {
                        if (provider === 'gemini') {
                          setGeminiKey('');
                          localStorage.removeItem('grimoire_user_gemini_key');
                        } else {
                          setOpenaiKey('');
                          localStorage.removeItem('grimoire_user_openai_key');
                        }
                        setKeyStatus('Key cleared.');
                      }}
                      style={{ background: 'none', border: 'none', color: '#f87171', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.65rem' }}
                    >
                      Clear Key
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Crystal Ball Widget */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className={`crystal-ball-container`}>
            <div className={`crystal-ball ${isThinking ? 'thinking' : ''}`} id="oracle-crystal-ball">
              <div className="mist-layer"></div>
              {/* Extra mist layers when thinking */}
              {isThinking && (
                <>
                  <div className="mist-layer" style={{ animationDuration: '6s', animationDirection: 'reverse', opacity: 0.6 }}></div>
                  <div className="mist-layer" style={{ animationDuration: '4s', opacity: 0.4 }}></div>
                </>
              )}
            </div>
            <div className="crystal-stand"></div>
          </div>
          <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-sans)', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--color-gold)', marginTop: '0.2rem' }}>
            {isThinking ? 'Reading Currents...' : 'Oracle Whispers'}
          </span>
        </div>
      </div>

      {/* Chat History log */}
      <div className="grimoire-card chat-history" style={{ padding: '2rem' }} id="chat-history-scroll">
        {messages.map(m => (
          <div 
            key={m.id} 
            className={`chat-bubble ${m.sender}`}
            style={{
              whiteSpace: 'pre-line',
              position: 'relative',
              paddingBottom: m.sender === 'oracle' ? '1.8rem' : '1rem' // add space for play button
            }}
          >
            {m.text}
            
            {/* Speak Aloud Button */}
            {m.sender === 'oracle' && (
              <button
                type="button"
                onClick={() => speak(m.text)}
                style={{
                  position: 'absolute',
                  bottom: '4px',
                  right: '8px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  opacity: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.2rem'
                }}
                className="hover:opacity-100"
                title="Read aloud"
              >
                <Volume2 size={12} />
              </button>
            )}
          </div>
        ))}

        {isThinking && (
          <div className="chat-bubble oracle" style={{ display: 'flex', gap: '0.3rem', alignItems: 'center', width: '80px', justifyContent: 'center' }}>
            <span style={{ animation: 'pulseSeal 1s infinite', display: 'inline-block' }}>✦</span>
            <span style={{ animation: 'pulseSeal 1s infinite 0.2s', display: 'inline-block' }}>✦</span>
            <span style={{ animation: 'pulseSeal 1s infinite 0.4s', display: 'inline-block' }}>✦</span>
          </div>
        )}

        <div ref={historyEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem' }} id="oracle-chat-form">
        <input
          type="text"
          id="oracle-chat-input"
          className="mystical-input"
          style={{ flexGrow: 1, padding: '1rem 1.5rem', fontSize: '1rem' }}
          placeholder="Consult the Oracle on your slumber..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isThinking}
          autoComplete="off"
        />
        <button
          type="submit"
          id="oracle-chat-send-btn"
          className="mystical-btn"
          style={{ padding: '0 2rem' }}
          disabled={isThinking || !inputText.trim()}
        >
          <Send size={18} />
          <span>Send</span>
        </button>
      </form>

    </div>
  );
}

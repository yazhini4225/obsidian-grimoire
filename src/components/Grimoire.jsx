import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Trash2, Edit3, Sparkles, Calendar, 
  BookOpen, X, Download, BarChart2, BookOpen as BookIcon, Moon
} from 'lucide-react';
import { getDreams, saveDream, deleteDream, saveDreamInterpretation } from '../utils/storage';
import { interpretDream } from '../utils/oracleEngine';

export default function Grimoire({ currentUser }) {
  const userKey = currentUser.key;

  const [dreams, setDreams] = useState([]);
  const [selectedDream, setSelectedDream] = useState(null);
  
  // Dashboard Tab state
  const [activeSubTab, setActiveSubTab] = useState('journal'); // 'journal' | 'insights'

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); 

  // Editor State
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [lucidity, setLucidity] = useState(5);
  const [mood, setMood] = useState(5);
  const [type, setType] = useState('mundane');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Oracle Modal State
  const [oracleReading, setOracleReading] = useState(null);
  const [showOracleModal, setShowOracleModal] = useState(false);
  const [dbError, setDbError] = useState('');

  useEffect(() => {
    loadDreams();
  }, [userKey]);

  const loadDreams = async () => {
    try {
      const list = await getDreams(userKey);
      setDreams(list);
      setDbError('');

      if (list.length > 0 && !selectedDream && !isEditing) {
        setSelectedDream(list[0]);
      }
    } catch (err) {
      console.error("Failed to load dreams:", err);
      setDbError(`Failed to load dreams from database: ${err.message}`);
    }
  };


  const startNewDream = () => {
    setIsEditing(true);
    setEditId(null);
    setTitle('');
    setContent('');
    setLucidity(5);
    setMood(5);
    setType('mundane');
    setDate(new Date().toISOString().split('T')[0]);
    setSelectedDream(null);
    setActiveSubTab('journal');
  };

  const startEditDream = (dream) => {
    setIsEditing(true);
    setEditId(dream.id);
    setTitle(dream.title);
    setContent(dream.content);
    setLucidity(dream.lucidity);
    setMood(dream.mood);
    setType(dream.type);
    setDate(dream.date);
    setActiveSubTab('journal');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const data = {
      id: editId,
      title,
      content,
      lucidity,
      mood,
      type,
      date
    };

    try {
      const updatedList = await saveDream(userKey, data);
      setDreams(updatedList);
      setIsEditing(false);
      setDbError('');
      
      // Auto select the saved dream
      const saved = editId 
        ? updatedList.find(d => d.id === editId) 
        : updatedList[0];
      
      setSelectedDream(saved);
    } catch (err) {
      console.error("Failed to save dream:", err);
      setDbError(`Failed to save dream: ${err.message}`);
    }
  };

  const handleDelete = async (dreamId) => {
    if (window.confirm("Are you sure you want to burn this scroll from the Grimoire forever?")) {
      try {
        const updatedList = await deleteDream(userKey, dreamId);
        setDreams(updatedList);
        setSelectedDream(updatedList.length > 0 ? updatedList[0] : null);
        setIsEditing(false);
        setDbError('');
      } catch (err) {
        console.error("Failed to delete dream:", err);
        setDbError(`Failed to delete dream: ${err.message}`);
      }
    }
  };

  const handleConsultOracle = async (dream) => {
    if (dream.interpretation) {
      setOracleReading(dream.interpretation);
    } else {
      try {
        const reading = interpretDream(dream.title, dream.content, dream.mood, dream.lucidity);
        await saveDreamInterpretation(userKey, dream.id, reading);
        
        const updatedList = await getDreams(userKey);
        setDreams(updatedList);
        const updatedDream = updatedList.find(d => d.id === dream.id);
        setSelectedDream(updatedDream);
        
        setOracleReading(reading);
        setDbError('');
      } catch (err) {
        console.error("Failed to consult Oracle:", err);
        setDbError(`Failed to save Oracle interpretation: ${err.message}`);
      }
    }
    setShowOracleModal(true);
  };

  // Export Grimoire as Text File
  const handleExportGrimoire = () => {
    if (dreams.length === 0) {
      alert("Your grimoire is empty. Scribe some dreams before exporting.");
      return;
    }

    let fileContent = `=========================================================\n`;
    fileContent += `                THE OBSIDIAN GRIMOIRE\n`;
    fileContent += `         Dream Journal of: ${currentUser.username}\n`;
    fileContent += `       Generated on: ${new Date().toLocaleDateString()}\n`;
    fileContent += `=========================================================\n\n\n`;

    dreams.forEach((d, idx) => {
      fileContent += `${idx + 1}. ${d.title.toUpperCase()}\n`;
      fileContent += `Date: ${d.date}\n`;
      fileContent += `Dream Type: ${getDreamTypeLabel(d.type)}\n`;
      fileContent += `Dream Control Level: ${d.lucidity}/10 (${getLucidityText(d.lucidity)})\n`;
      fileContent += `Dream Feeling Level: ${d.mood}/10 (${getMoodText(d.mood)})\n`;
      fileContent += `---------------------------------------------------------\n`;
      fileContent += `${d.content}\n\n`;

      if (d.interpretation) {
        fileContent += `Oracle Interpretation:\n`;
        fileContent += `- Sleep Currents: ${d.interpretation.intro}\n`;
        fileContent += `- Dream Feeling: ${d.interpretation.moodMeaning}\n`;
        fileContent += `- Tarot Deal: ${d.interpretation.tarot.name} (Meaning: ${d.interpretation.tarot.meaning})\n`;
        if (d.interpretation.symbols.length > 0) {
          fileContent += `- Subconscious Symbols:\n`;
          d.interpretation.symbols.forEach(s => {
            fileContent += `  * ${s.title}: ${s.meaning}\n`;
          });
        }
      } else {
        fileContent += `Oracle Interpretation: [Not yet deciphered]\n`;
      }

      fileContent += `\n=========================================================\n\n`;
    });

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Grimoire_Scroll_${currentUser.username}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Filter Logic
  const filteredDreams = dreams.filter(d => {
    const matchesSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          d.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || d.type === filterType;
    return matchesSearch && matchesType;
  });

  const getLucidityText = (val) => {
    if (val <= 3) return "Hazy / Foggy Sleep (No control)";
    if (val <= 6) return "Semi-Conscious (Vague awareness)";
    if (val <= 8) return "Vivid Awakening (High control)";
    return "Absolute Control (Fully awake inside dream)";
  };

  const getMoodText = (val) => {
    if (val <= 3) return "Scary / Nightmare";
    if (val <= 6) return "Restless / Anxious";
    if (val <= 8) return "Calm / Neutral";
    return "Peaceful / Celestial Light";
  };

  const getDreamTypeLabel = (typeKey) => {
    const map = {
      mundane: "Normal Dream (Standard sleep dream)",
      lucid: "Lucid Dream (Where you knew you were dreaming and had control)",
      nightmare: "Nightmare (Scary or anxious dream)",
      prophecy: "Premonition (A dream that predicts the future)",
      astral: "Astral Flight (Vivid dream where you feel like you left your body)"
    };
    return map[typeKey] || typeKey;
  };

  // Insights Calculations
  const totalDreams = dreams.length;
  const avgControl = totalDreams > 0 ? (dreams.reduce((acc, curr) => acc + curr.lucidity, 0) / totalDreams).toFixed(1) : 0;
  const avgFeeling = totalDreams > 0 ? (dreams.reduce((acc, curr) => acc + curr.mood, 0) / totalDreams).toFixed(1) : 0;
  
  const typeCounts = dreams.reduce((acc, curr) => {
    acc[curr.type] = (acc[curr.type] || 0) + 1;
    return acc;
  }, { mundane: 0, lucid: 0, nightmare: 0, prophecy: 0, astral: 0 });

  // Tally top symbols
  const getTopSymbols = () => {
    const symbolTally = {};
    dreams.forEach(d => {
      if (d.interpretation && d.interpretation.symbols) {
        d.interpretation.symbols.forEach(s => {
          symbolTally[s.title] = (symbolTally[s.title] || 0) + 1;
        });
      }
    });
    return Object.entries(symbolTally)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  };
  const topSymbolsList = getTopSymbols();

  return (
    <div className="grimoire-layout" id="grimoire-view-container" style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '2rem', position: 'relative' }}>

      {dbError && (
        <div style={{
          gridColumn: '1 / -1',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '6px',
          padding: '0.8rem 1.2rem',
          fontSize: '0.85rem',
          color: '#f87171',
          fontFamily: 'var(--font-sans)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
        }} id="grimoire-db-error">
          <div style={{ fontWeight: 'bold', marginBottom: '0.2rem' }}>⚠️ Database Error</div>
          <div>{dbError}</div>
          {dbError.toLowerCase().includes("permission") && (
            <div style={{ fontSize: '0.75rem', marginTop: '0.4rem', color: 'rgba(255,255,255,0.7)', fontStyle: 'italic' }}>
              💡 Hint: This usually means your Firestore Rules are blocking the write. Make sure you set your security rules in the Firebase console to allow authenticated reads/writes.
            </div>
          )}
        </div>
      )}
      
      {/* 1. ARCHIVES COLUMN (Left Sidebar) */}
      <aside className="grimoire-sidebar">
        
        {/* Toggle between Journal list and Insights Tab */}
        <div style={{ display: 'flex', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '6px', overflow: 'hidden' }}>
          <button
            id="grimoire-subtab-journal"
            style={{
              flex: 1,
              background: activeSubTab === 'journal' ? 'rgba(212,175,55,0.1)' : 'transparent',
              border: 'none',
              color: activeSubTab === 'journal' ? 'var(--color-gold)' : 'var(--color-text-secondary)',
              padding: '0.5rem',
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              fontWeight: '600',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.25rem'
            }}
            onClick={() => { setActiveSubTab('journal'); setIsEditing(false); }}
          >
            <BookIcon size={12} />
            <span>Journal</span>
          </button>
          <button
            id="grimoire-subtab-insights"
            style={{
              flex: 1,
              background: activeSubTab === 'insights' ? 'rgba(212,175,55,0.1)' : 'transparent',
              border: 'none',
              color: activeSubTab === 'insights' ? 'var(--color-gold)' : 'var(--color-text-secondary)',
              padding: '0.5rem',
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              fontWeight: '600',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.25rem'
            }}
            onClick={() => { setActiveSubTab('insights'); setIsEditing(false); }}
          >
            <BarChart2 size={12} />
            <span>Insights</span>
          </button>
        </div>

        {activeSubTab === 'journal' && (
          <>
            {/* Scribe Action */}
            <div style={{ marginBottom: '1rem' }}>
              <button 
                id="grimoire-btn-new"
                className="mystical-btn" 
                onClick={startNewDream}
                style={{ width: '100%', padding: '0.85rem' }}
              >
                <Plus size={18} />
                <span>Scribe New Vision</span>
              </button>
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'rgba(212, 175, 55, 0.4)' }} />
              <input
                type="text"
                id="grimoire-search"
                className="mystical-input"
                style={{ paddingLeft: '2.5rem', fontSize: '0.9rem' }}
                placeholder="Search dreams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Pills */}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {['all', 'lucid', 'nightmare', 'prophecy', 'astral', 'mundane'].map(t => (
                <button
                  key={t}
                  id={`filter-tag-${t}`}
                  onClick={() => setFilterType(t)}
                  style={{
                    background: filterType === t ? 'var(--color-gold)' : 'rgba(24, 16, 48, 0.5)',
                    color: filterType === t ? 'var(--bg-obsidian)' : 'var(--color-text-secondary)',
                    border: filterType === t ? '1px solid var(--color-gold)' : '1px solid rgba(212, 175, 55, 0.2)',
                    borderRadius: '15px',
                    padding: '0.2rem 0.6rem',
                    fontSize: '0.65rem',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {t === 'mundane' ? 'normal' : t === 'prophecy' ? 'premonition' : t === 'astral' ? 'astral flight' : t}
                </button>
              ))}
            </div>

            {/* Archive List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', flexGrow: 1 }}>
              {filteredDreams.length > 0 ? (
                filteredDreams.map(d => (
                  <div
                    key={d.id}
                    id={`dream-item-${d.id}`}
                    className={`dream-scroll-item ${selectedDream?.id === d.id ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedDream(d);
                      setIsEditing(false);
                    }}
                  >
                    <span className={`dream-scroll-item-tag tag-${d.type}`}>
                      {d.type === 'mundane' ? 'normal' : d.type === 'prophecy' ? 'premonition' : d.type === 'astral' ? 'astral flight' : d.type}
                    </span>
                    <h4 style={{ 
                      fontSize: '1rem', 
                      color: selectedDream?.id === d.id ? 'var(--color-gold-light)' : 'var(--color-text-primary)',
                      fontFamily: 'var(--font-header)',
                      maxWidth: '75%',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {d.title}
                    </h4>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.4rem' }}>
                      <Calendar size={12} />
                      <span>{d.date}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)', padding: '2rem 1rem', border: '1px dashed rgba(212, 175, 55, 0.15)', borderRadius: '8px', fontSize: '0.85rem', fontStyle: 'italic' }}>
                  No recorded dream scrolls found.
                </div>
              )}
            </div>

            {/* Export Scroll Action */}
            {dreams.length > 0 && (
              <button 
                id="grimoire-export-btn"
                onClick={handleExportGrimoire}
                className="mystical-btn-secondary"
                style={{ width: '100%', padding: '0.6rem', fontSize: '0.8rem', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}
              >
                <Download size={14} />
                <span>Export Grimoire [.txt]</span>
              </button>
            )}
          </>
        )}

        {activeSubTab === 'insights' && (
          <div style={{ color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto' }}>
            <h3 className="mystical-header" style={{ fontSize: '1.1rem', textAlign: 'left', borderBottom: '1px solid rgba(212,175,55,0.2)', paddingBottom: '0.5rem' }}>Subconscious Summary</h3>
            
            {/* Total Count */}
            <div style={{ background: 'rgba(24,16,48,0.4)', border: '1px solid rgba(212,175,55,0.15)', borderRadius: '8px', padding: '1rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontFamily: 'var(--font-sans)', display: 'block' }}>Total Dreams Scribed</span>
              <strong style={{ fontSize: '2.5rem', color: 'var(--color-gold)', textShadow: 'var(--glow-gold)' }}>{totalDreams}</strong>
            </div>

            {/* Averages */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  <span>Average Control [Lucidity]:</span>
                  <strong style={{ color: 'var(--color-gold-light)' }}>{avgControl}/10</strong>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${avgControl * 10}%`, background: 'var(--color-gold)', boxShadow: 'var(--glow-gold)' }} />
                </div>
              </div>
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  <span>Average Feeling [Scary to Peaceful]:</span>
                  <strong style={{ color: 'var(--color-violet)' }}>{avgFeeling}/10</strong>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${avgFeeling * 10}%`, background: 'var(--color-violet)', boxShadow: 'var(--glow-violet)' }} />
                </div>
              </div>
            </div>

            {/* Type Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem' }}>
              <span className="mystical-label" style={{ fontSize: '0.7rem' }}>Dream Types Breakdown:</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div style={{ background: 'rgba(5,4,9,0.3)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(212,175,55,0.08)' }}>
                  <span>Normal: </span><strong>{typeCounts.mundane}</strong>
                </div>
                <div style={{ background: 'rgba(5,4,9,0.3)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(212,175,55,0.08)' }}>
                  <span>Lucid: </span><strong>{typeCounts.lucid}</strong>
                </div>
                <div style={{ background: 'rgba(5,4,9,0.3)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(212,175,55,0.08)' }}>
                  <span>Nightmare: </span><strong>{typeCounts.nightmare}</strong>
                </div>
                <div style={{ background: 'rgba(5,4,9,0.3)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(212,175,55,0.08)' }}>
                  <span>Premonition: </span><strong>{typeCounts.prophecy}</strong>
                </div>
              </div>
              <div style={{ background: 'rgba(5,4,9,0.3)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(212,175,55,0.08)', textAlign: 'center' }}>
                <span>Astral Flight: </span><strong>{typeCounts.astral}</strong>
              </div>
            </div>

            {/* Top Symbols */}
            <div style={{ borderTop: '1px solid rgba(212,175,55,0.2)', paddingTop: '1rem' }}>
              <span className="mystical-label" style={{ fontSize: '0.7rem', display: 'block', marginBottom: '0.5rem' }}>Top Subconscious Focus:</span>
              {topSymbolsList.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {topSymbolsList.map(([symbolTitle, count]) => (
                    <div 
                      key={symbolTitle}
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        background: 'rgba(168,85,247,0.05)', 
                        padding: '0.6rem 0.8rem', 
                        borderRadius: '6px', 
                        border: '1px solid rgba(168,85,247,0.15)',
                        fontSize: '0.8rem',
                        alignItems: 'center'
                      }}
                    >
                      <span className="glow-text-gold" style={{ fontWeight: '600' }}>✦ {symbolTitle}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Spotted {count} {count === 1 ? 'time' : 'times'}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span style={{ fontStyle: 'italic', fontSize: '0.75rem' }}>Interpret some dreams to calculate your subconscious focus.</span>
              )}
            </div>

          </div>
        )}

      </aside>

      {/* 2. SCRIBE / VIEWER COLUMN (Right Main Area) */}
      <main className="grimoire-main">
        {isEditing ? (
          /* SCRIBE / EDIT MODE */
          <div className="grimoire-card" id="grimoire-editor-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid rgba(212,175,55,0.2)', paddingBottom: '1rem' }}>
              <h2 className="mystical-header" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Edit3 size={20} />
                <span>{editId ? 'Rewrite Dream Scroll' : 'Scribe New Dream'}</span>
              </h2>
              <button 
                id="editor-btn-cancel"
                className="mystical-btn-secondary" 
                style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                onClick={() => {
                  setIsEditing(false);
                  if (dreams.length > 0) {
                    setSelectedDream(dreams[0]);
                  }
                }}
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSave} id="grimoire-scribe-form">
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                
                {/* Left Fields */}
                <div>
                  <div className="mystical-group">
                    <label className="mystical-label" htmlFor="dream-title">Dream Title</label>
                    <input
                      type="text"
                      id="dream-title"
                      className="mystical-input"
                      placeholder="e.g. Flying over black waters"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="mystical-group">
                    <label className="mystical-label" htmlFor="dream-content">Describe Your Dream</label>
                    <textarea
                      id="dream-content"
                      className="mystical-input"
                      rows={12}
                      placeholder="Scribe your dream in as much detail as you can. List objects like keys, snakes, mirrors, forests, or oceans..."
                      style={{ resize: 'vertical', lineHeight: '1.6' }}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Right Parameters */}
                <div>
                  <div className="mystical-group">
                    <label className="mystical-label" htmlFor="dream-date">Date of Dream</label>
                    <input
                      type="date"
                      id="dream-date"
                      className="mystical-input"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mystical-group">
                    <label className="mystical-label" htmlFor="dream-type-select">Dream Type</label>
                    <select
                      id="dream-type-select"
                      className="mystical-input"
                      style={{ background: 'rgba(8, 5, 18, 0.95)', fontSize: '0.85rem' }}
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                    >
                      <option value="mundane">Normal Dream (Standard sleep dream)</option>
                      <option value="lucid">Lucid Dream (Where you knew you were dreaming and had control)</option>
                      <option value="nightmare">Nightmare (Scary or anxious dream)</option>
                      <option value="prophecy">Premonition (A dream that predicts the future)</option>
                      <option value="astral">Astral Flight (Vivid dream where you feel like you left your body)</option>
                    </select>
                  </div>

                  <div className="mystical-group">
                    <label className="mystical-label">
                      Dream Control ({lucidity}/10)
                      <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--color-text-secondary)', textTransform: 'none', letterSpacing: '0', marginTop: '0.2rem' }}>
                        [{getLucidityText(lucidity)}]
                      </span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      className="custom-slider"
                      value={lucidity}
                      onChange={(e) => setLucidity(Number(e.target.value))}
                    />
                  </div>

                  <div className="mystical-group">
                    <label className="mystical-label">
                      Dream Feeling ({mood}/10)
                      <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--color-text-secondary)', textTransform: 'none', letterSpacing: '0', marginTop: '0.2rem' }}>
                        [{getMoodText(mood)}]
                      </span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      className="custom-slider"
                      value={mood}
                      onChange={(e) => setMood(Number(e.target.value))}
                    />
                  </div>
                </div>

              </div>

              <div style={{ textAlign: 'right', marginTop: '2rem', borderTop: '1px solid rgba(212,175,55,0.2)', paddingTop: '1.5rem' }}>
                <button
                  type="submit"
                  id="editor-btn-save"
                  className="mystical-btn"
                  style={{ padding: '0.8rem 2.5rem' }}
                >
                  <BookOpen size={18} />
                  <span>Save in Grimoire</span>
                </button>
              </div>
            </form>
          </div>
        ) : selectedDream ? (
          /* VIEWER MODE */
          <div className="grimoire-card" id={`dream-viewer-${selectedDream.id}`}>
            {/* Viewer Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'flex-start', borderBottom: '1px solid rgba(212,175,55,0.2)', paddingBottom: '1.2rem', marginBottom: '2rem', gap: '1rem' }}>
              <div>
                <span className={`tag-${selectedDream.type}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', border: '1px solid currentColor', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '1px', fontFamily: 'var(--font-sans)', fontWeight: '600' }}>
                  {selectedDream.type === 'mundane' ? 'normal' : selectedDream.type === 'prophecy' ? 'premonition' : selectedDream.type === 'astral' ? 'astral flight' : selectedDream.type}
                </span>
                <h2 className="mystical-header" style={{ fontSize: '1.8rem', textAlign: 'left', marginTop: '0.6rem' }} id="viewer-title">
                  {selectedDream.title}
                </h2>
                <div style={{ display: 'flex', gap: '1rem', color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Calendar size={14} />
                    {selectedDream.date}
                  </span>
                </div>
              </div>

              {/* Toolbar */}
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  id="viewer-btn-edit"
                  className="mystical-btn-secondary"
                  style={{ padding: '0.5rem 0.8rem', fontSize: '0.8rem' }}
                  onClick={() => startEditDream(selectedDream)}
                  title="Edit entry"
                >
                  <Edit3 size={14} />
                  <span>Edit</span>
                </button>
                <button
                  id="viewer-btn-delete"
                  className="mystical-btn-secondary"
                  style={{ padding: '0.5rem 0.8rem', fontSize: '0.8rem', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#f87171' }}
                  onClick={() => handleDelete(selectedDream.id)}
                  title="Delete entry"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>
            </div>

            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(5, 4, 9, 0.4)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(212,175,55,0.1)', marginBottom: '2rem' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-gold-light)', fontFamily: 'var(--font-sans)', letterSpacing: '1px' }}>Dream Control</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{selectedDream.lucidity}/10</span>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>({getLucidityText(selectedDream.lucidity)})</span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-gold-light)', fontFamily: 'var(--font-sans)', letterSpacing: '1px' }}>Dream Feeling</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{selectedDream.mood}/10</span>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>({getMoodText(selectedDream.mood)})</span>
              </div>
            </div>

            {/* Content Text */}
            <div 
              id="viewer-content"
              style={{ 
                color: 'var(--color-text-primary)', 
                lineHeight: '1.9', 
                fontSize: '1.05rem', 
                whiteSpace: 'pre-line',
                padding: '0 0.5rem',
                minHeight: '180px'
              }}
            >
              {selectedDream.content}
            </div>

            {/* Oracle Consult Panel */}
            <div style={{ marginTop: '3rem', borderTop: '1px solid rgba(212,175,55,0.2)', paddingTop: '2rem', textAlign: 'center' }}>
              {selectedDream.interpretation ? (
                <div style={{ background: 'rgba(168, 85, 247, 0.05)', border: '1px solid rgba(168, 85, 247, 0.2)', padding: '1.5rem', borderRadius: '8px' }}>
                  <p style={{ fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                    "An interpretation is recorded for this dream scroll."
                  </p>
                  <button
                    id="viewer-btn-view-oracle"
                    className="mystical-btn"
                    onClick={() => handleConsultOracle(selectedDream)}
                  >
                    <Sparkles size={16} />
                    <span>View Oracle Reading</span>
                  </button>
                </div>
              ) : (
                <div>
                  <p style={{ fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
                    Would you have the Astral Oracle interpret the subconscious symbols and secrets of this dream?
                  </p>
                  <button
                    id="viewer-btn-consult-oracle"
                    className="mystical-btn"
                    onClick={() => handleConsultOracle(selectedDream)}
                    style={{ padding: '0.9rem 2.5rem' }}
                  >
                    <Sparkles size={18} />
                    <span>Consult the Oracle</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* NO DREAMS / INITIAL STATE */
          <div className="grimoire-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '6rem 2rem', textAlign: 'center' }} id="grimoire-empty-state">
            <BookOpen size={48} className="glow-text-gold" style={{ marginBottom: '1.5rem' }} />
            <h2 className="mystical-header" style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>The Grimoire is Empty</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic', maxWidth: '400px', marginBottom: '2rem' }}>
              No dreams logged. Scribe your first sleep record to begin.
            </p>
            <button 
              id="grimoire-empty-new-btn"
              className="mystical-btn" 
              onClick={startNewDream}
            >
              <Plus size={18} />
              <span>Scribe Your First Dream</span>
            </button>
          </div>
        )}
      </main>

      {/* 3. ORACLE READOUT MODAL (No Runes) */}
      {showOracleModal && oracleReading && (
        <div className="mystical-modal-overlay" id="oracle-modal-overlay">
          <div className="mystical-modal grimoire-card" style={{ background: 'var(--bg-parchment)', maxWidth: '750px', padding: '0' }} id="oracle-modal">
            
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-gold)', padding: '1.5rem 2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles className="glow-text-gold" size={20} />
                <h3 className="mystical-header" style={{ fontSize: '1.4rem' }}>The Oracle's Interpretation</h3>
              </div>
              <button 
                id="oracle-modal-close"
                onClick={() => setShowOracleModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', display: 'flex' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', maxHeight: '70vh', overflowY: 'auto' }}>
              
              {/* Introduction */}
              <div>
                <h4 className="mystical-header glow-text-violet" style={{ fontSize: '1rem', textAlign: 'left', marginBottom: '0.5rem' }}>Subconscious Wave Alignment</h4>
                <p style={{ fontStyle: 'italic', lineHeight: '1.7', color: 'var(--color-text-secondary)' }}>
                  {oracleReading?.intro}
                </p>
                <p style={{ fontStyle: 'italic', lineHeight: '1.7', color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
                  {oracleReading?.moodMeaning}
                </p>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid rgba(212, 175, 55, 0.2)' }} />

              {/* Divine Tarot Card Reading */}
              <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '1.5rem' }}>
                {/* Visual Tarot Card Layout */}
                <div style={{
                  border: '2px solid var(--color-gold)',
                  borderRadius: '10px',
                  background: 'linear-gradient(to bottom, #1d163d, var(--bg-obsidian))',
                  padding: '1.5rem 1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  height: '240px',
                  boxShadow: '0 0 15px rgba(212,175,55,0.15)'
                }}
                id="modal-tarot-card"
                >
                  <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-sans)', letterSpacing: '2px', color: 'var(--color-gold)' }}>TAROT</div>
                  <div className="tarot-card-symbol-seal" style={{ width: '60px', height: '60px', fontSize: '1.3rem' }}>
                    <Moon size={18} fill="currentColor" />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <h5 className="mystical-header" style={{ fontSize: '0.95rem' }}>{oracleReading?.tarot?.name}</h5>
                    <span style={{ fontSize: '0.6rem', color: 'var(--color-text-secondary)', display: 'block', marginTop: '0.2rem' }}>UPRIGHT ADVICE</span>
                  </div>
                </div>
                
                {/* Tarot Explanation */}
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <h4 className="mystical-header" style={{ fontSize: '1.1rem', textAlign: 'left', marginBottom: '0.5rem' }}>
                    The Drawn Card: {oracleReading?.tarot?.name}
                  </h4>
                  <p style={{ lineHeight: '1.7', color: 'var(--color-text-secondary)' }}>
                    Your dream draws the energy of <strong className="glow-text-gold">{oracleReading?.tarot?.name}</strong>. 
                    This card points to a lesson or suggestion: <em>{oracleReading?.tarot?.meaning}</em>. 
                    Think about how this advice relates to your current challenges in real life.
                  </p>
                </div>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid rgba(212, 175, 55, 0.2)' }} />

              {/* Symbol Analysis */}
              <div>
                <h4 className="mystical-header" style={{ fontSize: '1.1rem', textAlign: 'left', marginBottom: '1rem' }}>Subconscious Symbols Explained</h4>
                {oracleReading?.symbols && oracleReading.symbols.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }} id="modal-symbols-list">
                    {oracleReading.symbols.map(s => (
                      <div key={s.key} style={{ background: 'rgba(24,16,48,0.4)', padding: '1rem', borderRadius: '6px', border: '1px solid rgba(168,85,247,0.15)' }}>
                        <h5 className="glow-text-gold" style={{ fontFamily: 'var(--font-header)', fontSize: '0.95rem', marginBottom: '0.4rem' }}>
                          ✦ {s.title}
                        </h5>
                        <p style={{ fontSize: '0.85rem', lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
                          {s.meaning}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                    No specific symbols (like water, keys, mirrors, or snakes) were parsed from your text. This suggests your dream is more about general feelings. Look to the Tarot card advice above for guidance.
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ padding: '1.2rem 2rem', borderTop: '1px solid rgba(212,175,55,0.2)', textAlign: 'right', background: 'rgba(5,4,9,0.3)' }}>
              <button 
                id="oracle-modal-close-btn"
                className="mystical-btn" 
                onClick={() => setShowOracleModal(false)}
              >
                Close Scroll
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

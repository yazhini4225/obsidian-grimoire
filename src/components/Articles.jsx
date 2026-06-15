import React from 'react';
import { BookOpen, Key, Eye, HelpCircle } from 'lucide-react';

export default function Articles() {
  return (
    <div style={{ maxWidth: '900px', margin: '3rem auto', padding: '0 1.5rem' }}>
      <h1 className="mystical-header" style={{ fontSize: '2.5rem', marginBottom: '1rem' }} id="articles-header">
        Library of Secret Scrolls
      </h1>
      <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', fontStyle: 'italic', marginBottom: '3rem' }}>
        "In sleep, the soul is freed from constraints, reading the cosmic scripts."
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
        
        {/* Article 1 */}
        <article className="grimoire-card" id="article-scribing" style={{ borderLeft: '3px solid var(--color-gold)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.2rem' }}>
            <BookOpen className="glow-text-gold" size={24} />
            <h2 className="mystical-header" style={{ fontSize: '1.5rem', textAlign: 'left' }}>
              The Alchemy of Scribing: Why Journaling Matters
            </h2>
          </div>
          <div style={{ color: 'var(--color-text-secondary)', lineHeight: '1.8', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p>
              When we drift into the sleeping state, our brains enter a unique neurochemical landscape. The prefrontal cortex—the seat of linear logic and self-censorship—rests, while the amygdala and limbic systems, which process deep emotions and imagery, become highly active. This creates a state of raw, unfiltered processing.
            </p>
            <h4 style={{ color: 'var(--color-gold-light)', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Neurological Benefits of Dream Journaling:
            </h4>
            <ul style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <strong style={{ color: 'var(--color-text-primary)' }}>Reinforcing Dream Recall Memory:</strong> 
                Dreams vanish within minutes of waking due to the rapid shift in brain waves. By writing your dreams down immediately in the hypnopompic state (the threshold between sleep and wakefulness), you strengthen neural pathways, training your brain to retain memory of your dreamscapes.
              </li>
              <li>
                <strong style={{ color: 'var(--color-text-primary)' }}>Emotional Digestion:</strong> 
                The brain uses dreams to process traumatic, anxious, or highly charged emotions in a safe, simulated environment. Logging these dreams helps your waking mind integrate these emotional releases, reducing overall stress and anxiety levels.
              </li>
              <li>
                <strong style={{ color: 'var(--color-text-primary)' }}>Sparking Creative Insight:</strong> 
                Artists, scientists, and philosophers have long sourced ideas from dreams. Scribing preserves these unique, surreal associations, allowing you to mine your unconscious for creative inspiration.
              </li>
            </ul>
          </div>
        </article>

        {/* Article 2 */}
        <article className="grimoire-card" id="article-subconscious" style={{ borderLeft: '3px solid var(--color-violet)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.2rem' }}>
            <Key className="glow-text-violet" size={24} />
            <h2 className="mystical-header" style={{ fontSize: '1.5rem', textAlign: 'left', color: 'var(--color-violet)' }}>
              The Mirror of the Unconscious: Shadow Work in Sleep
            </h2>
          </div>
          <div style={{ color: 'var(--color-text-secondary)', lineHeight: '1.8', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p>
              Carl Jung, the legendary pioneer of analytical psychology, asserted that dreams are direct, uncensored letters from the subconscious mind. While our waking minds construct defenses, rationalizations, and social personas, the dreaming mind speaks in pure symbolic archetypes.
            </p>
            <p>
              In Jungian terms, we all carry a <span className="glow-text-violet" style={{ fontWeight: '600' }}>Shadow</span>—the collection of traits, urges, and fears that we hide from ourselves because our conscious minds judge them as unacceptable. When you ignore your shadow, it doesn't disappear; it influences your decisions in unexpected ways, a phenomenon Jung called "fate."
            </p>
            <h4 style={{ color: 'var(--color-gold-light)', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              How Dreams Reveal the Hidden Psyche:
            </h4>
            <p>
              In dreams, the shadow manifest as pursuers, monsters, dark environments, or recurring threats. If you dream of being chased, it is a psychological projection of something you are running from in waking life—a difficult conversation, a truth, or a fear. 
            </p>
            <p>
              By translating the symbols—such as water representing your deep emotional tides, keys representing hidden truths, or teeth falling out representing anxiety about power and speaking your mind—you can locate blocks in your mental well-being that you hadn't even consciously realized existed. Understanding these symbols is the ultimate form of self-healing and shadow integration.
            </p>
          </div>
        </article>

        {/* Article 3 */}
        <article className="grimoire-card" id="article-prophecy" style={{ borderLeft: '3px solid var(--color-teal)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.2rem' }}>
            <Eye className="glow-text-teal" size={24} />
            <h2 className="mystical-header" style={{ fontSize: '1.5rem', textAlign: 'left', color: 'var(--color-teal)' }}>
              Chasing Prophecy: Premonitions and Lucid Dreaming
            </h2>
          </div>
          <div style={{ color: 'var(--color-text-secondary)', lineHeight: '1.8', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p>
              Throughout history, cultures across the globe have revered dreams as portals to the future—premonitions. In the dream state, the physical senses are quieted, and our minds are freed from linear time. Physicists and mystics alike suggest that consciousness in deep sleep can touch non-linear temporal nodes, sensing events that have not yet occurred in the waking physical grid.
            </p>
            <h4 style={{ color: 'var(--color-gold-light)', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Cultivating Premonition Dreams:
            </h4>
            <p>
              To experience premonitions, you must first build a stable bridge to your dream state. The more attention you pay to your dreams, the more energy your brain allocates to remembering them. Over time, you will begin to notice "glitches" in time—small, specific details in your dream log that happen in waking life days or weeks later.
            </p>
            <h4 style={{ color: 'var(--color-gold-light)', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Entering Lucidity (Awakening Within the Dream):
            </h4>
            <p>
              Lucid dreaming is the practice of becoming fully aware that you are dreaming while the dream is still occurring. Once lucid, you can interact with the environment, command symbols to speak, and ask your subconscious direct questions.
            </p>
            <ul style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <strong style={{ color: 'var(--color-text-primary)' }}>Reality Tests:</strong> 
                Perform checks in waking life: look at a clock, check your hands, or try to push your finger through your palm. Since your brain mirrors habits, you will eventually perform this test in sleep, notice the physics are broken, and wake up inside the dream.
              </li>
              <li>
                <strong style={{ color: 'var(--color-text-primary)' }}>Mnemonic Induction (MILD):</strong> 
                As you fall asleep, repeat a mantra: <em>"The next time I dream, I will remember that I am dreaming."</em> Set your intention firmly, picturing yourself awake in your last dream.
              </li>
              <li>
                <strong style={{ color: 'var(--color-text-primary)' }}>Intention to Scribe:</strong> 
                The simple act of placing a notebook or opening your digital grimoire immediately upon waking tells your subconscious that you value its messages. In return, the portal widens, bringing precognitive dreams and vivid control.
              </li>
            </ul>
          </div>
        </article>

      </div>
    </div>
  );
}

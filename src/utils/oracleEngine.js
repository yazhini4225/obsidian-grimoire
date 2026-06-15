// The Astral Oracle Interpretation and Conversational Chatbot Engine (Simplified)

// 1. Symbol Lexicon
const SYMBOL_LEXICON = {
  water: {
    title: "Water (Your Emotions)",
    meaning: "Water represents your feelings and emotions in your sleep. Calm water means you feel peaceful, while a storm or rough sea means you are dealing with stress, anger, or worry in your waking life. Falling into water suggests you feel overwhelmed by your emotions."
  },
  lake: {
    title: "Lake (Reflective Peace)",
    meaning: "A lake represents your calm, reflective inner emotions. Unlike the vast ocean, a lake is contained, suggesting a space of quiet contemplation, self-awareness, and emotional stability. A muddy lake suggests hidden or stagnant feelings, while a crystal-clear lake suggests peace of mind."
  },
  flying: {
    title: "Flying (Freedom and Escape)",
    meaning: "Flying represents a feeling of freedom, rising above a problem, or being creative. It can also mean you want to escape from everyday stress. If you have trouble flying, it means you lack confidence in your own strength."
  },
  falling: {
    title: "Falling (Loss of Control)",
    meaning: "Falling means you feel out of control, insecure, or afraid of failing in some area of your life. It suggests you need to let go of trying to control everything and trust the natural flow of things."
  },
  key: {
    title: "Key (Answers and Discoveries)",
    meaning: "A key represents finding answers, solving secrets, or opening new paths in your life. Finding a key means your mind is ready to discover something hidden about yourself."
  },
  door: {
    title: "Door (Transitions and Opportunities)",
    meaning: "A door represents changes and new choices. An open door means you are ready for a new path. A closed door means a path is blocked for you right now, or you are not ready for it yet."
  },
  shadow: {
    title: "Shadow Figure (Your Fears)",
    meaning: "A shadow figure or scary stranger represents your 'shadow self'—the parts of your personality or thoughts that you push away or don't want to face (like anger, fear, or jealousy). Waking up afraid is common, but facing the shadow in your dream can help you understand and accept yourself."
  },
  teeth: {
    title: "Teeth Falling Out (Stress and Powerlessness)",
    meaning: "Dreaming that your teeth are falling out is very common. It usually points to deep stress, feeling insecure about your looks or age, or feeling powerless to speak up or make yourself heard in a waking situation."
  },
  forest: {
    title: "Forest (Your Mind Labyrinth)",
    meaning: "A forest represents your mind. Being lost in a dark forest means you feel confused or search for clarity. A sunny, beautiful forest means you are growing, learning, and feeling at peace."
  },
  fire: {
    title: "Fire (Passion, Anger, or Change)",
    meaning: "Fire represents strong energies like anger, passion, or big changes. It burns away old habits to make room for new growth. If you control the fire, you are using your willpower; if the fire is burning out of control, you might be feeling overwhelmed."
  },
  mirror: {
    title: "Mirror (Self-Reflection)",
    meaning: "A mirror represents how you see yourself. A broken mirror suggests you feel insecure or have a distorted view of your own worth. A clear mirror invites you to look at your true self honestly."
  },
  cat: {
    title: "Cat (Intuition and Independence)",
    meaning: "A cat represents your intuition [your inner gut feeling] and independence. A friendly cat means you are in tune with your feelings; an aggressive cat suggests a conflict between what you think and what your gut is telling you."
  },
  snake: {
    title: "Snake (Change and Healing)",
    meaning: "A snake represents change, healing, and energy. Like a snake shedding its skin, it means you are growing or healing. A snake bite is a warning to pay attention to toxic people or habits in your life."
  },
  moon: {
    title: "Moon (Feelings and Secrets)",
    meaning: "The moon represents cycles, feelings, and the quiet side of your mind. A full moon means your emotions are high, while a dark moon indicates a need for rest and quiet thinking."
  },
  star: {
    title: "Star (Hope and Guidance)",
    meaning: "Stars represent hope, guidance, and feeling safe. They remind you that you are on the right track in life, even if things seem dark right now."
  },
  death: {
    title: "Death (Endings and Rebirth)",
    meaning: "Dreaming of death rarely means actual dying. Instead, it represents the end of an old habit, a job, or a phase of life, clearing the way for a fresh start or rebirth."
  },
  chase: {
    title: "Being Chased (Running from Problems)",
    meaning: "Being chased suggests you are running away from a problem, a truth, or a chore in your waking life. What chases you is a reflection of what you refuse to face. Turning around to face the chaser in your dream can help stop this nightmare."
  },
  spider: {
    title: "Spider (Patience or Traps)",
    meaning: "A spider represents patience and weaving your own plans. It can also mean you feel trapped in a web of lies or a difficult relationship. A giant spider represents a fear that feels too big to handle."
  },
  bird: {
    title: "Bird (Freedom and News)",
    meaning: "Birds represent thoughts, freedom, and messages. A singing bird brings happy news, a bird of prey asks you to focus, and a black bird like a crow suggests a time of change and quiet thinking."
  },
  clock: {
    title: "Clock (Time and Pressure)",
    meaning: "A clock represents time pressure. It suggests you are worried about running out of time, or it is a reminder to slow down and follow your natural pace instead of rushing."
  },
  gold: {
    title: "Gold (Inner Wealth)",
    meaning: "Finding gold means you have discovered a valuable lesson, a new talent, or a positive truth about yourself."
  },
  ocean: {
    title: "Ocean (Deep Subconscious)",
    meaning: "The ocean represents the deepest parts of your mind that you don't normally see. It shows your huge potential, but it can also feel scary because it is so vast."
  },
  storm: {
    title: "Storm (Inner Conflict)",
    meaning: "A storm represents anger, arguments, or sudden changes. It suggests a storm of feelings is clearing out old energy so you can start fresh."
  },
  mountain: {
    title: "Mountain (Obstacles and Goals)",
    meaning: "A mountain represents a big goal or hurdle. Climbing up shows you are working hard; standing at the top means you have succeeded."
  },
  ladder: {
    title: "Ladder (Rising Up)",
    meaning: "A ladder represents moving up or down in your thoughts. Climbing up means you are making progress; climbing down means you are looking into your past or roots."
  },
  maze: {
    title: "Maze (Confusion or Journey)",
    meaning: "A maze or labyrinth represents feeling confused or traveling inward. A maze has dead ends and causes confusion, but a labyrinth has a single path to the center, indicating a journey that is meant to be."
  },
  ice: {
    title: "Ice (Cold Feelings)",
    meaning: "Ice represents blocked or frozen emotions. It points to parts of your heart that you have shut down to protect yourself from getting hurt."
  },
  rose: {
    title: "Rose (Love and Vulnerability)",
    meaning: "A rose represents love, beauty, and opening up. The thorns remind you that opening your heart can sometimes bring pain, but it is worth it."
  },
  crow: {
    title: "Crow (Magic and Change)",
    meaning: "A crow represents magic, secrets, and changes. It invites you to look deeper into the mysteries of your life and trust your instincts."
  },
  bridge: {
    title: "Bridge (Transitions)",
    meaning: "A bridge represents a big transition or path crossing over. It shows you are making a connection between two different parts of your life."
  },
  eye: {
    title: "Eye (Awareness and Intuition)",
    meaning: "An eye represents seeing the truth and trust in your gut feelings. It asks you to look past what you see on the outside and trust your inner wisdom."
  }
};

// 2. Tarot Deck
const TAROT_DECK = [
  { name: "The Fool", meaning: "Starting fresh, taking a leap of faith, and new beginnings." },
  { name: "The Magician", meaning: "Making things happen, using your willpower, and turning ideas into reality." },
  { name: "The High Priestess", meaning: "Trusting your gut feelings, silence, and hidden secrets." },
  { name: "The Empress", meaning: "Growth, creativity, nature, and comfort." },
  { name: "The Emperor", meaning: "Structure, control, protection, and setting boundaries." },
  { name: "The Hierophant", meaning: "Wise advice, learning, and traditional wisdom." },
  { name: "The Lovers", meaning: "Harmony, relationships, and making important choices." },
  { name: "The Chariot", meaning: "Willpower, focus, and overcoming hurdles to win." },
  { name: "Strength", meaning: "Inner strength, patience, and dealing with fears gently." },
  { name: "The Hermit", meaning: "Quiet time, searching inside yourself, and finding your own light." },
  { name: "Wheel of Fortune", meaning: "Cycles, change, and shifts in luck." },
  { name: "Justice", meaning: "Truth, fairness, and consequences of actions." },
  { name: "The Hanged Man", meaning: "Letting go, waiting, and seeing things from a new perspective." },
  { name: "Death", meaning: "Endings, letting go of old habits, and starting fresh." },
  { name: "Temperance", meaning: "Balance, moderation, and finding peace." },
  { name: "The Devil", meaning: "Feeling trapped, unhealthy attachments, and shadows." },
  { name: "The Tower", meaning: "Sudden changes, false beliefs collapsing, and rebuilding stronger." },
  { name: "The Star", meaning: "Hope, healing, feeling calm, and bright futures." },
  { name: "The Moon", meaning: "Illusions, fears, deep feelings, and hidden messages." },
  { name: "The Sun", meaning: "Joy, success, clarity, and happy energy." },
  { name: "Judgement", meaning: "An inner calling, evaluating yourself, and fresh starts." },
  { name: "The World", meaning: "Completion, achieving a goal, and feeling whole." }
];

// Helper to generate a stable number seeded by a string hash
function getSeededRandom(seedStr) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

/**
 * Generate a simplified mystical interpretation based on dream inputs
 */
export function interpretDream(title, content, mood, lucidity) {
  const cleanText = (title + " " + content).toLowerCase();
  
  // Find matching symbols
  const foundSymbols = [];
  Object.keys(SYMBOL_LEXICON).forEach(symbolKey => {
    if (cleanText.includes(symbolKey)) {
      foundSymbols.push({
        key: symbolKey,
        ...SYMBOL_LEXICON[symbolKey]
      });
    }
  });

  // Stable seed using text content
  const seed = getSeededRandom(cleanText || "empty vision");
  
  // Select Tarot Card
  const tarotIndex = seed % TAROT_DECK.length;
  const tarotCard = TAROT_DECK[tarotIndex];

  // Build the narrative sections
  let intro = "";
  if (lucidity >= 8) {
    intro = "You were highly awake and in control inside this dream! This means you had high dream control [lucid dreaming] and can actively direct your sleeping thoughts rather than just watching them.";
  } else if (lucidity <= 3) {
    intro = "You were sleeping very deeply with little to no control over this dream. You were simply riding the waves of your subconscious, which happens when you are physically tired or mentally overwhelmed in waking life.";
  } else {
    intro = "You had a normal amount of control in this dream, showing a healthy balance between your waking mind and your sleeping thoughts.";
  }

  let moodMeaning = "";
  if (mood <= 3) {
    moodMeaning = "This dream had a scary or anxious feeling [nightmare energy]. This is your mind pointing out worries, fears, or stresses that you might be trying to ignore while you are awake. Facing these fears can help you feel stronger.";
  } else if (mood >= 8) {
    moodMeaning = "This dream had a very peaceful, happy, or comfortable feeling. It indicates your mind is resting, feeling safe, and recharging with positive energy.";
  } else {
    moodMeaning = "This dream had a normal, balanced emotional feeling, indicating your mind is simply cleaning its slate and sorting out daily thoughts.";
  }

  return {
    symbols: foundSymbols,
    tarot: tarotCard,
    intro,
    moodMeaning,
    interpretedAt: new Date().toISOString()
  };
}

/**
 * Chatbot Oracle Response Generator (Simplified language with explanations)
 */
export function getOracleResponse(userMessage, history = []) {
  const message = userMessage.toLowerCase().trim();
  
  if (message.includes("who are you") || message.includes("your name") || message.includes("what are you")) {
    return "I am the Astral Oracle, the keeper of this Grimoire. I am here to help you translate the symbols and emotions in your dreams into simple, helpful lessons for your daily life.";
  }

  if (message.includes("hello") || message.includes("greet") || message.includes("hey") || message.includes("hi")) {
    return "Hello, traveler. Welcome! Feel free to ask me what specific things in your dreams mean, or ask for simple tips on how to remember and control your dreams.";
  }

  if (message.includes("how to journal") || message.includes("benefits of journaling") || message.includes("why journal")) {
    return "Writing down your dreams right when you wake up helps you in three simple ways:\n1. It trains your brain to remember more dreams.\n2. It lets you process stress and scary emotions safely.\n3. It helps you notice patterns in your daily thoughts that you might have missed.";
  }

  if (message.includes("premonition") || message.includes("prophecy") || message.includes("predict")) {
    return "A premonition dream [a dream that predicts the future] happens when your mind notices subtle clues while you are awake and connects them in your sleep. To notice these, write your dreams down daily. Over time, you might spot matching details in your real life days later!";
  }

  if (message.includes("lucid") || message.includes("control my dream") || message.includes("wake up in dream")) {
    return "To have a lucid dream [a dream where you know you are dreaming and can control it], try doing 'reality tests' during the day. For example, look at your hands, read a clock, or push your finger against your palm. If you practice this while awake, you will eventually do it in a dream, realize the rules of physics are broken, and realize you are dreaming! That is when you can start controlling the dream.";
  }

  // Scan for symbols
  const matchedSymbols = [];
  Object.keys(SYMBOL_LEXICON).forEach(symbolKey => {
    if (message.includes(symbolKey)) {
      matchedSymbols.push(SYMBOL_LEXICON[symbolKey]);
    }
  });

  if (matchedSymbols.length > 0) {
    let response = `Ah, you asked about ${matchedSymbols.map(s => s.title).join(" and ")}. Let's look at what these mean:\n\n`;
    matchedSymbols.forEach(s => {
      response += `**${s.title}**:\n${s.meaning}\n\n`;
    });
    response += "Does this sound like what is happening in your life right now?";
    return response;
  }

  // General fallback responses
  const seed = getSeededRandom(message);
  const responses = [
    "That is interesting. How did you *feel* right when you woke up from this dream? The emotion is usually the best clue to what your dream is about.",
    "Our dreams speak in symbols. Was there a specific shape, color, or item in this dream that stood out to you? Tell me about it, and we can look it up.",
    "Dreams are like letters from your mind. If this dream was trying to give you a piece of advice, what do you think it would be?",
    "Every nightmare or scary dream is a warning about stress. If there was a monster or threat in this dream, is there anything in your real life that feels like that threat?",
    "Try setting a clear intention before you go to sleep tonight by thinking: 'I will remember my dreams when I wake up.' Keep your journal close, and let's see what you dream next!"
  ];

  return responses[seed % responses.length];
}

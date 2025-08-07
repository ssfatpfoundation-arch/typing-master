// Structured typing curriculum with 10 essential lessons
export interface Lesson {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  targetKeys: string[];
  texts: string[];
  minWPM: number;
  minAccuracy: number;
  stars: number;
  badge?: string;
}

export const lessons: Lesson[] = [
  {
    id: "lesson-1",
    title: "Home Row Basics",
    description: "Master the foundation: ASDF and JKL;",
    difficulty: "beginner",
    targetKeys: ["a", "s", "d", "f", "j", "k", "l", ";"],
    texts: [
      "asdf jkl; asdf jkl; asdf jkl;",
      "fff jjj fff jjj aaa ;;; aaa ;;;",
      "ask lad ask lad fall fall",
      "sad fall ask dad ask fall",
      "a sad dad; a sad lad; fall falls",
    ],
    minWPM: 15,
    minAccuracy: 85,
    stars: 0,
    badge: "Home Row Hero",
  },
  {
    id: "lesson-2",
    title: "Top Row Introduction",
    description: "Add QWER and YUIO to your skills",
    difficulty: "beginner",
    targetKeys: ["q", "w", "e", "r", "y", "u", "i", "o"],
    texts: [
      "qwer yuio qwer yuio qwer yuio",
      "red air red air our our your your",
      "we are we are you are you are",
      "word ford word ford wire wire",
      "our dear friend will see you",
    ],
    minWPM: 20,
    minAccuracy: 85,
    stars: 0,
    badge: "Top Row Master",
  },
  {
    id: "lesson-3",
    title: "Bottom Row Power",
    description: "Complete the alphabet with ZXCV and BNM",
    difficulty: "beginner",
    targetKeys: ["z", "x", "c", "v", "b", "n", "m"],
    texts: [
      "zxcv bnm zxcv bnm zxcv bnm",
      "can van can van man ban man ban",
      "come move come move back back",
      "voice choice voice choice name name",
      "zinc exam cove band name move",
    ],
    minWPM: 25,
    minAccuracy: 85,
    stars: 0,
    badge: "Bottom Row Warrior",
  },
  {
    id: "lesson-4",
    title: "Capital Letters",
    description: "Master the Shift key for uppercase",
    difficulty: "intermediate",
    targetKeys: ["Shift"],
    texts: [
      "The Quick Brown Fox Jumps Over",
      "New York London Paris Tokyo Rome",
      "JavaScript React TypeScript HTML",
      "Monday Tuesday Wednesday Thursday",
      "Apple Google Microsoft Amazon Meta",
    ],
    minWPM: 30,
    minAccuracy: 88,
    stars: 0,
    badge: "Shift Master",
  },
  {
    id: "lesson-5",
    title: "Numbers Row",
    description: "Add numbers 1-0 to your typing arsenal",
    difficulty: "intermediate",
    targetKeys: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    texts: [
      "123 456 789 0 123 456 789 0",
      "Room 101, Floor 25, Building 7",
      "Call 555-0123 or visit 42 Main St",
      "Year 2024, January 15, 3:30 PM",
      "Order #12345 costs $67.89 plus tax",
    ],
    minWPM: 35,
    minAccuracy: 88,
    stars: 0,
    badge: "Number Ninja",
  },
  {
    id: "lesson-6",
    title: "Basic Punctuation",
    description: "Essential punctuation marks",
    difficulty: "intermediate",
    targetKeys: [".", ",", "?", "!", ":", ";"],
    texts: [
      "Hello, world! How are you? Fine.",
      "Yes, no, maybe. Are you sure?",
      "Time: 3:30 PM; Date: March 15th.",
      "Stop! Wait, listen: do you hear that?",
      "First, second, third; finally, done!",
    ],
    minWPM: 35,
    minAccuracy: 90,
    stars: 0,
    badge: "Punctuation Pro",
  },
  {
    id: "lesson-7",
    title: "Common Words",
    description: "Practice the most frequently used words",
    difficulty: "intermediate",
    targetKeys: [],
    texts: [
      "the and or but not this that with",
      "have been will would could should",
      "there their they them these those",
      "which what when where why how who",
      "about after before during through",
    ],
    minWPM: 40,
    minAccuracy: 90,
    stars: 0,
    badge: "Word Wizard",
  },
  {
    id: "lesson-8",
    title: "Symbol Challenge",
    description: "Master special characters and symbols",
    difficulty: "advanced",
    targetKeys: ["@", "#", "$", "%", "&", "*", "(", ")", "-", "+"],
    texts: [
      "Email: user@domain.com (#1 choice)",
      "Price: $99.99 (20% off) - Save money!",
      "Code: *args, **kwargs & parameters",
      "Math: 50% + 25% = 75% (correct)",
      "Tags: #coding #web #development @me",
    ],
    minWPM: 40,
    minAccuracy: 90,
    stars: 0,
    badge: "Symbol Slayer",
  },
  {
    id: "lesson-9",
    title: "Speed Building",
    description: "Build typing speed with flowing text",
    difficulty: "advanced",
    targetKeys: [],
    texts: [
      "The quick brown fox jumps over the lazy dog every morning.",
      "Technology advances rapidly in our modern digital world today.",
      "Practice makes perfect when developing any new skill or habit.",
      "Efficient typing saves time and increases productivity significantly.",
      "Consistent daily practice leads to remarkable improvement over time.",
    ],
    minWPM: 50,
    minAccuracy: 92,
    stars: 0,
    badge: "Speed Demon",
  },
  {
    id: "lesson-10",
    title: "Master Challenge",
    description: "The ultimate typing test",
    difficulty: "advanced",
    targetKeys: [],
    texts: [
      "In a world where digital communication dominates every aspect of our daily lives, the ability to type quickly and accurately has become an essential skill for success in both personal and professional endeavors.",
      "Software development requires precise typing skills to write clean, maintainable code efficiently. Every keystroke matters when building applications that millions of users will interact with across different platforms.",
      "The art of touch typing transforms the keyboard into an extension of your thoughts, allowing ideas to flow seamlessly from mind to screen without the barrier of hunting and pecking for individual keys.",
      "Mastering typing is not just about speed; it is about developing muscle memory, maintaining accuracy under pressure, and building the confidence to express complex ideas through rapid digital communication.",
      "Congratulations on reaching this advanced level! Your dedication to improving your typing skills will serve you well in all future endeavors requiring digital literacy and efficient communication.",
    ],
    minWPM: 60,
    minAccuracy: 95,
    stars: 0,
    badge: "Typing Master",
  },
];

export const getLessonById = (id: string): Lesson | undefined => {
  return lessons.find((lesson) => lesson.id === id);
};

export const getNextLesson = (currentLessonId: string): Lesson | undefined => {
  const currentIndex = lessons.findIndex(
    (lesson) => lesson.id === currentLessonId
  );
  return currentIndex !== -1 && currentIndex < lessons.length - 1
    ? lessons[currentIndex + 1]
    : undefined;
};

// Optional: Add finger positioning guidance for the lesson interface
export const getFingerPositionGuide = (lessonId: string) => {
  const guides = {
    "lesson-3": {
      z: { finger: "Left pinky", homeKey: "A" },
      x: { finger: "Left ring finger", homeKey: "S" },
      c: { finger: "Left middle finger", homeKey: "D" },
      v: { finger: "Left index finger", homeKey: "F" },
      b: { finger: "Right index finger", homeKey: "J" },
      n: { finger: "Right index finger", homeKey: "J" },
      m: { finger: "Right middle finger", homeKey: "K" },
    },
  };

  return guides[lessonId] || null;
};

// Add lesson-specific tips
export const getLessonTips = (lessonId: string) => {
  const tips = {
    "lesson-3": [
      "Keep your wrists straight and relaxed",
      "Curve your fingers naturally over the keys",
      "Always return to home row position between reaches",
      "Use the correct finger for each key - don't hunt and peck",
      "Focus on accuracy first, speed will come naturally",
    ],
  };

  return tips[lessonId] || [];
};

export const getUserProgress = (userStats: any) => {
  const completedLessons = lessons.filter((lesson) => {
    const lessonStats = userStats.lessons?.[lesson.id];
    return (
      lessonStats &&
      lessonStats.bestWPM >= lesson.minWPM &&
      lessonStats.bestAccuracy >= lesson.minAccuracy
    );
  });

  return {
    completed: completedLessons.length,
    total: lessons.length,
    percentage: (completedLessons.length / lessons.length) * 100,
  };
};

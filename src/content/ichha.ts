export interface IchhaImages {
  stageWide: string;
  stageTall: string;
  curtain: string;
  directorPortrait: string;
  stills: string[];
  stillAlts: string[];
  worlds: string[];
  worldAlts: string[];
  galleries: Record<string, ImageGallerySlide[]>;
  slideIntervalSeconds: number;
}

export interface ImageGallerySlide {
  url: string;
}

export interface Episode {
  id: string;
  no: string;
  title: string;
  tag: string;
  paragraphs: string[];
}

export interface CharacterParagraph {
  label?: string;
  text: string;
}

export interface CharacterProfile {
  name: string;
  meta: string;
  paragraphs: CharacterParagraph[];
}

export interface CharacterGroup {
  eyebrow: string;
  title: string;
  desc: string;
  profiles: CharacterProfile[];
}

export interface IchhaContent {
  intro: {
    skip: string;
    kicker: string;
    pill: string;
    question: string;
    sub: string;
    followUps: {
      afterYes: { question: string; sub: string };
      afterNo: { question: string; sub: string };
      proceed: { question: string; sub: string };
    };
    outcomes: {
      begin: string;
      beginSub: string;
      noGoingBack: string;
      noGoingBackSub: string;
    };
    change: string;
  };
  hero: {
    kicker: string;
    leads: string[];
    pill: string;
    scroll: string;
    mark: string;
  };
  series: {
    eyebrow: string;
    title: string[];
    intro: string;
    paragraphs: string[];
    stories: { no: string; name: string; line: string }[];
  };
  episodic: {
    eyebrow: string;
    title: string[];
    intro: string;
    part1: { pill: string; title: string; lead: string };
    episodes: Episode[];
    gate1: {
      kicker: string;
      title: string[];
      note: string | null;
      button: string;
    };
    part2: {
      eyebrow: string;
      title: string[];
      intro: string;
      pages: { pill: string; lead: string }[];
      pill?: string;
      lead?: string;
      small?: string | null;
    };
    gate2: {
      kicker: string;
      title: string[];
      note: string | null;
      button: string;
    };
    part3: {
      eyebrow: string;
      title: string[];
      intro: string;
      pill: string;
      lead: string;
      small: string | null;
    };
  };
  characters: {
    eyebrow: string;
    title: string[];
    intro: string;
    family: {
      eyebrow: string;
      title: string;
      childrenNote: string;
      note: string;
    };
    groups: CharacterGroup[];
  };
  mood: {
    eyebrow: string;
    title: string[];
    intro: string;
    worlds: {
      pill: string;
      title: string[];
      text: string;
    }[];
  };
  technical: {
    eyebrow: string;
    title: string[];
    intro: string;
    paragraphs: string[];
    steps: { no: string; name: string; text: string }[];
  };
  directorNotes: {
    eyebrow: string;
    title: string[];
    intro: string;
    contacts: {
      type: "phone" | "instagram" | "email" | "swa-id" | "script-reference" | "custom";
      label: string;
      value: string;
    }[];
    note: { title: string; text: string };
    paragraphs: string[];
  };
  director: {
    eyebrow: string;
    title: string[];
    intro: string;
    blocks: { eyebrow: string; title: string; text: string }[];
  };
  tribute: {
    title: string;
    quote: string;
    attribution: string;
    text: string;
  };
  ending: {
    kicker: string;
    lead: string;
    closingLine: string;
    button: string;
  };
  menuKicker: string;
  episodesKicker: string;
  answers: {
    label: string;
    yes: { title: string; text: string };
    no: { title: string; text: string };
    enter: string;
    yesLabel: string;
    noLabel: string;
  };
  nav: { id: string; label: string; no: string }[];
}

export interface IchhaSiteData extends IchhaContent {
  images: IchhaImages;
}

/* Story content carried over word-for-word from the original ICHHA pitch site. Do not paraphrase. */
export const ichha: IchhaContent = {
  intro: {
    skip: "SKIP INTRO ↗",
    kicker: "Before you enter",
    pill: "A question about life",
    question: "Are you satisfied with the life you are living?",
    sub: "Take a moment before answering. There is no right or wrong response.",
    followUps: {
      afterYes: {
        question: "Would you like to relive an instance of your life?",
        sub: "Like a game?",
      },
      afterNo: {
        question: "Would you like to live a life differently?",
        sub: "With no restrictions of any kind?",
      },
      proceed: {
        question: "Would you like to proceed,",
        sub: "even if it costs you a fraction of your remaining lifespan?",
      },
    },
    outcomes: {
      begin: "THEN LET US BEGIN.",
      beginSub: "You have chosen to proceed.",
      noGoingBack: "NO GOING BACK.",
      noGoingBackSub: "You have already entered the game.",
    },
    change: "← CHANGE ANSWER",
  },
  hero: {
    kicker: "An experience beyond imagination",
    leads: [
      "What if you could experience anything you desired?",
      "A game that turns imagination into experience. A world shaped around what you wish to live.",
    ],
    pill: "The experience-based game",
    scroll: "Scroll to enter the world ↓",
    mark: "THE GAME BEGINS",
  },
  series: {
    eyebrow: "",
    title: ["THE", "SERIES"],
    intro:
      "Four lives. Four individual stories. One experience that gradually brings their worlds closer.",
    paragraphs: [
      "ICHHA follows an anthology of four stories centred on four different people, each living through a life shaped by personal circumstances, desires and dissatisfaction. At first, their stories unfold as individual arcs. Each person encounters the game and enters an experience of their own.",
      "ICHHA is an experience-based game that allows a player to enter a world shaped by what they imagine and desire. Before receiving that experience, however, the player must compete in a mini-game selected by the system. The game uses time rather than monetary payment as its currency: a fifteen-minute game session promises fifteen hours of experience within the game.",
      "As the game progresses through levels, the player gains greater control over the experience. What begins as four separate journeys gradually starts drawing the characters into one another's worlds.",
      "The first season explores the characters, their backstories, personalities and the circumstances that lead each of them towards ICHHA. Their stories begin independently; their worlds start intersecting as the game levels up.",
    ],
    stories: [
      {
        no: "01",
        name: "Kamal & Janu",
        line: "Love, loss and the desire to meet again.",
      },
      {
        no: "02",
        name: "Papaiah",
        line: "An old man's quiet life disrupted by a sudden health crisis.",
      },
      {
        no: "03",
        name: "Charitha",
        line: "A young woman caught between her own aspirations and expectations placed on her.",
      },
      {
        no: "04",
        name: "Thrinadh & Dharani",
        line: "A marriage shaped by control, fear and resentment.",
      },
    ],
  },
  episodic: {
    eyebrow: "",
    title: ["STORIES"],
    intro:
      "The first journey follows Kamal. Seven episodes form Part 1. The next parts remain out of view until the visitor reaches and chooses to enter them.",
    part1: {
      pill: "Season 1 · Demo",
      title: "PART 1 — KAMAL",
      lead: "A man who believes he has built a secure life loses the person at the centre of it. His encounter with ICHHA offers him something he cannot find in the world outside.",
    },
    episodes: [
      {
        id: "ep1",
        no: "Episode 01",
        title: "All Is Well",
        tag: "Kamal & Janu",
        paragraphs: [
          "At twenty-seven, Kamal is living a life he could never have imagined during his difficult childhood. Coming from a small town and a troubled financial and family background, he spent much of his formative years in residential schools, college hostels and boys' hostels in Hyderabad. Against those odds, he has built a life of his own. He has a financially stable job, excels at what he does and enjoys considerable control over his work.",
          "More importantly, he lives with Janu, the woman he loves, who loves him just as deeply. Together they share a comfortable, independent life and look forward to a future together. For Kamal, everything seems to have fallen into place.",
          "One day, while visiting a shopping mall, Kamal and Janu come across an ICHHA game booth. Though surrounded by the bustle of the mall, the booth feels strangely isolated and spooky, attracting little attention from passersby. Amid that indifference, the couple share a romantic moment of their own, unaware of the significance the encounter might hold.",
          "The very next day, Kamal's world collapses when Janu dies in an unforeseen accident right in front of him. The loss leaves him in deep shock. When Janu is cremated before his eyes, he cannot even bring himself to cry. His mind becomes trapped in a single memory: Janu's smile in the moments before her death. It follows him into sleep and greets him when he wakes.",
        ],
      },
      {
        id: "ep2",
        no: "Episode 02",
        title: "The First Voice",
        tag: "Kamal & Gayathri",
        paragraphs: [
          "Days pass, but Kamal remains trapped in his grief. He lives like a decaying body, barely responding to anything around him. His friends try everything they can to bring him back to normal life, but their efforts yield little result.",
          "Eventually, his childhood friend Gayathri comes to his rescue. Having known Kamal for more than a decade, she understands him in ways others cannot. She becomes the first person who manages to make him speak. A simple conversation finally breaks through the walls he has built around his pain. As she listens and holds him close, Kamal breaks down and cries in her arms, releasing the grief he has kept inside.",
          "Gayathri has feelings for Kamal that go beyond friendship, but chooses not to express them while he is vulnerable. Instead, she stays by his side as the closest friend he needs. Using their familiarity and playful nature, she sometimes blackmails him into doing simple things: stepping outside, trimming his overgrown hair or going out for coffee.",
          "With her birthday approaching, Gayathri plans to go shopping and asks Kamal to accompany her. He initially refuses, reluctant to leave home, but eventually agrees—not because he wants to go out, but because he wants to see her smile. She takes him to the same mall where he spent his last moments with Janu.",
        ],
      },
      {
        id: "ep3",
        no: "Episode 03",
        title: "The Booth",
        tag: "The first game",
        paragraphs: [
          "When Kamal sees the ICHHA booth again, he remembers the romantic moment he and Janu shared there. While Gayathri waits in the billing queue, he tells her he needs a little time and walks towards the booth.",
          "He steps inside the isolated, dimly lit space. It is simple, furnished with a comfortable chair and minimal lighting. A voice begins speaking to him, attempting to initiate a conversation, but Kamal ignores it. He has not come there to play a game. He only wants to revisit his memories of Janu.",
          "Sitting in the chair, he recalls everything that happened between them in that very place. Overwhelmed, he breaks down and cries. The voice continues prompting him to start. Irritated by its persistence, Kamal finally shouts at it to begin.",
          "The game's default voice asks why he is dissatisfied with his life and what he wants most. Kamal answers in a continuous flow, speaking about the emptiness left by Janu. When asked what he desires above everything else, he says he wants to meet Janu one last time, hold her and spend time with her again. The voice assures him this is possible.",
          "It instructs him to repeat a mantra serving as an agreement to participate for fifteen minutes. Kamal repeats it. The booth begins shaking violently, and a small box drops from above. Inside is a tiny, petal-like substance. The voice instructs him to consume it completely. Immediately, a timer begins counting down both inside and outside the booth. Before he can understand what is happening, Kamal loses consciousness and collapses.",
          "Outside, Gayathri comes out of the billing queue and looks for him. She tries to pull aside the curtain serving as the booth's entrance, but it has become rigid. The voice tells her she must wait until the timer reaches zero. With no other option, she waits, scrolling through Instagram Reels until she encounters an advertisement for the same ICHHA booth. Irritated, she reports it. The timer reaches zero. Kamal emerges in tears. Gayathri approaches him, and he hugs her tightly, smiling through happy tears and shouting aloud with joy. She has no idea what happened inside.",
        ],
      },
      {
        id: "ep4",
        no: "Episode 04",
        title: "Fifteen Minutes",
        tag: "The reveal begins",
        paragraphs: [
          "The story cuts to that night, when Gayathri's birthday party is taking place. Their friends gossip about how much Kamal has changed since that morning. They ask Gayathri what happened, but she has no idea either.",
          "Later, when Kamal and Gayathri are alone, she tells him that seeing him smile again gives her satisfaction. Perhaps because of the drinks she has had or the high she is in, Gayathri blurts out her feelings for him. Kamal laughs and brushes off her confession. He tells her that he genuinely loves her, but only as a friend, not as a partner. Janu is the only person he considers his partner.",
          "Gayathri questions how he could have changed so much in just fifteen minutes. Kamal then tells her what happened inside the booth.",
          "The story cuts to Kamal entering a different space after losing consciousness. The entire world appears blurry and frozen in time. The only thing moving is a digital timer counting backwards from fifteen hours. The same chair from the booth is present, with a small stool and another chair opposite it.",
          "A man enters and sits facing Kamal. His voice matches the game's default voice. He introduces himself as a guide to this world and explains that the setup is a mini-game Kamal must play and win. Only after winning will he receive his desired experience. The guide proposes a best-of-five match. As the first game begins, Kamal realises the guide's skill and his confidence in winning begins to disappear.",
        ],
      },
      {
        id: "ep5",
        no: "Episode 05",
        title: "The Rules of the World",
        tag: "The mini-game",
        paragraphs: [
          "As they continue playing, Kamal becomes afraid of losing. When he loses the second game as well, he loses hope. During the third game, the guide begins asking questions about Kamal, his life and his family. As Kamal explains why he dislikes staying with them and why he has no proper relationship with them, the audience is introduced to each family member through close-ups and push-in camera movements.",
          "As the game proceeds, Kamal notices a flaw. He realises he has some control over the world he is in and can manipulate elements within it. Once he understands this, he uses that capability to win the next three games by cheating. The guide does not question it. Kamal defeats him with a score of 3–2. The match, however, takes nearly two hours.",
          "The guide congratulates Kamal and disappears into the blurry, frozen world. Gradually, the world begins to breathe again and the frozen effect disappears. Kamal realises he is in a park directly opposite the apartment where he used to live with Janu.",
          "Everything feels normal, though fewer and fewer people are around. He walks towards his apartment on the tenth floor. When he reaches the room, the door is locked. The spare key is where he usually keeps it, on the shoe rack. He inserts it into the lock, but before he can turn it, the key begins turning by itself, as though someone is unlocking the door from the other side. The door opens, and Janu jumps onto him, hugging him. Kamal pushes her away before seeing her face. When he finally looks at her, he freezes in complete shock.",
        ],
      },
      {
        id: "ep6",
        no: "Episode 06",
        title: "The Experience",
        tag: "Janu",
        paragraphs: [
          "Kamal remains in shock. Janu asks what has happened and why he seems so tense. He thinks about asking her about her death, but decides against it. She hugs him again, this time gently. Kamal observes the hug, trying to process what he feels. Everything in the room seems completely normal. He pinches and slaps himself. He feels pain, smells things, senses touch and feels the warmth of Janu's body whenever she touches him.",
          "The experience feels unbelievable, but he slowly begins to accept it. She feels real. When that realisation sinks in, Kamal hugs her tightly and breaks down in tears. Janu finds his behaviour strange but comforts him. He smiles, kisses her and tells her how much he loves her. They spend the rest of their time together until the timer approaches zero. Janu falls asleep peacefully, and Kamal falls asleep too.",
          "The timer reaches zero, bringing the story back to Kamal and Gayathri, surrounded by their friends. Kamal finishes narrating what happened inside the booth. His friends initially listen seriously, but one eventually breaks into laughter and the others join in. Kamal laughs along too.",
          "Gayathri says he must have consumed some kind of drug inside the booth. She reminds him that she was waiting outside and that he was inside for only fifteen minutes. How could everything he described have happened in such a short time? Kamal tries to argue, but the conversation turns serious when Gayathri reminds him that Janu is dead and asks what the point of such an experience is if he cannot bring her back.",
          "Her words bring Kamal back to reality. He begins to question whether the experience was only a dream and drinks excessively until he passes out. The next morning, he remembers everything and still believes it happened, even though he cannot prove it. He later tells Gayathri he is not crazy and that the experience was real. She responds, unconvinced, “Okay, okay.”",
          "Suddenly, as the clock strikes 2:00 PM, Kamal suffers an intense attack. He experiences extreme pain, has convulsions and coughs up blood. Just as suddenly, everything returns to normal. Gayathri is terrified and rushes him to the hospital. The episode ends.",
        ],
      },
      {
        id: "ep7",
        no: "Episode 07",
        title: "To Be Added",
        tag: "Awaiting story material",
        paragraphs: [
          "Episode 7 has its own place in the Part 1 structure. Its synopsis has not yet been provided in the available story documents, so this space is deliberately reserved for your version.",
        ],
      },
    ],
    gate1: {
      kicker: "End of Part 1",
      title: ["THE STORY", "DOESN'T END HERE."],
      note: "Continue when you're ready to enter the next part of ICHHA.",
      button: "ENTER PART 2 ↗",
    },
    part2: {
      eyebrow: "Part 2",
      title: ["CHARITHA", "×", "PAPAIAH"],
      intro:
        "Part 2 follows Charitha and Papaiah through their separate stories.",
      pages: [
        {
          pill: "Part 2 · Charitha",
          lead: "Charitha's story synopsis will be added from your story material.",
        },
        {
          pill: "Part 2 · Papaiah",
          lead: "Papaiah's story synopsis will be added from your story material.",
        },
      ],
    },
    gate2: {
      kicker: "End of Part 2",
      title: ["THE NEXT", "CHAPTER AWAITS."],
      note: null,
      button: "ENTER PART 3 ↗",
    },
    part3: {
      eyebrow: "Part 3",
      title: ["THE", "PARENTS"],
      intro:
        "A shorter, more mysterious chapter centred on Thrinadh and Dharani.",
      pill: "Part 3 · Short synopsis / cliffhanger",
      lead: "The story turns towards the parents, Thrinadh and Dharani. Their chapter will be presented as a brief narrative that builds towards the cliffhanger. The precise summary and reveal are intentionally left open for your input.",
      small: null,
    },
  },
  characters: {
    eyebrow: "",
    title: ["THE", "PEOPLE"],
    intro:
      "Four lives connected by family, circumstance and the game. Open each name to explore the character.",
    family: {
      eyebrow: "Family connection",
      title: "THE FAMILY",
      childrenNote: "— children of Thrinadh & Dharani",
      note: "Papaiah is Thrinadh's father and the children's grandfather. Kamal and Charitha are siblings. Janu is Kamal's partner.",
    },
    groups: [
      {
        eyebrow: "Family group 01",
        title: "KAMAL & JANU",
        desc: "A young couple who have built an independent life together, balancing work, love and the future they imagine for themselves.",
        profiles: [
          {
            name: "KAMAL",
            meta: "27 · Hyderabad",
            paragraphs: [
              {
                text: "Kamal comes from a small town and a difficult financial and family background. He spent much of his early life in residential schools and hostels before building a financially secure life in Hyderabad. At twenty-seven, he has a stable job, strong skills and control over his work. He lives with Janu, the woman he deeply loves.",
              },
              {
                text: "His sense of security is shattered by Janu's sudden death. His grief leaves him emotionally numb and fixated on her final smile. His desire to meet her again leads him into ICHHA. During the mini-game, he discovers that he can manipulate elements of the game world and uses that ability to win.",
              },
              {
                label: "Relationships:",
                text: "Janu is his partner; Gayathri is his childhood friend; Thrinadh and Dharani are his parents; Charitha is his sister; Papaiah is his grandfather.",
              },
            ],
          },
          {
            name: "JANU",
            meta: "Kamal's partner",
            paragraphs: [
              {
                text: "Janu is Kamal's deeply loved partner. She is independently employed and capable in her own work. Together, she and Kamal share a comfortable, independent live-in relationship and look forward to a future together.",
              },
              {
                text: "She dies in an unforeseen accident in front of Kamal. Her final smile becomes the memory he cannot escape. Within the experience Kamal receives through ICHHA, he encounters Janu again and experiences her presence as real.",
              },
            ],
          },
          {
            name: "GAYATHRI",
            meta: "Kamal's childhood friend",
            paragraphs: [
              {
                text: "Gayathri has known Kamal for more than a decade. When his friends cannot reach him through his grief, she becomes the first person who gets him to speak and cry. She uses familiarity, humour and gentle pressure to help him return to everyday life.",
              },
              {
                text: "She has feelings for Kamal but chooses not to express them while he is vulnerable. Later, she confesses, but Kamal tells her he loves her as a friend and that Janu remains his partner.",
              },
            ],
          },
        ],
      },
      {
        eyebrow: "Family group 02",
        title: "THRINADH & DHARANI",
        desc: "A marriage without love, shaped by an unequal power dynamic, fear and years of resentment.",
        profiles: [
          {
            name: "THRINADH",
            meta: "Government school teacher",
            paragraphs: [
              {
                text: "Thrinadh is a government school teacher in his village and the first person from that village to secure such a job. He is in his forties and is described as controlling, easily angered and violent when irritated. He makes family decisions without seeking Dharani's opinion and sees himself as the head of the household.",
              },
              {
                text: "He is married to Dharani and is the father of Kamal and Charitha. His father is Papaiah.",
              },
            ],
          },
          {
            name: "DHARANI",
            meta: "Thrinadh's wife",
            paragraphs: [
              {
                text: "Dharani was married as a minor to her maternal uncle, Thrinadh. Their marriage has no love. She has lived within a relationship where her opinions are not sought and where fear, discomfort and resentment shape the household.",
              },
              {
                text: "She and Thrinadh have two children, Kamal and Charitha. Their adult son and teenage daughter live separately and avoid coming home. At a point of deep pain, Dharani thinks about killing her husband.",
              },
            ],
          },
          {
            name: "KAMAL & CHARITHA",
            meta: "Their children",
            paragraphs: [
              {
                text: "Kamal and Charitha are siblings and the children of Thrinadh and Dharani. Their relationship with the household is shaped by the fear and discomfort surrounding their parents' marriage. Kamal is twenty-seven; Charitha is a teenage college student.",
              },
            ],
          },
        ],
      },
      {
        eyebrow: "Family group 03",
        title: "PAPAIAH",
        desc: "The grandfather whose quiet roadside life is disrupted by a sudden health crisis.",
        profiles: [
          {
            name: "PAPAIAH",
            meta: "In his seventies",
            paragraphs: [
              {
                text: "Papaiah is a man in his seventies who runs a pseudo plant-based medicine shop from a tent beside a highway. Few customers visit him on an ordinary day. In the background, he earns money by selling marijuana to nearby construction workers, who are his regular customers and sometimes buy medicine for minor issues.",
              },
              {
                text: "His life continues calmly until he faints and falls one day, after which he discovers organ damage. He is Thrinadh's father and the grandfather of Kamal and Charitha.",
              },
            ],
          },
        ],
      },
      {
        eyebrow: "Family group 04",
        title: "CHARITHA",
        desc: "A teenager with many talents and aspirations, caught between the future she imagines and the future expected of her.",
        profiles: [
          {
            name: "CHARITHA",
            meta: "College student",
            paragraphs: [
              {
                text: "Charitha is a carefree teenage college girl with aspirations to become popular through her talents. She is interested in acting, singing, dancing, editing, gaming and many other things, but is unsure what she wants to become.",
              },
              {
                text: "Her parents have already decided that she should become a doctor and expect her to crack NEET. Though she has no interest in it, she agrees because it gives her a chance to leave home and live away from her family. She studies sincerely under pressure, setting aside her own aspirations.",
              },
              {
                text: "She receives an above-average result and imagines a future in which she can finally pursue what she wants. That hope collapses when she learns that the exam and results have been cancelled due to a paper leak and the exam will be conducted again. The thought of attempting it again overwhelms her, and she decides to exit life.",
              },
            ],
          },
        ],
      },
    ],
  },
  mood: {
    eyebrow: "",
    title: ["THE", "WORLD"],
    intro:
      "A dark cinematic foundation. Different worlds, atmospheres and visual languages emerge as the story moves from ordinary life into ICHHA.",
    worlds: [
      {
        pill: "01 / Reality",
        title: ["ORDINARY", "WORLD"],
        text: "Grounded, lived-in spaces. Familiar homes, streets, workplaces and public places. Human-scale environments and recognisable everyday textures.",
      },
      {
        pill: "02 / The game",
        title: ["ICHHA", "BOOTH"],
        text: "Isolated, uncanny and controlled spaces. The booth is simple but unsettling; the game world can suspend ordinary reality and make familiar places feel unfamiliar.",
      },
      {
        pill: "03 / Mini game",
        title: ["MINI", "GAME INTERFACE"],
        text: "Timers, prompts, levels and system elements. Functional and precise, with a distinct presence that belongs to the world of ICHHA rather than a generic app interface.",
      },
    ],
  },
  technical: {
    eyebrow: "",
    title: ["GAME's", "CURRENCY"],
    intro:
      "The game premise, series structure and intended screen experience—explained as one continuous system.",
    paragraphs: [
      "ICHHA is an experience-based game that takes control of the player's brain and consciousness to create a world shaped around what the player imagines. The player enters a world in which the desired scenario can be experienced, with imagination setting the possibilities of that experience.",
      "Before the desired experience begins, the player must complete a mini-game selected by the system. The player competes in that game and must win before receiving the experience they asked for. The mini-game is therefore not a separate distraction; it is the condition that stands between the player and the experience they desire.",
      "Instead of asking for monetary payment, ICHHA uses time as its currency. In the demo example, a player gives fifteen minutes to the game, and the game promises fifteen hours of literal experience within it. The contrast between the short time outside and the extended experience inside is central to how the game is presented.",
      "Every player begins at Level 1. At the end of that level, the player can choose whether to continue to Level 2, then Level 3 and beyond. With each level-up, the player gains more control over the main experience. The rules and degree of control therefore expand as the game progresses.",
      "The series is designed as an anthology of four individual stories. In the first season, the characters are explored through their separate lives, histories, personalities and first encounters with the game. They can physically appear in one another's stories without necessarily driving the scene—sometimes simply existing in the background as part of the same world. As ICHHA levels up, the separate worlds begin to intersect.",
      "On screen, the game experience can move between the booth in the ordinary world, a suspended or frozen environment, the mini-game, and the imagined experience itself. The visual language changes with the world being entered: everyday reality remains grounded, while the game space can become strange, uncanny and extraordinary. Timers, the guide, system prompts and level progression give the audience visible points of reference inside the experience.",
    ],
    steps: [
      {
        no: "01",
        name: "Entry",
        text: "The player enters the booth and communicates the desired experience.",
      },
      {
        no: "02",
        name: "Mini-game",
        text: "The system selects a mini-game that must be completed and won.",
      },
      {
        no: "03",
        name: "Experience",
        text: "The player enters the desired experience for the allotted in-game duration.",
      },
    ],
  },
  directorNotes: {
    eyebrow: "",
    title: ["ABOUT ME", "AND MY ICHHĀ"],
    intro:
      "My journey as a writer and filmmaker, and the creative world behind ICHHA.",
    contacts: [
      { type: "phone", label: "Mobile", value: "9542969806" },
      { type: "instagram", label: "Instagram", value: "@nul_set" },
      { type: "email", label: "Email", value: "nulset.7@gmail.com" },
      { type: "swa-id", label: "SWA ID", value: "72411" },
      {
        type: "script-reference",
        label: "Script Reference Number",
        value: "115039453795",
      },
    ],
    note: {
      title: "WHY ICHHA MATTERS",
      text: "This space is reserved for your personal connection to ICHHA and what you hope the audience takes from it.",
    },
    paragraphs: [
      "I'm a writer who has worked on a few feature film projects, along with short films and a vertical series. ICHHĀ is my first script in the long-form series format, and I see it as an opportunity to explore not only this story, but the medium itself — experimenting with the possibilities of storytelling in a longer format.",
      "ICHHA initially began as an idea for a feature film, built around a drug that could open up alternate realities. But as I started exploring the possibility of developing it into a series, I realised how much bigger and more fascinating this idea could become in a longer format. The story gradually opened itself up, bringing in new and fascinating characters, each with their own journeys, desires and reasons for entering this world. What started as a single-film concept slowly grew into a much larger world of interconnected stories.",
      "I've always been drawn to stories that have humans, not just characters. People with contradictions, emotions, flaws, relationships and choices that feel real, even when the world around them is not. For me, the most interesting part of storytelling is exploring these human experiences and seeing how different people respond to the worlds and situations they find themselves in.",
      "My storytelling has been deeply influenced by filmmakers and creators such as Anurag Kashyap, S. S. Rajamouli, Vetrimaaran, Shohei Imamura, Wes Anderson, Asghar Farhadi, Jafar Panahi, Bong Joon Ho, Park Chan-wook, Sandeep Reddy Vanga, Eiichiro Oda, Anand Neelakantan, Arundhati Roy and Mark Manson, among many others who have challenged me and shaped the way I see storytelling and perceive the world around me.",
      "I have a deep sense of gratitude and affection towards these people. Most of them are people I've never met or even seen in real life, yet their work has been a constant source of learning, inspiration and discovery for me. Through their stories, they've introduced me to different ways of looking at people, society, emotions and the world around us. In many ways, they've taught me things about storytelling that I might never have learned otherwise. Though they may not know it, their work has been a part of my journey, and I carry a little of what I've learned from each of them into the stories I write.",
      "With ICHHĀ, I want to take the next step in that journey — moving from writing stories to building their world as a director. I see this project as an opportunity to bring together different creative minds, learn from their expertise and allow each department to contribute its own voice to the world of ICHHĀ.",
      "I'm aware that there's a lot for me to learn and discover along the way. But that's also what makes this journey exciting. With ICHHĀ, I hope to create something that allows me to grow not just as a writer, but as a filmmaker.",
    ],
  },
  director: {
    eyebrow: "",
    title: ["ABOUT", "ME"],
    intro:
      "A personal introduction, creative approach, working style and a record of previous writing projects.",
    blocks: [
      {
        eyebrow: "Introduction",
        title: "ABOUT ME",
        text: "Your personal background and creative journey will appear here. This section is intentionally left for your own details rather than filled with invented biography.",
      },
      {
        eyebrow: "Creative approach",
        title: "HOW I WORK",
        text: "Your working style, creative process and approach to directing and storytelling.",
      },
      {
        eyebrow: "Skills & interests",
        title: "THE CRAFT",
        text: "The skills, interests and creative strengths you want to highlight.",
      },
      {
        eyebrow: "Previous work",
        title: "SCRIPTS & PROJECTS",
        text: "A simple list of previous scripts and creative projects, each with a short description. Project details will be added when you provide them.",
      },
    ],
  },
  tribute: {
    title: "THE END",
    quote:
      "You have to go see the people you want to meet, or one of you might die before you get the chance.",
    attribution: "Eiichiro Oda",
    text:
      "A line from someone whose work has taught me more than I can put into words. Mr. Oda has been a teacher and a guide to me, and is perhaps the person I admire most. Though I've never met him, his work has influenced the way I look at stories, people and life itself.",
  },
  ending: {
    kicker: "The final page",
    lead: "A line from someone whose work has taught me more than I can put into words. Mr. Oda has been a teacher and a guide to me, and is perhaps the person I admire most. Though I've never met him, his work has influenced the way I look at stories, people and life itself.",
    closingLine:
      "And this line felt like the perfect one to bring this pitch deck to a close.",
    button: "BACK TO THE BEGINNING ↑",
  },
  menuKicker: "Explore ICHHA",
  episodesKicker: "Part 1 / Kamal",
  answers: {
    label: "Your answer",
    yes: {
      title: "YOU ARE SATISFIED.",
      text: "Hold on to that answer. The experience ahead may ask you to look at it differently.",
    },
    no: {
      title: "YOU ARE NOT SATISFIED.",
      text: "Keep that feeling in mind. The experience ahead begins with the things we wish were different.",
    },
    enter: "ENTER THE GAME ↗",
    yesLabel: "YES",
    noLabel: "NO",
  },
  nav: [
    {
      id: "game",
      label: "THE GAME",
      no: "00",
    },
    {
      id: "series",
      label: "THE SERIES",
      no: "01",
    },
    {
      id: "episodic",
      label: "STORIES",
      no: "02",
    },
    {
      id: "characters",
      label: "THE PEOPLE",
      no: "03",
    },
    {
      id: "mood",
      label: "THE WORLD",
      no: "04",
    },
    {
      id: "technical",
      label: "GAME's CURRENCY",
      no: "05",
    },
    {
      id: "my-ichha",
      label: "ABOUT ME AND MY ICHHĀ",
      no: "06",
    },
    {
      id: "ending",
      label: "ENDING",
      no: "07",
    },
  ],
};

export function createDefaultSiteData(defaultImgs: IchhaImages): IchhaSiteData {
  return {
    ...structuredClone(ichha),
    images: structuredClone(defaultImgs),
  };
}

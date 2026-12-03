export type Topic = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  guidance: string[];
  questions: string[];
  scenario: string;
  pitfalls: string[];
  related: string[];
};
export const guideVersion = "1.3";
export const reviewDate = "3 December 2026";
export const topics: Topic[] = [
  {
    slug: "purpose",
    title: "Purpose and role modelling",
    category: "Prepare",
    summary:
      "Use your presence to understand work and model the standards you expect.",
    guidance: [
      "Explain the purpose of your engagement before discussing expectations. Connect strategic priorities to the decisions people face in daily work.",
      "Follow authorised access, PPE and local procedures. Invite respectful challenge and show how you act on what you hear.",
    ],
    questions: [
      "What matters most to the team today?",
      "Which leadership decisions are making your work easier or harder?",
    ],
    scenario:
      "A contract team describes an unresolved interface with a planning group. You check your understanding, ask which decisions would help and commit to returning feedback after speaking to the process owner.",
    pitfalls: [
      "Turning a visit into fault-finding.",
      "Making broad conclusions from a narrow sample.",
    ],
    related: ["prepare", "listen", "outside-discipline"],
  },
  {
    slug: "prepare",
    title: "Prepare proportionately",
    category: "Prepare",
    summary:
      "Plan enough to contribute without creating unnecessary work for the host.",
    guidance: [
      "Review relevant learning, current priorities and approved local standards. Coordinate with the host where the work or access arrangements call for it.",
      "Check local restrictions and where your competence ends. A spontaneous conversation can need little preparation if the time, place and purpose are suitable.",
    ],
    questions: [
      "What would be useful for me to understand?",
      "What previous learning is relevant, and is this a suitable time?",
    ],
    scenario:
      "Before visiting an office team, review its previous feedback on handover. Ask the host to suggest a short window after the team’s busy period.",
    pitfalls: [
      "Expecting a formal briefing for every informal interaction.",
      "Arriving in restricted work areas without coordination.",
    ],
    related: ["purpose", "listen", "spontaneous"],
  },
  {
    slug: "listen",
    title: "Start and listen",
    category: "Engage",
    summary:
      "Open respectfully, make room for dialogue and check what you heard.",
    guidance: [
      "Introduce yourself and ask whether now is a suitable time. Explain what you hope to understand and give the team room to direct the conversation.",
      "Ask open questions, listen without interruption, reflect back the main points and thank people. Be clear about how you may need to share a concern.",
    ],
    questions: [
      "Can you talk me through how this normally works?",
      "What would you change if you could?",
      "Have I understood your concern correctly?",
    ],
    scenario:
      "A worker hesitates to speak during a briefing. Later, in an appropriate setting, you ask about their experience and check that your summary captures their point.",
    pitfalls: [
      "Leading questions, interruptions or blame.",
      "Promising confidentiality you cannot guarantee.",
    ],
    related: ["observe", "recognise", "spontaneous"],
  },
  {
    slug: "observe",
    title: "Observe work as performed",
    category: "Engage",
    summary:
      "Respect operational boundaries and distinguish facts, reports and interpretation.",
    guidance: [
      "Give the team space during critical work. Compare practice with an applicable standard only within your competence. Ask a qualified person to explain unfamiliar work.",
      "Record what you saw separately from what colleagues reported. Label possible explanations as hypotheses and check them with the process owner.",
    ],
    questions: [
      "What helps you do this reliably?",
      "What makes it harder?",
      "Which part did I directly see or hear?",
    ],
    scenario:
      "You see a team seek clarification before proceeding. Record the clarification and its timing. In a separate field, record your tentative view that the supporting information could be easier to find.",
    pitfalls: [
      "Distracting workers during a critical task.",
      "Treating a single example as proof of a systemic weakness.",
    ],
    related: ["listen", "intervene", "reflect"],
  },
  {
    slug: "intervene",
    title: "Intervene and coach",
    category: "Engage",
    summary:
      "Use site procedures for immediate concerns and respectful dialogue for coaching.",
    guidance: [
      "For an immediate concern, follow authorised local stop-work, notification and escalation procedures without waiting to use the app. Defer technical decisions to competent, authorised personnel.",
      "For a non-urgent concern, clarify the expectation, describe the behaviour you observed, ask what contributed and agree an appropriate next step.",
    ],
    questions: [
      "What would help us meet this standard consistently?",
      "Who is authorised to advise on the next step?",
    ],
    scenario:
      "A colleague points out a potential immediate concern. You escalate through the local procedure and record the referral only after the appropriate people have acted.",
    pitfalls: [
      "Substituting an app entry for formal reporting.",
      "Coaching through public humiliation or giving directions beyond your authority.",
    ],
    related: ["observe", "follow-through", "recognise"],
  },
  {
    slug: "recognise",
    title: "Recognise good practice",
    category: "Engage",
    summary:
      "Explain which behaviour helped and invite the team to share how it works.",
    guidance: [
      "Thank people and describe the specific practice, its context and why it made a difference. Ask how the conditions that supported it could help other teams.",
      "Share the learning without identifiable worker information. Respect local arrangements for any individual recognition.",
    ],
    questions: [
      "What helped the team do this well?",
      "Where else would this example be useful?",
    ],
    scenario:
      "You thank the team for an independent check that resolved uncertainty before proceeding. Together you identify how to explain the practice at a learning review.",
    pitfalls: [
      "Using generic praise without describing the work.",
      "Sharing identifiable worker information without permission.",
    ],
    related: ["listen", "reflect", "follow-through"],
  },
  {
    slug: "reflect",
    title: "Reflect on leadership and systems",
    category: "Reflect and follow through",
    summary:
      "Examine how your assumptions and management decisions affect work.",
    guidance: [
      "Identify what surprised you, which assumptions changed and what you will do differently. Distinguish direct evidence, reported experiences and possible explanations.",
      "Consider whether work design, resources or interfaces influence the experience. Test your interpretation with people who understand the process.",
    ],
    questions: [
      "What did I learn about my own leadership?",
      "How might my decisions contribute to this difficulty?",
      "What should colleagues know?",
    ],
    scenario:
      "Several teams describe finding current documents difficult. You ask the document owner to explore access and distribution before deciding what contributes to the difficulty.",
    pitfalls: [
      "Attributing the problem to individuals before exploring context.",
      "Treating repeated reports as a verified cause.",
    ],
    related: ["observe", "follow-through", "outside-discipline"],
  },
  {
    slug: "follow-through",
    title: "Follow through",
    category: "Reflect and follow through",
    summary:
      "Assign ownership, record referrals and check that the originating group receives feedback.",
    guidance: [
      "Agree realistic commitments with an owner and due date. Refer concerns using the appropriate management system and capture its reference separately.",
      "Verify outcomes and tell the group what changed or why a change is impractical. Leave formal classification and closure with the authoritative system.",
    ],
    questions: [
      "What did I commit to, and who owns it?",
      "Is a formal referral necessary?",
      "How will I provide feedback?",
    ],
    scenario:
      "You refer a recurring information-access concern to the process owner, record the external reference after submission and verify the resulting change with the originating group.",
    pitfalls: [
      "Implying recording is equivalent to resolving a concern.",
      "Closing a follow-up without verification or a feedback rationale.",
    ],
    related: ["intervene", "reflect", "recognise"],
  },
  {
    slug: "outside-discipline",
    title: "Engage outside your discipline",
    category: "Engage",
    summary:
      "Learn about interfaces and barriers while respecting specialist expertise.",
    guidance: [
      "Be explicit about the limits of your knowledge. Ask qualified personnel to explain technical expectations and work practices.",
      "Focus on the interfaces, resources and management decisions you can influence. Include office-based groups and contractors when relevant.",
    ],
    questions: [
      "Where do decisions from my area affect your work?",
      "Who can help me understand the applicable standard?",
    ],
    scenario:
      "A support manager speaks to a technical team about late work changes. The specialist explains local constraints while the manager explores how handovers between teams could improve.",
    pitfalls: [
      "Conducting an unauthorised technical assessment.",
      "Assuming processes from your discipline apply everywhere.",
    ],
    related: ["purpose", "observe", "reflect"],
  },
  {
    slug: "spontaneous",
    title: "Spontaneous and unannounced engagement",
    category: "Engage",
    summary:
      "Welcome meaningful informal dialogue and record the actual time retrospectively.",
    guidance: [
      "Choose a suitable moment and respect authorised access and work restrictions. A meaningful spontaneous exchange can yield insights even without a schedule.",
      "Record an intentionally arranged interaction as planned, including when the host was unannounced. Use the unplanned origin when the interaction arose spontaneously.",
    ],
    questions: [
      "Is this a good moment to talk?",
      "What makes this process harder than it needs to be?",
    ],
    scenario:
      "During an informal conversation a technician reports difficulty locating current supporting information. Record the reported experience and actual time as unplanned. Clarify with the owner, treat the cause as a hypothesis, make a suitable referral if warranted and return feedback to the team.",
    pitfalls: [
      "Turning informal contact into covert inspection.",
      "Manufacturing interactions for engagement figures.",
    ],
    related: ["prepare", "listen", "follow-through"],
  },
];
export const evidence = [
  [
    "IAEA GSR Part 2",
    "https://gnssn.iaea.org/CSN/Relevant%20Documents/Safety%20Requirements/English/GSR%20Part%202.pdf",
  ],
  [
    "IAEA GSG-20",
    "https://nucleus.iaea.org/sites/nss-oui/Published%20Collections/m_e25ba6fd-6a44-491e-80e9-8f0b0205c7da/m_e25ba6fd-6a44-491e-80e9-8f0b0205c7da__2_0.Html",
  ],
  [
    "ONR Safety Assessment Principles",
    "https://www.onr.org.uk/media/pobf24xm/saps2014.pdf",
  ],
  [
    "ONR NISCI practical guide",
    "https://www.onr.org.uk/media/cy3luli1/a-practical-guide-for-enhancing-safety-culture-using-the-nuclear-industry-safety-culture-inventory-nisci.pdf",
  ],
] as const;

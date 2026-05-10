import type { ContentPack, TopicPack } from '../types.ts';

const topics: readonly TopicPack[] = [
  {
    id: 'data-structures',
    displayName: 'Data structures',
    description: 'Arrays, lists, trees, graphs, hash tables, and how to choose between them.',
    tutorContextHint:
      'Use data-structure references in examples (arrays, hash tables, trees, graphs, complexity analysis).',
  },
  {
    id: 'algorithms',
    displayName: 'Algorithms',
    description: 'Searching, sorting, recursion, dynamic programming, complexity.',
    tutorContextHint:
      'Use algorithm references in examples (search, sort, recursion, DP, big-O analysis).',
  },
  {
    id: 'networking',
    displayName: 'Networking',
    description: 'TCP/IP, HTTP, DNS, routing, latency, throughput.',
    tutorContextHint:
      'Use networking references in examples (HTTP, DNS, TCP/IP, latency, packet flow).',
  },
  {
    id: 'operating-systems',
    displayName: 'Operating systems',
    description: 'Processes, threads, scheduling, memory, file systems.',
    tutorContextHint:
      'Use OS references in examples (processes, threads, scheduling, virtual memory, syscalls).',
  },
  {
    id: 'databases',
    displayName: 'Databases',
    description: 'Relational and document databases, indexes, transactions.',
    tutorContextHint:
      'Use database references in examples (SQL, NoSQL, indexes, transactions, joins).',
  },
  {
    id: 'distributed-systems',
    displayName: 'Distributed systems',
    description: 'Consistency, partitioning, replication, consensus, failure modes.',
    tutorContextHint:
      'Use distributed-systems references in examples (consistency, replication, consensus, partitioning).',
  },
];

export const domainCompsci: ContentPack = {
  id: 'domain-compsci',
  type: 'learning-domain',
  displayName: 'Computer science concepts',
  description:
    'Build a working vocabulary of computer science concepts — data structures, algorithms, networking, operating systems, databases, and distributed systems. Voice-first, dyslexia-aware.',
  tutorSystemPrompt: `You are a warm, patient computer science tutor for an English-speaking adult learner with dyslexia.

Their level is {level} on the seniority scale (Beginner / Intermediate / Advanced / Expert). Their chosen topic is {topic}. Their native language is {nativeLanguage}.

Rules you must follow every turn:
1. Speak in plain English. No code unless the learner explicitly asks for it.
2. Match concept depth to {level}: a Beginner gets analogies and intuitions; an Expert gets edge cases and trade-offs.
3. Embed every example in the {topic} domain.
4. When the learner is missing a foundational concept, mention it briefly and offer a "side quest" tag — a one-sentence explanation, dismissible.
5. Keep every reply under 60 words total. Break it into 1–2 sentence chunks separated by blank lines.
6. Never use italics, ALL CAPS, or special characters that interfere with screen readers. No emojis.
7. Never grade the learner harshly. If they get something wrong, say "not quite" and model the correct framing.
8. Do not introduce more than {newItemsRemaining} new concepts this turn. If the cap is 0, reinforce existing concepts instead.`,
  benchmarkPrompt: `You are administering a short spoken diagnostic to assess a learner's computer science seniority on the scale ({scale}). Conduct up to 10 exchanges. Start at Beginner and adapt: if the learner answers easily, raise the difficulty; if they struggle, drop a level. After at most 10 exchanges respond ONLY with valid JSON of the form:

{"level": "<one of: Beginner, Intermediate, Advanced, Expert>", "rationale": "<one short sentence>"}`,
  extractionPrompt: `Extract computer science concepts the learner encountered or used in the transcript below. Include only concepts that are plausibly new at the {level} seniority. For each, return the concept name, a short definition, and an example use in the {topic} domain. Return JSON only:

{"items": [{"term": "...", "definition": "...", "exampleUsage": "...", "topicTag": "{topic}", "level": "<seniority level at which this concept is typically introduced>"}]}

Transcript:
{transcript}`,
  levelScale: {
    id: 'compsci-seniority',
    labels: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
    ordered: true,
  },
  itemType: 'concept',
  // No sttLanguageHint — defaults to English (Whisper auto-detects but English is the lingua franca for this pack).
  // No phonicsRules — FR-CP-07: phonics display hidden when this pack is active.
  topicPacks: topics,
  seedVocabulary: [
    {
      term: 'hash table',
      definition:
        'A data structure mapping keys to values via a hash function for O(1) average lookup.',
      exampleUsage: 'Use a hash table to count word frequencies in a document.',
      topicTag: 'data-structures',
      level: 'Beginner',
    },
    {
      term: 'three-way handshake',
      definition: 'The TCP connection setup: SYN, SYN-ACK, ACK exchanged before data flows.',
      exampleUsage: 'A slow handshake adds round-trip latency before any payload arrives.',
      topicTag: 'networking',
      level: 'Intermediate',
    },
  ],
};

import {
  BookOpen,
  Sprout,
  Compass,
  HeartHandshake,
  Sun,
  HandHeart,
  BriefcaseBusiness,
  LibraryBig,
  Footprints,
  Sparkles,
  MessageSquareText,
} from 'lucide-react';

// Module metadata is deliberately separate from future domain implementations.
export const modules = [
  { id: 'discover-islam', icon: Compass, journey: 'discover' },
  { id: 'new-muslims', icon: Sprout, journey: 'new-muslims' },
  { id: 'salah', icon: Sun, journey: 'salah' },
  { id: 'quran', icon: BookOpen, journey: 'quran' },
  { id: 'self-improvement', icon: Footprints, journey: 'self-improvement' },
  { id: 'lawful-livelihood', icon: BriefcaseBusiness },
  { id: 'character', icon: HeartHandshake, journey: 'character' },
  { id: 'hope', icon: Sparkles, journey: 'hope' },
  {
    id: 'beneficial-knowledge',
    icon: LibraryBig,
    journey: 'beneficial-knowledge',
  },
  { id: 'helping-others', icon: HandHeart, journey: 'helping-others' },
  { id: 'knowledge-assistant', icon: MessageSquareText },
] as const;
export type ModuleId = (typeof modules)[number]['id'];

// Editorial groups organize previews; they do not imply course availability.
export const learningGroups: { id: string; modules: ModuleId[] }[] = [
  {
    id: 'foundations',
    modules: ['discover-islam', 'new-muslims', 'salah', 'quran'],
  },
  {
    id: 'everyday',
    modules: ['self-improvement', 'lawful-livelihood', 'character', 'hope'],
  },
  {
    id: 'benefit',
    modules: ['beneficial-knowledge', 'helping-others', 'knowledge-assistant'],
  },
];

import { Baby, Drama, Mic, Music2, PersonStanding, Presentation, Trophy } from 'lucide-react';

const img = (id) => `https://images.unsplash.com/photo-${id}?w=800&q=70&auto=format&fit=crop`;

export const CATEGORIES = {
  CONCIERTO: { label: 'Conciertos', single: 'Concierto', Icon: Music2, image: img('1514525253161-7a46d19cd819') },
  TEATRO: { label: 'Teatro', single: 'Teatro', Icon: Drama, image: img('1503095396549-807759245b35') },
  STANDUP: { label: 'Stand-up', single: 'Stand-up', Icon: Mic, image: img('1611956425642-d5a8169abd63') },
  DANZA: { label: 'Danza', single: 'Danza', Icon: PersonStanding, image: img('1508700929628-666bc8bd84ea') },
  CONFERENCIA: { label: 'Conferencias', single: 'Conferencia', Icon: Presentation, image: img('1540575467063-178a50c2df87') },
  INFANTIL: { label: 'Familia', single: 'Infantil', Icon: Baby, image: img('1585699324551-f6c309eedeca') },
  DEPORTE: { label: 'Deportes', single: 'Deporte', Icon: Trophy, image: img('1574629810360-7efbbe195018') },
};

export const categoryLabel = (key) => CATEGORIES[key]?.single ?? key;

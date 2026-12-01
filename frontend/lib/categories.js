export const CATEGORIES = {
  CONCIERTO: { label: 'Concierto', icon: '🎻' },
  TEATRO: { label: 'Teatro', icon: '🎭' },
  STANDUP: { label: 'Stand-up', icon: '🎤' },
  DANZA: { label: 'Danza', icon: '🩰' },
  CONFERENCIA: { label: 'Conferencia', icon: '💡' },
  INFANTIL: { label: 'Infantil', icon: '🧸' },
};

export const categoryLabel = (key) => CATEGORIES[key]?.label ?? key;

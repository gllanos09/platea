const TZ = 'America/Lima';

export const money = (n) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n ?? 0);

export const dateLong = (d) =>
  new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }).format(new Date(d));

export const dateShort = (d) =>
  new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', timeZone: TZ }).format(new Date(d));

export const time = (d) =>
  new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(new Date(d));

export const dateTime = (d) => `${dateLong(d)} · ${time(d)}`;

export const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Определяет рекламный канал обращения: Яндекс Директ, ВК или другое.
// Модуль браузеробезопасный: читает только адрес страницы и localStorage.

import { analyticsAllowed } from '@/lib/cookie-consent';

export type LeadChannel = 'direct' | 'vk' | 'other';

const STORAGE_KEY = 'pb-lead-channel';

export function channelFromSource(source: string | null | undefined): LeadChannel {
  const value = (source ?? '').toLowerCase();
  if (/(yandex|ya\.ru|yrx|direct)/.test(value)) return 'direct';
  if (/(vk|vkontakte)/.test(value)) return 'vk';
  return 'other';
}

/** Запоминает источник перехода, чтобы форма могла назвать канал. Только с разрешения на аналитику. */
export function rememberLeadChannel(search: string) {
  if (!analyticsAllowed()) return;
  try {
    const source = new URLSearchParams(search).get('utm_source');
    if (source) window.localStorage.setItem(STORAGE_KEY, channelFromSource(source));
  } catch {
    // Хранилище недоступно: канал просто останется неопределённым.
  }
}

/** Отказ, отзыв или истёкшее согласие: сохранённый источник удаляется. */
export function forgetLeadChannel() {
  try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* хранилище недоступно */ }
}

/** Без разрешения на аналитику заявка уходит с нейтральным значением other. */
export function readLeadChannel(): LeadChannel {
  if (!analyticsAllowed()) return 'other';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'direct' || stored === 'vk' ? stored : 'other';
  } catch {
    return 'other';
  }
}

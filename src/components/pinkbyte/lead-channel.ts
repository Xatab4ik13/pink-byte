// Определяет рекламный канал обращения: Яндекс Директ, ВК или другое.
// Модуль браузеробезопасный: читает только адрес страницы и localStorage.

export type LeadChannel = 'direct' | 'vk' | 'other';

const STORAGE_KEY = 'pb-lead-channel';

export function channelFromSource(source: string | null | undefined): LeadChannel {
  const value = (source ?? '').toLowerCase();
  if (/(yandex|ya\.ru|yrx|direct)/.test(value)) return 'direct';
  if (/(vk|vkontakte)/.test(value)) return 'vk';
  return 'other';
}

/** Запоминает источник перехода, чтобы форма ниже на странице могла назвать канал. */
export function rememberLeadChannel(search: string) {
  try {
    const source = new URLSearchParams(search).get('utm_source');
    if (source) window.localStorage.setItem(STORAGE_KEY, channelFromSource(source));
  } catch {
    // Хранилище недоступно: канал просто останется неопределённым.
  }
}

export function readLeadChannel(): LeadChannel {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'direct' || stored === 'vk' ? stored : 'other';
  } catch {
    return 'other';
  }
}

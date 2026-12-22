import whatsappIcon from "@/assets/whatsapp-icon.webp.asset.json";
import telegramIcon from "@/assets/telegram-icon.webp.asset.json";
import maxIcon from "@/assets/max-icon.webp.asset.json";
import mailIcon from "@/assets/mail-icon.webp.asset.json";

const PHONE_DIGITS = "79992167676";
export const PHONE_LABEL = "+7 (999) 216-76-76";
export const PHONE_HREF = `tel:+${PHONE_DIGITS}`;
export const EMAIL = "info@pinkbyte.pro";

export const MAX_CHAT =
  "https://max.ru/u/f9LHodD0cOLBwIyoEd-ExnzQMqCzTx9VtKyn2HKENvXJMpsSyVQZz6EjQ4s";

export const CHANNELS = [
  { name: "WhatsApp", icon: whatsappIcon, href: `https://wa.me/${PHONE_DIGITS}` },
  { name: "Telegram", icon: telegramIcon, href: "https://t.me/pinkbyt" },
  { name: "MAX", icon: maxIcon, href: MAX_CHAT },
  { name: "Почта", icon: mailIcon, href: `mailto:${EMAIL}` },
];

export const COMPANY_SHORT = "ИП Ходотович А. А.";
export const INN = "183212358703";
export const OGRNIP = "324784700132872";

export const REQUISITES: { label: string; value: string }[] = [
  { label: "Организация", value: "Индивидуальный предприниматель Ходотович Алена Андреевна" },
  { label: "Регион регистрации", value: "г. Санкт-Петербург" },
  { label: "ИНН", value: INN },
  { label: "ОГРНИП", value: OGRNIP },
  { label: "Почта", value: EMAIL },
];

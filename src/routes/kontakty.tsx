import { useState } from "react";
import { pageUrl, shareImage, breadcrumbsLd } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { reachGoal } from "@/lib/metrika";
import { submitContactRequest } from "@/components/pinkbyte/brief-contact.functions";
import { requestFilesError } from "@/components/pinkbyte/contact-request-model";
import { readLeadChannel } from "@/components/pinkbyte/lead-channel";
import { ChevronDown, Minus, Paperclip, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Header } from "@/components/pinkbyte/Hero";
import { Footer } from "@/components/pinkbyte/Closing";
import { Reveal, SERVICE_LINKS, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { CHANNELS, EMAIL, PHONE_HREF, PHONE_LABEL, REQUISITES } from "@/components/pinkbyte/company-data";
import { cn } from "@/lib/utils";
import bubbles from "@/assets/contacts-bubbles-v2.webp.asset.json";
import { pic } from "@/lib/responsive";

const TITLE = "Контакты Pink Byte · сайты, CRM и приложения под заказ";
const DESC =
  "Свяжитесь со студией Pink Byte в мессенджерах, по почте или через форму заявки. Разрабатываем корпоративные сайты, интернет-магазины, CRM-системы и мобильные приложения.";

const CONSENT_TEXT =
  "Разрешаю студии Pink Byte получить и хранить мои имя, контакты, описание задачи и приложенные материалы для оценки проекта и обратной связи. Согласие не распространяется на рекламные рассылки. Отозвать согласие можно в Telegram: @pinkbyt.";

export const Route = createFileRoute("/kontakty")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl("/kontakty") },
      ...shareImage("/kontakty"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/kontakty") }],
    scripts: [
      breadcrumbsLd([["Контакты", "/kontakty"]]),
    ],
  }),
  component: ContactsPage,
});

function ContactsPage() {
  const openBrief = useOpenBrief();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [service, setService] = useState("");
  const [about, setAbout] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [consent, setConsent] = useState(false);
  const [notice, setNotice] = useState("");
  const [sent, setSent] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const sendRequest = useServerFn(submitContactRequest);

  return <>
    <div id="top" className="bg-ink text-ink-foreground">
      <Header />
      <section className="container-pb pt-3 pb-4 md:pt-2 md:pb-5 lg:pt-14 lg:pb-[79px] xl:pb-[66px] 2xl:pt-16 2xl:pb-[100px]" aria-labelledby="contacts-title">
        <div className="grid gap-4 md:gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <h1 id="contacts-title" className="pb-service-title font-display font-extrabold">
              Контакты
              <span className="block text-primary">Pink Byte</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-muted md:mt-6 md:text-xl">
              Разрабатываем корпоративные сайты, интернет-магазины, CRM-системы и мобильные приложения.
            </p>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-ink-muted md:mt-4 md:text-xl">
              Работаем онлайн с заказчиками по всей России.
            </p>
          </div>
          <div className="relative mx-auto w-full md:w-[92%]">
            <img
              {...pic(bubbles.url, "(min-width: 1280px) 507px, (min-width: 1024px) 39vw, 92vw")}
              alt="Два объёмных речевых пузыря: тёмный с тремя лаймовыми точками и светлый с двумя строками"
              width={1280}
              height={875}
              fetchPriority="high"
              decoding="async"
              className="block h-auto w-full"
            />
          </div>
        </div>
      </section>
      <section className="container-pb">
        <Reveal className="relative z-10 -mb-20 flex flex-col items-start justify-between gap-4 rounded-[2rem] border border-ink-border bg-ink p-4 md:-mb-24 md:flex-row md:items-center md:p-6">
          <div>
            <h2 className="font-display text-2xl font-extrabold leading-tight md:text-4xl">Составим ТЗ бесплатно.</h2>
            <p className="mt-3 text-sm text-ink-muted md:text-base">Ответьте на вопросы о проекте и получите ТЗ за 10 минут.</p>
            <p className="mt-1 text-sm text-ink-muted md:text-base">Оформим вашу идею в требования к разработке.</p>
          </div>
          <Button onClick={openBrief} className={`${btn.lime} min-w-[13.5rem] shrink-0 h-auto px-10 py-4`}>К заявке</Button>
        </Reveal>
      </section>
    </div>

    <main className="bg-background">
      <section className="container-pb pt-32 pb-4 md:pt-44" aria-labelledby="channels-title">
        <h2 id="channels-title" className="font-display text-4xl font-extrabold leading-none md:text-6xl">Напишите нам.</h2>
        <ul className="mt-10 grid grid-cols-2 gap-y-10 lg:mt-14 lg:grid-cols-4 lg:gap-y-0">
          {CHANNELS.map((channel, index) => {
            const icon = (
              <img {...pic(channel.icon.url, "112px")} width={128} height={128} alt="" loading="lazy" decoding="async" className="h-24 w-24 object-contain md:h-28 md:w-28" />
            );
            return (
              <li key={channel.name} className={cn("flex flex-col items-center px-3 text-center", index > 0 && "lg:border-l lg:border-border")}>
                {channel.href ? (
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={channel.name}
                    className="inline-flex rounded-full transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4"
                  >
                    {icon}
                  </a>
                ) : (
                  icon
                )}
                <h3 className="mt-4 text-lg font-bold md:text-xl">{channel.name}</h3>
                {channel.name === "WhatsApp" && <a href={PHONE_HREF} className="pb-tap mt-1 text-sm text-muted-foreground hover:text-foreground">{PHONE_LABEL}</a>}
                {channel.name === "Почта" && <a href={`mailto:${EMAIL}`} className="pb-tap mt-1 text-sm text-muted-foreground hover:text-foreground">{EMAIL}</a>}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="container-pb pt-12 md:pt-16" aria-labelledby="contacts-form-title">
        <Reveal className="rounded-[2rem] bg-muted p-6 md:p-12">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
            <div>
              <h2 id="contacts-form-title" className="font-display text-[2.1rem] font-extrabold leading-[0.95] md:text-6xl">
                Расскажите,<br />что вы задумали.
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground md:text-base">
                Опишите задачу и приложите материалы. Мы свяжемся с вами, чтобы обсудить детали.
              </p>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!consent) {
                  setNotice("Нужно согласие на обработку персональных данных.");
                  return;
                }
                const filesError = requestFilesError(files);
                if (filesError) {
                  setNotice(filesError);
                  return;
                }
                setNotice("");
                setSending(true);
                const form = new FormData();
                form.set("name", name);
                form.set("contact", contact);
                form.set("service", service);
                form.set("about", about);
                form.set("consent", "true");
                form.set("channel", readLeadChannel());
                files.forEach((file) => form.append("files", file));
                sendRequest({ data: form })
                  .then(() => {
                    reachGoal("lead_submit");
                    setSent(true);
                    setName(""); setContact(""); setService(""); setAbout(""); setFiles([]); setConsent(false);
                  })
                  .catch(() => setNotice("Не удалось отправить. Попробуйте ещё раз или напишите нам в Telegram."))
                  .finally(() => setSending(false));
              }}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Ваше имя
                  <Input
                    className="mt-2 h-11 rounded-lg border-0 bg-background"
                    autoComplete="name"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Как к вам обращаться"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Как с вами связаться
                  <Input
                    className="mt-2 h-11 rounded-lg border-0 bg-background"
                    required
                    maxLength={254}
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Телефон, почта или контакт"
                  />
                  <span className="mt-2 block text-xs font-normal text-muted-foreground">Телефон, почта или контакт в мессенджере</span>
                </label>
              </div>

              <label className="mt-5 block text-sm font-semibold">
                Услуга <span className="text-xs font-normal text-muted-foreground">необязательно</span>
                <span className="relative mt-2 block">
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    aria-label="Услуга"
                    className="h-11 w-full appearance-none rounded-lg border-0 bg-background px-4 pr-10 text-sm font-normal"
                  >
                    <option value="">Выбрать услугу</option>
                    {SERVICE_LINKS.map((item) => <option key={item.href} value={item.label}>{item.label}</option>)}
                    <option value="Другое">Другое</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                </span>
              </label>

              <label className="mt-5 block text-sm font-semibold">
                О проекте
                <Textarea
                  className="mt-2 min-h-28 rounded-lg border-0 bg-background text-sm font-normal"
                  maxLength={4000}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Пара слов о задаче, сроках и о том, что уже есть"
                />
              </label>

              <label className="mt-5 flex h-11 cursor-pointer items-center gap-3 rounded-lg bg-background px-4 text-sm text-muted-foreground">
                <Paperclip className="size-4 shrink-0" aria-hidden />
                Прикрепить файлы
                <input
                  type="file"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    const picked = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    setFiles(picked);
                    setNotice(requestFilesError(picked));
                  }}
                />
              </label>
              {/* File names can carry personal data; the session recorder must not copy them. */}
              {files.length > 0 && <p className="ym-hide-content mt-2 truncate text-xs text-muted-foreground">{files.map((file) => file.name).join(", ")}</p>}

              <div className="mt-5 flex items-start gap-3">
                <Checkbox
                  id="contacts-consent"
                  checked={consent}
                  onCheckedChange={(value) => { setConsent(value === true); setNotice(""); }}
                  className="mt-0.5 rounded"
                />
                <div className="min-w-0 text-xs leading-relaxed text-muted-foreground">
                  <label htmlFor="contacts-consent" className="cursor-pointer">Согласен на обработку персональных данных</label>
                  <details className="mt-1">
                    <summary className="cursor-pointer text-foreground underline underline-offset-4">Политика конфиденциальности</summary>
                    <p className="mt-2">{CONSENT_TEXT}</p>
                  </details>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Button type="submit" disabled={sending} className={`${btn.ink} h-auto px-10 py-4`}>{sending ? "Отправляем…" : "Отправить сообщение"}</Button>
                {sent && <p role="status" className="text-sm text-muted-foreground">Спасибо! Заявка отправлена, мы свяжемся с вами.</p>}
                {notice && <p role="alert" className="text-sm text-destructive">{notice}</p>}
              </div>
            </form>
          </div>
        </Reveal>
      </section>

      <section id="rekvizity" className="container-pb scroll-mt-6 pt-12 pb-4 md:pt-16" aria-labelledby="legal-title">
        <div className="border-t border-border">
          <h2>
            <Button
              variant="ghost"
              onClick={() => setLegalOpen((value) => !value)}
              aria-expanded={legalOpen}
              aria-controls="legal-details"
              className="h-auto w-full justify-start gap-4 whitespace-normal rounded-none px-0 py-5 text-left hover:bg-transparent"
            >
              <span id="legal-title" className="text-lg font-bold md:text-xl">Реквизиты</span>
              <span aria-hidden className="hidden h-5 w-px bg-border sm:block" />
              <span className="text-sm font-normal text-muted-foreground">Юридическая информация</span>
              <span className="ml-auto shrink-0 pl-4 text-muted-foreground">{legalOpen ? <Minus className="size-5" /> : <Plus className="size-5" />}</span>
            </Button>
          </h2>
          <div id="legal-details" aria-hidden={!legalOpen} data-open={legalOpen} className="pb-faq-reveal">
            <div className="pb-faq-answer-clip">
              <dl className="pb-faq-answer grid max-w-4xl gap-x-10 gap-y-4 pb-6 sm:grid-cols-2">
                {REQUISITES.map((r) => (
                  <div key={r.label}>
                    <dt className="text-sm text-muted-foreground">{r.label}</dt>
                    <dd className="mt-1 font-medium break-words">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="border-t border-border" />
        </div>
      </section>
    </main>
    <Footer />
  </>;
}

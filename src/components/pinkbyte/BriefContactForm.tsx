import { useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { reachGoal } from "@/lib/metrika";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowUpRight, Check, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { EMPTY_BRIEF_CONTACT, briefContactSchema, formatRuPhone } from "./brief-contact-model";
import { ADS_PRODUCT, CORPORATE_PRODUCT, CRM_PRODUCT, LANDING_PRODUCT } from "./brief-quiz-model";
import { readLeadChannel } from "./lead-channel";
import { submitBriefContact } from "./brief-contact.functions";

type Contact = typeof EMPTY_BRIEF_CONTACT;
type Props = {
  brief: string;
  onBack: () => void;
  onSaved?: () => void;
  hidden?: boolean;
  notice?: ReactNode;
  submitLabel?: string;
  product?: string;
  contactState?: [Contact, Dispatch<SetStateAction<Contact>>];
};
const FIELD_ERRORS = {
  name: "Укажите имя, хотя бы две буквы.",
  email: "Проверьте почту. Пример: name@example.ru",
  phone: "Введите номер полностью: +7 и 10 цифр. Поле можно оставить пустым.",
};

export function BriefContactForm({ brief, onBack, onSaved, hidden, notice, submitLabel, contactState, product }: Props) {
  const ads = product === ADS_PRODUCT;
  const corporate = product === CORPORATE_PRODUCT;
  const crm = product === CRM_PRODUCT;
  const landing = product === LANDING_PRODUCT;
  const local = useState(EMPTY_BRIEF_CONTACT);
  const [contact, setContact] = contactState ?? local;
  const { name, email, phone, pending, saved } = contact;
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean; phone?: boolean }>({});
  // A second tap can arrive before the pending state is rendered.
  const sending = useRef(false);
  const send = useServerFn(submitBriefContact);
  const check = briefContactSchema.safeParse({ name, email, phone, consent, brief });
  const valid = check.success;
  const invalid = new Set(check.success ? [] : check.error.issues.map((issue) => String(issue.path[0])));
  const fieldError = (field: keyof typeof FIELD_ERRORS) => touched[field] && invalid.has(field) ? FIELD_ERRORS[field] : "";
  const touch = (field: keyof typeof FIELD_ERRORS) => setTouched((previous) => ({ ...previous, [field]: true }));
  const errorProps = (field: keyof typeof FIELD_ERRORS) => fieldError(field) ? { "aria-invalid": true, "aria-describedby": `brief-${field}-error` } : {};
  const errorText = (field: keyof typeof FIELD_ERRORS) => fieldError(field) ? <p id={`brief-${field}-error`} className="mt-1.5 text-xs text-destructive">{fieldError(field)}</p> : null;

  return (
    <form
      className="pb-brief-contact flex min-h-0 flex-1 flex-col"
      hidden={hidden}
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        if (hidden || sending.current || pending || saved) return;
        if (!valid) { setTouched({ name: true, email: true, phone: true }); return; }
        sending.current = true;
        const request = { ...contact, pending: true };
        setContact(request);
        setError("");
        try {
          await send({ data: { name, email, phone, consent, brief, channel: readLeadChannel() } });
          reachGoal("brief_submit");
          // The visitor may have closed this draft and opened another service while awaiting the server.
          setContact((current) => current === request ? { ...EMPTY_BRIEF_CONTACT, saved: true } : current);
          setConsent(false);
          onSaved?.();
        } catch {
          setContact((current) => current === request ? contact : current);
          reachGoal("brief_error");
          setError("Заявка не отправлена. Ваши данные сохранены в форме, попробуйте ещё раз.");
        } finally {
          sending.current = false;
        }
      }}
    >
      <div className="pb-brief-contact-fields min-h-0 flex-1 px-1 py-6">
        {notice}
        <h3 className="font-display text-3xl font-extrabold leading-tight">
          {ads ? "Куда прислать расчёт настройки рекламы?" : landing ? "Куда прислать расчёт лендинга?" : corporate ? "Куда прислать расчёт сайта?" : crm ? "Куда прислать расчёт CRM?" : "Обсудим вашу задачу."}
        </h3>
        <p className="mb-6 mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {ads
            ? "Оставьте контакты. Изучим ваши ответы и свяжемся с вами, чтобы обсудить запуск."
            : landing
            ? "Оставьте контакты. Изучим ваши ответы и свяжемся с вами, чтобы обсудить стоимость и сроки."
            : corporate
              ? "Изучим ваши ответы, предложим структуру сайта и свяжемся с вами для уточнения стоимости и сроков."
              : crm
                ? "Изучим ваши ответы, предложим состав первой версии и свяжемся с вами для уточнения стоимости и сроков."
                : "Оставьте контакты. Изучим ваши ответы и свяжемся с вами в течение дня."}
        </p>
        {saved ? (
          <div role="status" className="border-t border-border py-6">
            <p className="flex items-center gap-2 font-semibold">
              <Check className="size-5" /> Заявка отправлена
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Спасибо! Мы получили ваши ответы и контакты.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div><label className="block space-y-2 text-sm font-medium">
              Имя
              <Input
                className="mt-2 h-11 rounded-lg bg-background"
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(e) => setContact({ ...contact, name: e.target.value })}
                placeholder="Как к вам обращаться"
                disabled={pending}
                onBlur={() => touch("name")}
                {...errorProps("name")}
              />
            </label>{errorText("name")}</div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><label className="block text-sm font-medium">
                Почта
                <Input
                  className="mt-2 h-11 rounded-lg bg-background"
                  type="email"
                  name="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  placeholder="you@example.ru"
                  disabled={pending}
                  onBlur={() => touch("email")}
                  {...errorProps("email")}
                />
              </label>{errorText("email")}</div>
              <div><label className="block text-sm font-medium">
                Телефон{" "}
                <span className="text-xs font-normal text-muted-foreground">необязательно</span>
                <Input
                  className="mt-2 h-11 rounded-lg bg-background"
                  type="tel"
                  name="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={32}
                  value={phone}
                  onChange={(e) => setContact({ ...contact, phone: formatRuPhone(e.target.value, phone) })}
                  placeholder="+7 (999) 000 00 00"
                  disabled={pending}
                  onBlur={() => touch("phone")}
                  {...errorProps("phone")}
                />
              </label>{errorText("phone")}</div>
            </div>
            <div className="flex items-start gap-3 pt-1">
              <Checkbox
                id="brief-consent"
                checked={consent}
                onCheckedChange={(value) => setConsent(value === true)}
                disabled={pending}
                className="mt-0.5 rounded"
              />
              <div className="min-w-0 text-xs leading-relaxed text-muted-foreground">
                <label htmlFor="brief-consent" className="cursor-pointer">
                  Даю{" "}
                  <a href="/consent" target="_blank" rel="noopener" className="text-foreground underline underline-offset-4 hover:no-underline">согласие на обработку персональных данных</a>
                </label>
                <p className="mt-1">
                  <a href="/privacy-policy" target="_blank" rel="noopener" className="text-foreground underline underline-offset-4 hover:no-underline">Политика обработки персональных данных</a>
                </p>
              </div>
            </div>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <div className="pb-brief-composer pb-quiz-contact-actions flex shrink-0 flex-wrap items-center justify-between gap-3">
        {!saved && <Button type="button" variant="ghost" disabled={pending} onClick={onBack} className="rounded-full"><ArrowLeft className="size-4" />Назад</Button>}
        {!saved && (
          <Button type="submit" disabled={!valid || pending} className="h-11 rounded-full px-5">
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <ArrowUpRight className="size-4" />
            )}
            {pending ? "Отправляем…" : submitLabel ?? "Обсудить проект"}
          </Button>
        )}

      </div>
    </form>
  );
}

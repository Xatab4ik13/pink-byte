import { useState } from "react";
import { reachGoal } from "@/lib/metrika";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowUpRight, Check, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { briefContactSchema, formatRuPhone } from "./brief-contact-model";
import { readLeadChannel } from "./lead-channel";
import { submitBriefContact } from "./brief-contact.functions";

export function BriefContactForm({ brief, onBack }: { brief: string; onBack: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const send = useServerFn(submitBriefContact);
  const valid = briefContactSchema.safeParse({ name, email, phone, consent, brief }).success;

  return (
    <form
      className="pb-brief-contact flex min-h-0 flex-1 flex-col"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!valid || pending || saved) return;
        setPending(true);
        setError("");
        try {
          await send({ data: { name, email, phone, consent, brief, channel: readLeadChannel() } });
          reachGoal("brief_submit");
          setSaved(true);
        } catch {
          setError("Заявка не отправлена. Ваши данные сохранены в форме, попробуйте ещё раз.");
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="pb-brief-contact-fields min-h-0 flex-1 px-1 py-6">
        <h3 className="font-display text-3xl font-extrabold leading-tight">
          Обсудим вашу задачу.
        </h3>
        <p className="mb-6 mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Оставьте контакты. Изучим ваши ответы и свяжемся с вами в течение дня.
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
            <label className="block space-y-2 text-sm font-medium">
              Имя
              <Input
                className="mt-2 h-11 rounded-lg bg-background"
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Как к вам обращаться"
                disabled={pending}
              />
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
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
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.ru"
                  disabled={pending}
                />
              </label>
              <label className="block text-sm font-medium">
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
                  onChange={(e) => setPhone(formatRuPhone(e.target.value, phone))}
                  placeholder="+7 (999) 000 00 00"
                  disabled={pending}
                />
              </label>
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
                  Я согласен на обработку персональных данных для обсуждения проекта и связи со
                  мной.
                </label>
                <details className="mt-1">
                  <summary className="cursor-pointer text-foreground underline underline-offset-4">
                    Условия согласия
                  </summary>
                  <p className="mt-2">
                    Разрешаю студии Pink Byte получить и хранить мои имя, почту, телефон и ответы на
                    вопросы для оценки задачи и обратной связи. Согласие не распространяется на
                    рекламные рассылки. Для отзыва согласия можно обратиться в Telegram: @pinkbyt.
                  </p>
                </details>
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
            {pending ? "Отправляем…" : "Обсудить проект"}
          </Button>
        )}

      </div>
    </form>
  );
}

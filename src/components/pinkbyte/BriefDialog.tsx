import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import robot from "@/assets/robot-brief-seated.webp";
import mark from "@/assets/mark-pb.png.asset.json";
import { Logo } from "./primitives";
import { BriefContactForm } from "./BriefContactForm";
import { EMPTY_BRIEF_CONTACT } from "./brief-contact-model";
import { useBriefViewport } from "./use-brief-viewport";
import {
  ADS_PRODUCT, ADS_SUBMIT, hasAdsSiteField,
  CORPORATE_PRODUCT, CORPORATE_SUBMIT, CRM_PRODUCT, CRM_SUBMIT, LANDING_PRODUCT, LANDING_SUBMIT, MOBILE_APP_PRODUCT,
  SHOP_PRODUCT, SHOP_SUBMIT, WEBAPP_PRODUCT, QUIZ_STEP_COUNT, canAdvanceQuiz,
  createQuizBrief, getQuizQuestions, isQuizComplete, localQuizDate,
  needsQuizNext, needsQuizText, openQuizWith, quizProgress, selectQuizOption, updateQuizAnswer,
  type BriefPreset, type QuizAnswer, type QuizState,
} from "./brief-quiz-model";
import { reachGoal } from "@/lib/metrika";
import { setUnsavedWork } from "@/lib/chunk-recovery";
import { pic } from "@/lib/responsive";
import { BRIEF_ROBOT_SIZES } from "./brief-context";
import "./brief-mobile-app.css";
import "./brief-webapp.css";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Changes on every opening and carries the product of the service page, if any. */
  visit?: { id: number; preset: BriefPreset | null };
  onCloseFocus?: () => void;
};

const draftSubmitLabels = new Map([
  [ADS_PRODUCT, ADS_SUBMIT],
  [CORPORATE_PRODUCT, CORPORATE_SUBMIT],
  [CRM_PRODUCT, CRM_SUBMIT],
  [SHOP_PRODUCT, SHOP_SUBMIT],
  [LANDING_PRODUCT, LANDING_SUBMIT],
]);

function remembersContacts(product?: string) {
  return !!product && draftSubmitLabels.has(product);
}

export default function BriefDialog({ open, onOpenChange, visit, onCloseFocus }: Props) {
  const [quiz, setQuiz] = useState<QuizState>({ step: 0, answers: [], preset: null });
  const [seenVisit, setSeenVisit] = useState(0);
  const [contactsOpened, setContactsOpened] = useState(false);
  const [standardSent, setStandardSent] = useState(false);
  const router = useRouter({ warn: false });
  const [draftOwner, setDraftOwner] = useState<string | null>(null);
  const draftContact = useState(EMPTY_BRIEF_CONTACT);
  const [draftFields, setDraftFields] = draftContact;
  const sent = standardSent || draftFields.saved;
  // Funnel goals fire once per page load, whatever the number of renders or returns to a step.
  const goals = useRef({ start: false, contacts: false });
  let { step, answers, preset } = quiz;
  if (visit && visit.id !== seenVisit) {
    // Derived during render, so the dialog never paints the product question a service page has answered.
    const newBrief = sent && (remembersContacts(quiz.answers[0]?.selected[0]) || remembersContacts(visit.preset?.product));
    const next = newBrief
      ? openQuizWith({ step: 0, answers: [], preset: null }, visit.preset)
      : sent ? quiz : openQuizWith(quiz, visit.preset);
    if (newBrief) {
      setStandardSent(false);
      setContactsOpened(false);
      setDraftFields(EMPTY_BRIEF_CONTACT);
    }
    setSeenVisit(visit.id);
    setQuiz(next);
    ({ step, answers, preset } = next);
  }
  // Answers live in this component even while the dialog is closed, so an automatic reload must wait for them.
  useEffect(() => {
    setUnsavedWork("brief", goals.current.start && !sent && (!remembersContacts(answers[0]?.selected[0]) || answers.length > 1));
    return () => setUnsavedWork("brief", false);
  }, [answers, sent]);
  const dialog = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useBriefViewport(open, dialog);
  // A draft can outlive the chosen launch date. Revisit that step instead of showing an empty final screen.
  if (step > 4 && answers[0]?.selected[0] === LANDING_PRODUCT && !sent && !draftFields.pending && !canAdvanceQuiz(4, answers)) {
    step = 4;
    setQuiz((previous) => ({ ...previous, step: 4 }));
  }
  const done = step === QUIZ_STEP_COUNT && (sent || draftFields.pending || isQuizComplete(answers));
  const question = getQuizQuestions(answers)[step];
  const answer = answers[step] ?? { selected: [], text: "" };
  const brief = useMemo(() => createQuizBrief(answers), [answers]);
  const position = quizProgress(step, !!preset);
  const filled = sent ? 1 : (position.current - 1) / position.total;
  const stepLabel = sent ? "Заявка отправлена" : `Шаг ${position.current} из ${position.total}`;
  const firstStep = preset ? 1 : 0;
  const showNext = question && needsQuizNext(question, step, answer);
  const mobileAppQuestion = !done && answers[0]?.selected[0] === MOBILE_APP_PRODUCT;
  const product = step > 0 ? answers[0]?.selected[0] : undefined;
  const webApp = product === WEBAPP_PRODUCT;
  const shop = product === SHOP_PRODUCT;
  const crm = product === CRM_PRODUCT;
  const corporate = product === CORPORATE_PRODUCT;
  const landing = product === LANDING_PRODUCT;
  const ads = product === ADS_PRODUCT;
  const adsSite = hasAdsSiteField(product, step, answer);
  const adsBudget = ads && step === 5 && needsQuizText(step, answer);
  const fieldError = answer.text.trim() && !canAdvanceQuiz(step, answers)
    ? adsSite ? "Проверьте адрес сайта. Например, example.ru."
      : adsBudget ? "Введите положительную сумму в целых рублях. Например, 30 000."
      : step === 4 ? "Выберите сегодняшнюю или более позднюю дату." : ""
    : "";
  const owner = product && remembersContacts(product) ? product : null;
  const compact = webApp || !!owner;
  const questionLayout = step === firstStep && !showNext ? "auto" : "step";
  // Reuse contact fields only for the same service on the same page, never across services.
  if (draftOwner !== owner) {
    setDraftOwner(owner);
    setDraftFields(EMPTY_BRIEF_CONTACT);
  }
  useEffect(() => {
    if (!owner) return;
    const clear = () => {
      setDraftFields(EMPTY_BRIEF_CONTACT);
      onOpenChange(false);
    };
    const unsubscribe = router?.subscribe("onResolved", ({ pathChanged }) => { if (pathChanged) clear(); });
    window.addEventListener("pagehide", clear);
    return () => {
      unsubscribe?.();
      window.removeEventListener("pagehide", clear);
    };
  }, [router, owner, setDraftFields, onOpenChange]);

  // A tap on another option, Back or Close must cancel the previous pending transition.
  const advanceTimer = useRef<number | undefined>(undefined);
  function cancelAdvance() {
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = undefined;
  }
  useEffect(() => cancelAdvance, [open, visit?.id, step]);

  function revealExtraField() {
    // Avoid moving the whole page or opening the keyboard before the user taps the field.
    const scroller = dialog.current?.querySelector<HTMLElement>(".pb-quiz-content");
    const field = scroller?.querySelector("label");
    if (!scroller || !field) return;
    const hidden = field.getBoundingClientRect().bottom + 8 - scroller.getBoundingClientRect().bottom;
    if (hidden > 0) scroller.scrollTop += hidden;
  }

  function moveTo(next: number) {
    cancelAdvance();
    setQuiz((previous) => ({ ...previous, step: next }));
    if (next === QUIZ_STEP_COUNT) {
      setContactsOpened(!owner);
      if (!goals.current.contacts) { goals.current.contacts = true; reachGoal("brief_contacts"); }
    }
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.closest(".pb-quiz-content")?.scrollTo({ top: 0 });
      if (next === 1 || next === 4 || next === 5 || (ads && next === 3)) revealExtraField();
    });
  }
  function changeAnswer(next: QuizAnswer) {
    if (!goals.current.start) { goals.current.start = true; reachGoal("brief_start"); }
    setQuiz((previous) => ({ ...previous, answers: updateQuizAnswer(previous.answers, step, next) }));
  }
  function changeProduct() {
    cancelAdvance();
    setContactsOpened(false);
    setQuiz((previous) => ({ ...previous, preset: null, step: 0, changedOn: previous.preset?.product ?? previous.changedOn ?? null }));
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }
  const choice = preset && !sent ? (
    <div className="pb-brief-choice">
      <span>Вы выбрали {preset.label}</span>
      <button type="button" disabled={!!owner && draftFields.pending} onClick={changeProduct}>Изменить</button>
    </div>
  ) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={dialog}
        data-app-brief={mobileAppQuestion ? questionLayout : undefined}
        data-landing-brief={landing ? "" : undefined}
        data-ads-brief={ads ? "" : undefined}
        data-web-brief={compact ? (done ? "contacts" : questionLayout) : undefined}
        className={`pb-brief-dialog pb-quiz-dialog gap-0 overflow-visible border-border bg-background p-0 text-foreground${done ? " pb-brief-complete" : ""}`}
        closeLabel="Закрыть бриф"
        onOpenAutoFocus={(event) => { event.preventDefault(); heading.current?.focus({ preventScroll: true }); }}
        onCloseAutoFocus={(event) => { if (onCloseFocus) { event.preventDefault(); onCloseFocus(); } }}
      >
        <div className="pb-brief-robot pointer-events-none absolute z-20" aria-label="Робот Pink Byte сидит на нижней кромке, ноги свисают наружу">
          <img {...pic(robot, BRIEF_ROBOT_SIZES)} alt="" width={768} height={832} decoding="async" className="block h-auto w-full" />
          <span key={`mouth-${step}`} className="pb-brief-mouth" />
        </div>
        <div className="pb-brief-layout">
          <aside className="pb-brief-stage" aria-label="О вашем проекте">
            <Logo className="w-28" />
            <DialogTitle className="display mt-6 text-[44px]">Обсудим<br /> ваш <span className="text-primary">проект.</span></DialogTitle>
            <DialogDescription className="mt-4 text-sm leading-relaxed text-ink-muted">
              Ответьте на несколько вопросов. Разберём задачу и предложим решение.
            </DialogDescription>
            <div className="pb-brief-notes mt-7 border-t border-ink-border pt-5">
              <p className="mb-4 text-sm font-semibold text-ink-foreground">{stepLabel}</p>
              <div className={sent ? "pb-progress-complete" : ""} role="progressbar" aria-valuemin={0} aria-valuemax={position.total} aria-valuenow={sent ? position.total : position.current - 1} aria-valuetext={stepLabel} aria-label="Прогресс заполнения">
                <div className="pb-progress-track"><div className="pb-progress-fill" style={{ transform: `scaleX(${filled})` }} /></div>
              </div>
              {done && !sent && <p role="status" className="pb-progress-ready mt-3 text-sm font-medium text-primary">Осталось оставить контакты</p>}
            </div>
          </aside>
          <div className="pb-brief-main flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-2.5 border-b border-border pb-4 pr-10">
              <span className="pb-agent-mark" aria-hidden="true"><img {...pic(mark.url, "28px")} alt="" width={28} height={28} /></span>
              <span className="text-sm font-semibold text-foreground">{done ? "Контакты для связи" : "Расскажите о проекте"}</span>
              {!sent && <span className="ml-auto shrink-0 text-xs text-muted-foreground">{position.current} / {position.total}</span>}
            </div>
            {/* Draft fields live above the dialog portal. Remount the form to require fresh consent. */}
            {(done || (contactsOpened && !owner)) && (
              <BriefContactForm
                key={`${product}-${visit?.id}`}
                brief={brief}
                hidden={!done}
                notice={choice}
                {...(owner
                  ? {
                      contactState: draftContact,
                      submitLabel: draftSubmitLabels.get(owner)!,
                      product: owner,
                    }
                  : { onSaved: () => setStandardSent(true), ...(preset?.submit ? { submitLabel: preset.submit } : {}) })}
                onBack={() => moveTo(QUIZ_STEP_COUNT - 1)}
              />
            )}
            {done ? null : question ? (
              <form className="flex min-h-0 flex-1 flex-col" onSubmit={(event) => { event.preventDefault(); if (canAdvanceQuiz(step, answers)) moveTo(step + 1); }}>
                <div className="pb-quiz-content min-h-0 flex-1 overflow-y-auto py-7">
                  {step > 0 && choice}
                  <h3 ref={heading} tabIndex={-1} className="font-display text-3xl font-extrabold leading-tight outline-none">{question.question}</h3>
                  <p className="mb-6 mt-3 text-sm leading-relaxed text-muted-foreground">{question.hint}
                    {question.example && <span className="mt-2 block">{question.example}</span>}
                  </p>
                  {!!question.options.length && (
                    <div className="pb-quiz-options" role="group" aria-label={question.question}>
                      {question.options.map((option) => {
                        const selected = answer.selected.includes(option);
                        return (
                          <button key={option} type="button" aria-pressed={selected} className="pb-quiz-option" onClick={() => {
                            cancelAdvance();
                            const next = selectQuizOption(answer, option, !!question.multiple);
                            changeAnswer(next);
                            if (!needsQuizNext(question, step, next)) {
                              advanceTimer.current = window.setTimeout(() => moveTo(step + 1), 180);
                            } else if (needsQuizText(step, next) || (!adsSite && hasAdsSiteField(product, step, next))) {
                              requestAnimationFrame(revealExtraField);
                            }
                          }}>
                            <span className={`pb-quiz-choice${question.multiple ? " pb-quiz-choice-multiple" : ""}`} aria-hidden="true">{selected && <Check className="size-3.5" />}</span>
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {(needsQuizText(step, answer) || adsSite) && (
                    <label className="mt-5 block text-sm font-medium">
                      {adsSite ? "Ссылка на сайт (необязательно)" : adsBudget ? "Рекламный бюджет в месяц, ₽"
                        : step === 2 ? (ads ? "Что и где рекламируем" : shop ? "Товары и количество" : "О вашем бизнесе")
                        : step === 4 ? "Дата запуска" : step === 5 ? "Ориентир по бюджету" : "Ваша задача"}
                      <Input
                        className="mt-2 h-12 rounded-lg bg-background text-base"
                        {...(step === 4 ? { type: "date", min: localQuizDate(), required: true } : { maxLength: 500 })}
                        inputMode={adsBudget ? "numeric" : adsSite ? "url" : undefined}
                        autoCapitalize={adsSite ? "none" : undefined}
                        aria-invalid={fieldError ? true : undefined}
                        aria-describedby={fieldError ? "brief-quiz-error" : undefined}
                        value={answer.text}
                        onChange={(event) => changeAnswer({ ...answer, text: event.target.value })}
                        placeholder={adsSite ? "example.ru" : adsBudget ? "30 000" : ads && step === 2 ? "Услуги и города"
                          : step === 4 ? undefined : step === 2
                          ? (landing || corporate ? "Что предлагаете и кому" : crm ? "Как всё устроено сейчас" : shop ? "Мебель, около 300 товаров" : webApp ? "Сдаём фотостудии в аренду" : "Например: продаём мебель")
                          : step === 5 ? (landing || corporate ? "Ваш бюджет в рублях" : "Например: 150 000 ₽") : "Коротко опишите задачу"}
                      />
                      {fieldError && (
                        <span id="brief-quiz-error" role="alert" className="mt-2 block text-sm text-destructive">
                          {fieldError}
                        </span>
                      )}
                    </label>
                  )}
                </div>
                <div className="pb-brief-composer pb-quiz-actions flex shrink-0 items-center justify-between gap-3">
                  <Button type="button" variant="ghost" disabled={step <= firstStep} onClick={() => moveTo(step - 1)} className="rounded-full"><ArrowLeft className="size-4" />Назад</Button>
                  {showNext && <Button type="submit" disabled={!canAdvanceQuiz(step, answers)} className="h-11 rounded-full px-6">{step === QUIZ_STEP_COUNT - 1 ? "К контактам" : "Далее"}<ArrowRight className="size-4" /></Button>}
                </div>
              </form>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

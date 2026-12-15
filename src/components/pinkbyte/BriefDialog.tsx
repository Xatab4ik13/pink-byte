import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import robot from "@/assets/robot-brief-seated.webp";
import mark from "@/assets/mark-pb.png.asset.json";
import { Logo } from "./primitives";
import { BriefContactForm } from "./BriefContactForm";
import { useBriefViewport } from "./use-brief-viewport";
import {
  QUIZ_STEP_COUNT, canAdvanceQuiz, createQuizBrief, getQuizQuestions, isQuizComplete,
  needsQuizNext, needsQuizText, quizSummary, selectQuizOption, updateQuizAnswer, type QuizAnswer,
} from "./brief-quiz-model";

export default function BriefDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const dialog = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useBriefViewport(open, dialog);
  const done = step === QUIZ_STEP_COUNT && isQuizComplete(answers);
  const question = getQuizQuestions(answers)[step];
  const answer = answers[step] ?? { selected: [], text: "" };
  const brief = useMemo(() => createQuizBrief(answers), [answers]);
  const summary = useMemo(() => quizSummary(answers), [answers]);
  const progress = Math.round((step / QUIZ_STEP_COUNT) * 100);

  function moveTo(next: number) {
    setStep(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.closest(".pb-quiz-content")?.scrollTo({ top: 0 });
    });
  }
  function changeAnswer(next: QuizAnswer) {
    setAnswers((previous) => updateQuizAnswer(previous, step, next));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={dialog}
        className={`pb-brief-dialog pb-quiz-dialog gap-0 overflow-visible border-border bg-background p-0 text-foreground${done ? " pb-brief-complete" : ""}`}
        onOpenAutoFocus={(event) => { event.preventDefault(); heading.current?.focus({ preventScroll: true }); }}
      >
        <div className="pb-brief-robot pointer-events-none absolute z-20" aria-label="Робот Pink Byte сидит на нижней кромке, ноги свисают наружу">
          <img src={robot} alt="" width={768} height={832} className="block h-auto w-full" />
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
              <p className="mb-4 text-sm font-semibold text-ink-foreground">{done ? "Ответы собраны" : `Шаг ${step + 1} из ${QUIZ_STEP_COUNT}`}</p>
              <div className={done ? "pb-progress-complete" : ""} role="progressbar" aria-valuemin={0} aria-valuemax={QUIZ_STEP_COUNT} aria-valuenow={step} aria-label="Прогресс опроса">
                <div className="pb-progress-track"><div className="pb-progress-fill" style={{ transform: `scaleX(${progress / 100})` }} /></div>
              </div>
              {done && <p role="status" className="pb-progress-ready mt-3 text-sm font-medium text-primary">Осталось оставить контакты</p>}
            </div>
          </aside>
          <div className="pb-brief-main flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-2.5 border-b border-border pb-4 pr-10">
              <span className="pb-agent-mark" aria-hidden="true"><img src={mark.url} alt="" width={28} height={28} /></span>
              <span className="text-sm font-semibold text-foreground">{done ? "Контакты для связи" : "Расскажите о проекте"}</span>
              {!done && <span className="ml-auto shrink-0 text-xs text-muted-foreground">{step + 1} / {QUIZ_STEP_COUNT}</span>}
            </div>
            {done ? (
              <BriefContactForm brief={brief} summary={summary} onBack={() => moveTo(QUIZ_STEP_COUNT - 1)} />
            ) : question ? (
              <form className="flex min-h-0 flex-1 flex-col" onSubmit={(event) => { event.preventDefault(); if (canAdvanceQuiz(step, answers)) moveTo(step + 1); }}>
                <div className="pb-quiz-content min-h-0 flex-1 overflow-y-auto py-7">
                  <h3 ref={heading} tabIndex={-1} className="font-display text-3xl font-extrabold leading-tight outline-none">{question.question}</h3>
                  <p className="mb-6 mt-3 text-sm leading-relaxed text-muted-foreground">{question.hint}</p>
                  {!!question.options.length && (
                    <div className="pb-quiz-options" role="group" aria-label={question.question}>
                      {question.options.map((option) => {
                        const selected = answer.selected.includes(option);
                        return (
                          <button key={option} type="button" aria-pressed={selected} className="pb-quiz-option" onClick={() => {
                            const next = selectQuizOption(answer, option, !!question.multiple);
                            changeAnswer(next);
                            if (!needsQuizNext(question, step, next)) window.setTimeout(() => moveTo(step + 1), 180);
                          }}>
                            <span className={`pb-quiz-choice${question.multiple ? " pb-quiz-choice-multiple" : ""}`} aria-hidden="true">{selected && <Check className="size-3.5" />}</span>
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {needsQuizText(step, answer) && (
                    <label className="mt-5 block text-sm font-medium">
                      {step === 2 ? "О вашем бизнесе" : step === 5 ? "Ориентир по бюджету" : "Ваша задача"}
                      <Input className="mt-2 h-12 rounded-lg bg-background text-base" maxLength={500} value={answer.text} onChange={(event) => changeAnswer({ ...answer, text: event.target.value })} placeholder={step === 2 ? "Например: продаём мебель" : step === 5 ? "Например: 150 000 ₽" : "Коротко опишите задачу"} />
                    </label>
                  )}
                </div>
                <div className="pb-brief-composer pb-quiz-actions flex shrink-0 items-center justify-between gap-3">
                  <Button type="button" variant="ghost" disabled={step === 0} onClick={() => moveTo(step - 1)} className="rounded-full"><ArrowLeft className="size-4" />Назад</Button>
                  {needsQuizNext(question, step, answer) && <Button type="submit" disabled={!canAdvanceQuiz(step, answers)} className="h-11 rounded-full px-6">{step === QUIZ_STEP_COUNT - 1 ? "К контактам" : "Далее"}<ArrowRight className="size-4" /></Button>}
                </div>
              </form>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

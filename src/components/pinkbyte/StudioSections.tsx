import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import process from "@/assets/studio-process-seamless.webp.asset.json";
import winterProcess from "@/assets/winter-process.webp";
import questions from "@/assets/studio-questions.webp.asset.json";
import { pic } from "@/lib/responsive";
import { HomePricing } from "./HomePricing";

const STEPS = [
  { title: "Задача", text: "Определяем цели и сценарии" },
  { title: "Интерфейс", text: "Согласовываем структуру и дизайн" },
  { title: "Разработка", text: "Собираем и проверяем функции" },
  { title: "Запуск", text: "Готовим проект к работе" },
];

const FAQ = [
  { question: "Можно начать без готового ТЗ?", answer: "Да. Сначала обсудим задачу и определим требования к проекту. Начать можно с брифа, даже если пока есть только идея." },
  { question: "От чего зависят сроки?", answer: "От объёма функций, сложности интерфейса и интеграций. Обсудим этапы и сроки после того, как разберём вашу задачу." },
  { question: "Можно доработать существующий проект?", answer: "Сначала посмотрим, как устроен проект и что нужно изменить. Затем предложим подход к доработке интерфейса и функций." },
  { question: "Что происходит после запуска?", answer: "Обсудим поддержку и дальнейшее развитие: исправления, новые функции и изменения под задачи бизнеса." },
  { question: "Как передаются исходники и доступы?", answer: "Порядок передачи исходников и доступов согласуем до начала работы и зафиксируем в условиях проекта." },
];

export function StudioSections({ winter = false }: { winter?: boolean }) {
  const [expanded, setExpanded] = useState<number | null>(0);

  return (
    <>
      <section id="studio" aria-labelledby="studio-title" className="container-pb pb-studio-process scroll-mt-6">
        <div className="pb-studio-heading">
          <h2 id="studio-title" className="pb-studio-title">Внимание к деталям.<br />На каждом этапе.</h2>
          <p>От первой задачи<br />до работающего проекта.</p>
        </div>
        <img
          {...pic(winter ? winterProcess : process.url, "(min-width: 1280px) 1200px, 96vw")}
          alt={
            winter
              ? "Робот Pink Byte украшает панель задач гирляндой"
              : "Хромированный робот Pink Byte работает с панелями интерфейса"
          }
          width={winter ? 1862 : 1600}
          height={winter ? 845 : 720}
          loading="lazy"
          decoding="async"
          className="pb-process-image"
        />
        <ol className="pb-process-steps">
          {STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <HomePricing />

      <section aria-labelledby="questions-title" className="container-pb pb-studio-faq">
        <div className="pb-faq-art">
          <h2 id="questions-title" className="pb-studio-title">Хороший проект<br />начинается<br />с вопросов.</h2>
          <img {...pic(questions.url, "(min-width: 768px) 430px, 92vw")} alt="Серебряное облачко с вопросом и лаймовое облачко" width={800} height={600} loading="lazy" decoding="async" />
        </div>
        <div className="pb-faq-list">
          {FAQ.map((item, index) => (
            <div key={item.question} className="pb-faq-item">
              <h3>
                <Button variant="ghost" onClick={() => setExpanded(expanded === index ? null : index)} aria-expanded={expanded === index} aria-controls={`studio-answer-${index}`} className="pb-faq-toggle">
                  <span className="pb-faq-icon" aria-hidden="true">{expanded === index ? <Minus /> : <Plus />}</span>
                  <span>{item.question}</span>
                </Button>
              </h3>
              <div id={`studio-answer-${index}`} aria-hidden={expanded !== index} data-open={expanded === index} className="pb-faq-reveal">
                <div className="pb-faq-answer-clip">
                  <p className="pb-faq-answer">{item.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

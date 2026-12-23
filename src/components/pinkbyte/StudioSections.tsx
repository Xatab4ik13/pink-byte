import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import process from "@/assets/studio-process-seamless.webp.asset.json";
import winterProcess from "@/assets/winter-process.webp";
import questions from "@/assets/studio-questions.webp.asset.json";
import { pic } from "@/lib/responsive";
import { useOpenBrief } from "./brief-context";
import { HomePricing } from "./HomePricing";
import { ClientLetters } from "./ClientLetters";

const STEPS = [
  { title: "Задача", text: "Определяем цели и сценарии" },
  { title: "Интерфейс", text: "Согласовываем структуру и дизайн" },
  { title: "Разработка", text: "Собираем и проверяем функции" },
  { title: "Запуск", text: "Готовим проект к работе" },
];

function BriefButton() {
  const openBrief = useOpenBrief();
  return (
    <button
      type="button"
      className="pb-faq-brief"
      aria-haspopup="dialog"
      title="Открыть бриф"
      onClick={(event) => openBrief(event, "/")}
    >
      брифе
    </button>
  );
}

const FAQ = [
  {
    question: "Можно начать без готового ТЗ?",
    answer:
      "Да. Допустим, вы хотите, чтобы клиент сам переносил запись, а администратор сразу видел новое время в расписании. Для первого разговора этого хватит. Детали продумаем вместе.",
  },
  {
    question: "Как узнать точную стоимость?",
    answer: (
      <>
        Если бюджет пока не определён, в <BriefButton /> выберите «Нужна ваша оценка». Мы уточним,
        что должно работать к запуску и какие сервисы нужно подключить. Состав работ и сумму
        согласуем с вами до начала разработки.
      </>
    ),
  },
  {
    question: "Стоит ли делать приложение?",
    answer:
      "Чтобы раз в год вызвать мастера, клиенту обычно хватает формы на сайте. А вот сам мастер каждый день получает задания, ездит по адресам и прикладывает фото к отчёту. Ему мобильное приложение может пригодиться куда больше.",
  },
  {
    question: "А если нет текстов и фото?",
    answer:
      "Поможем со структурой, напишем тексты и подберём изображения. Сроки для сайтов и магазинов рассчитаны на готовые материалы, поэтому время и стоимость подготовки согласуем отдельно.",
  },
  {
    question: "Успеем к нужной дате?",
    answer:
      "Назовите дату и расскажите, что к ней должно работать. Скажем, что реально успеть. Например, к выставке можно запустить каталог с формой заявки, а корзину и онлайн-оплату добавить позже.",
  },
  {
    question: "Берётесь за проекты других команд?",
    answer:
      "Пришлите ссылку и опишите задачу. Например, заказы приходят на почту, а менеджер вручную переносит их в CRM. Проверим, можно ли связать магазин с CRM напрямую, и скажем, возьмёмся ли за доработку.",
  },
  {
    question: "Передаёте исходный код и доступы?",
    answer:
      "Да, исходный код передаём вам. Ещё до начала работы зафиксируем, кто и когда получит доступ к панели управления, хостингу и другим сервисам проекта.",
  },
  {
    question: "Что входит в поддержку после запуска?",
    answer:
      "В первый месяц исправляем ошибки и вносим небольшие правки. Если промокод перестал давать скидку, разберёмся и исправим. Разработку системы промокодов с нуля оценим отдельно.",
  },
];

export function StudioSections({ winter = false }: { winter?: boolean }) {
  const [expanded, setExpanded] = useState<number | null>(0);

  return (
    <>
      <section
        id="studio"
        aria-labelledby="studio-title"
        className="container-pb pb-studio-process scroll-mt-6"
      >
        <div className="pb-studio-heading">
          <h2 id="studio-title" className="pb-studio-title">
            Внимание к деталям.
            <br />
            На каждом этапе.
          </h2>
          <p>
            От первой задачи
            <br />
            до работающего проекта.
          </p>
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
      <ClientLetters />

      <section aria-labelledby="questions-title" className="container-pb pb-studio-faq">
        <div className="pb-faq-art">
          <h2 id="questions-title" className="pb-studio-title">
            Хороший проект
            <br />
            начинается
            <br />с вопросов.
          </h2>
          <img
            {...pic(questions.url, "(min-width: 768px) 430px, 92vw")}
            alt="Серебряное облачко с вопросом и лаймовое облачко"
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="pb-faq-list">
          {FAQ.map((item, index) => (
            <div key={item.question} className="pb-faq-item">
              <h3>
                <Button
                  variant="ghost"
                  onClick={() => setExpanded(expanded === index ? null : index)}
                  aria-expanded={expanded === index}
                  aria-controls={`studio-answer-${index}`}
                  className="pb-faq-toggle"
                >
                  <span className="pb-faq-icon" aria-hidden="true">
                    {expanded === index ? <Minus /> : <Plus />}
                  </span>
                  <span>{item.question}</span>
                </Button>
              </h3>
              <div
                id={`studio-answer-${index}`}
                aria-hidden={expanded !== index}
                inert={expanded !== index}
                data-open={expanded === index}
                className="pb-faq-reveal"
              >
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

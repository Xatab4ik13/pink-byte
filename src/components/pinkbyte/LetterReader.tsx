import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { pic } from "@/lib/responsive";
import { CLIENT_LETTERS } from "./client-letters";
import "./letter-reader.css";

type Props = {
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
};

export function LetterReader({ index, onChange, onClose }: Props) {
  const [mode, setMode] = useState<"page" | "zoom" | "text">("page");
  const viewport = useRef<HTMLDivElement>(null);
  const anchor = useRef({ x: 0.5, y: 0.35 });
  const letter = CLIENT_LETTERS[index]!;
  const zoomed = mode === "zoom";
  const text = mode === "text";

  // Centre the part the visitor tapped. Native scrolling takes over at full size.
  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    el.scrollLeft = zoomed ? el.scrollWidth * anchor.current.x - el.clientWidth / 2 : 0;
    el.scrollTop = zoomed ? el.scrollHeight * anchor.current.y - el.clientHeight / 2 : 0;
  }, [mode, index, zoomed]);

  function move(step: number) {
    if (zoomed) setMode("page");
    onChange((index + step + CLIENT_LETTERS.length) % CLIENT_LETTERS.length);
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="pb-letter-reader"
        closeLabel="Закрыть письмо"
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          if (!zoomed) return;
          event.preventDefault();
          setMode("page");
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.stopPropagation();
          if (zoomed && viewport.current?.contains(event.target as Node)) return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        <DialogTitle
          className="font-display text-xl leading-tight font-bold pr-12"
          aria-live="polite"
        >
          {letter.name}
        </DialogTitle>
        <div
          ref={viewport}
          className="pb-letter-page"
          role="region"
          aria-label={text ? "Текст письма" : "Просмотр письма"}
          tabIndex={text ? 0 : undefined}
        >
          {text ? (
            <div className="space-y-4 rounded-xl bg-background p-4 text-base leading-relaxed text-foreground sm:p-8 sm:text-lg">
              {letter.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          ) : (
            <button
              type="button"
              className="pb-letter-zoom"
              aria-label={zoomed ? "Показать письмо целиком" : "Увеличить письмо"}
              aria-pressed={zoomed}
              onClick={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                anchor.current =
                  event.detail && event.target instanceof HTMLImageElement
                    ? {
                        x: (event.clientX - box.left) / box.width,
                        y: (event.clientY - box.top) / box.height,
                      }
                    : { x: 0.5, y: 0.35 };
                setMode(zoomed ? "page" : "zoom");
              }}
            >
              <img
                key={letter.id}
                {...pic(letter.full, "1200px")}
                draggable={false}
                alt={`Письмо от ${letter.name} в адрес Pink Byte`}
                onError={() => setMode("text")}
              />
              {!zoomed && (
                <span>
                  <ZoomIn aria-hidden size={20} />
                </span>
              )}
            </button>
          )}
        </div>
        <div className="pb-letter-tools flex items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            className="bg-primary text-primary-foreground px-3 sm:px-5"
            onClick={() => setMode(text ? "page" : "text")}
          >
            {text ? "К письму" : "Читать текст"}
          </button>
          <a
            href={letter.pdf}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Открыть PDF в новой вкладке"
          >
            PDF
          </a>
          <button
            type="button"
            className="ml-auto"
            aria-label="Предыдущее письмо"
            onClick={() => move(-1)}
          >
            <ArrowLeft aria-hidden size={20} />
          </button>
          <button type="button" aria-label="Следующее письмо" onClick={() => move(1)}>
            <ArrowRight aria-hidden size={20} />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

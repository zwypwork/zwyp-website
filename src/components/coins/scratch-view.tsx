"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Coin } from "@/components/brand/objects";
import { Icon } from "@/components/icons/icon";
import { useLive, useNow } from "@/components/market/hooks";
import { BackLink, EmptyState, PageLoader } from "@/components/market/page-bits";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { openScratchCard, subscribeCard } from "@/lib/firebase/coins";
import { useSettings } from "@/stores/market-store";
import type { ScratchCard } from "@/types/coins";

/** One scratch card: rub it with a finger or the mouse, or press the button. */
export function ScratchView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const card = useLive<ScratchCard | null>(id, subscribeCard, null);
  const now = useNow();

  if (card === undefined || now === 0) return <PageLoader label="Loading your card" />;
  return (
    <div className="mx-auto w-full max-w-md">
      <BackLink href="/coins" label="My coins" />
      {!card ? (
        <EmptyState title="This card isn't available" body="It may belong to someone else, or the link is wrong." />
      ) : card.state === "ready" && (card.expiresAt?.getTime() ?? 0) <= now ? (
        <EmptyState title="This card has expired" body="Scratch cards last a few days. Your next swap earns a new one." />
      ) : (
        <Card card={card} />
      )}
    </div>
  );
}

function Card({ card }: { card: ScratchCard }) {
  const { pendingHours } = useSettings();
  // Opened before this visit: there is nothing left to scratch.
  const [uncovered, setUncovered] = useState(card.state === "opened");
  const [prize, setPrize] = useState(card.state === "opened" ? { amount: card.amount ?? 0, bonus: card.bonus } : null);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const asked = useRef(false);

  // The amount comes from the server on the first scratch, never before.
  const open = useCallback(async () => {
    if (asked.current) return;
    asked.current = true;
    setAsking(true);
    setError(null);
    try {
      setPrize(await openScratchCard(card.id));
    } catch (cause) {
      asked.current = false;
      setError(problem(cause));
    } finally {
      setAsking(false);
    }
  }, [card.id]);

  const reveal = useCallback(() => {
    setUncovered(true);
    void open();
  }, [open]);

  const done = uncovered && prize;
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div>
        <h1 className="font-display text-[clamp(1.95rem,4.6vw,2.8rem)] leading-[1.05] text-balance text-ink-violet">
          {done ? `You won ${prize.amount + prize.bonus} coins` : "Scratch to see what you won"}
        </h1>
        <p className="mt-1 text-[15px] text-muted">For your swap with {card.withName}</p>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-(--radius-panel) bg-marigold">
        <div className="absolute inset-0 grid place-content-center gap-1" aria-live="polite">
          {prize ? (
            <>
              <Coin size={84} className="mx-auto mb-2" />
              <span className="font-display text-[5rem] leading-none text-ink-violet tabular-nums">+{prize.amount}</span>
              {prize.bonus > 0 && <span className="font-semibold text-ink-violet">and {prize.bonus} for your first swap</span>}
            </>
          ) : (
            asking && <span className="text-muted">Opening…</span>
          )}
        </div>
        {!(uncovered && prize) && <Foil onStart={open} onCleared={reveal} />}
      </div>

      <FormAlert message={error} />
      {done ? (
        <>
          <p className="max-w-[36ch] text-[15px] text-muted">They are pending for {pendingHours} hours, then you can spend them.</p>
          <Link href="/coins" className={buttonStyles("primary", "md")}>
            View my coins
          </Link>
        </>
      ) : (
        <Button variant="secondary" onClick={reveal} loading={asking && uncovered} loadingLabel="Opening">
          Reveal without scratching
        </Button>
      )}
    </div>
  );
}

/** Rubbed away once this much of the foil is gone. */
const CLEARED = 0.4;

function Foil({ onStart, onCleared }: { onStart: () => void; onCleared: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    context.fillStyle = "#5b21b6";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#7c3aed";
    for (let y = 14; y < canvas.height; y += 28) {
      for (let x = 14; x < canvas.width; x += 28) {
        context.beginPath();
        context.arc(x, y, 3, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalCompositeOperation = "destination-out";
    context.lineWidth = 46;
    context.lineCap = "round";
  }, []);

  function rub(event: PointerEvent<HTMLCanvasElement>) {
    const context = ref.current?.getContext("2d");
    if (!context || !last.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const to = { x: event.clientX - box.left, y: event.clientY - box.top };
    context.beginPath();
    context.moveTo(last.current.x, last.current.y);
    context.lineTo(to.x, to.y);
    context.stroke();
    last.current = to;
  }

  function stop() {
    if (!last.current) return;
    last.current = null;
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let seen = 0;
    // Every 16th pixel is plenty.
    for (let i = 3; i < data.length; i += 64) {
      seen += 1;
      if (data[i] === 0) clear += 1;
    }
    if (clear / seen > CLEARED) onCleared();
  }

  return (
    <>
      <canvas
        ref={ref}
        aria-hidden
        className="absolute inset-0 size-full cursor-grab touch-none"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const box = event.currentTarget.getBoundingClientRect();
          last.current = { x: event.clientX - box.left, y: event.clientY - box.top };
          onStart();
          rub(event);
        }}
        onPointerMove={rub}
        onPointerUp={stop}
        onPointerCancel={stop}
      />
      <Icon name="gift" className="pointer-events-none absolute right-5 bottom-5 size-8 text-lilac mix-blend-screen" />
    </>
  );
}

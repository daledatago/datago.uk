"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { StreamHandle } from "./stream-engine";

type StreamHeroProps = {
  children: ReactNode;
  slider: { from: string; to: string; label: string };
  tilesLabel: string;
  tiles: { n: string; name: string; line: string }[];
};

/**
 * The home hero: the message, centred on navy, under one arching band of
 * points. A slider moves the band between scattered and trusted; five tiles
 * light a stretch of it. The words are all on the page whether or not the
 * band draws: with no WebGL or no JavaScript the hero is the message on navy,
 * and with reduced motion the band is drawn once and stays still.
 */
export function StreamHero({ children, slider, tilesLabel, tiles }: StreamHeroProps) {
  const host = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stream = useRef<StreamHandle | null>(null);
  const still = useRef(false);
  const [order, setOrder] = useState(50);
  const [focus, setFocus] = useState(-1);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const hostElement = host.current;
    const canvasElement = canvas.current;
    if (!hostElement || !canvasElement) {
      return;
    }
    still.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let visible = true;
    let idle = 0;
    let timer = 0;

    const run = () => {
      if (!still.current) {
        stream.current?.setRunning(visible && !document.hidden);
      }
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      run();
    });
    const resizer = new ResizeObserver(() => {
      if (still.current) {
        stream.current?.drawStill();
      }
    });
    const onLost = (event: Event) => {
      event.preventDefault();
      stream.current?.setRunning(false);
      setLive(false);
    };

    const start = async () => {
      try {
        const { createStream } = await import("./stream-engine");
        if (cancelled) {
          return;
        }
        const small = window.matchMedia("(max-width: 979px)").matches;
        const handle = createStream(canvasElement, small ? 10000 : 26000);
        stream.current = handle;
        handle.setOrder(0.5);
        observer.observe(hostElement);
        resizer.observe(canvasElement);
        document.addEventListener("visibilitychange", run);
        canvasElement.addEventListener("webglcontextlost", onLost);
        if (still.current) {
          handle.drawStill();
        } else {
          run();
        }
        setLive(true);
      } catch {
        setLive(false);
      }
    };
    const schedule = () => {
      if ("requestIdleCallback" in window) {
        idle = window.requestIdleCallback(() => void start(), { timeout: 1200 });
      } else {
        timer = globalThis.setTimeout(() => void start(), 200) as unknown as number;
      }
    };
    if (document.readyState === "complete") {
      schedule();
    } else {
      window.addEventListener("load", schedule, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
      if (idle && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idle);
      }
      globalThis.clearTimeout(timer);
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", run);
      canvasElement.removeEventListener("webglcontextlost", onLost);
      stream.current?.dispose();
      stream.current = null;
    };
  }, []);

  const apply = (nextOrder: number, nextFocus: number) => {
    stream.current?.setOrder(nextOrder / 100);
    stream.current?.setFocus(nextFocus);
    if (still.current) {
      stream.current?.drawStill();
    }
  };

  const onPointer = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch" || still.current) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    stream.current?.setPointer(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
    );
  };

  return (
    <section
      className="stream"
      data-live={live ? "" : undefined}
      id="top"
      onPointerLeave={() => stream.current?.setPointer(0, 0)}
      onPointerMove={onPointer}
      ref={host}
    >
      <canvas aria-hidden="true" className="stream__canvas" ref={canvas} />
      <div aria-hidden="true" className="stream__scrim" />
      <div className="shell stream__in">
        <div className="stream__copy">{children}</div>
        <label className="stream__slider">
          <span>
            <span>{slider.from}</span>
            <span>{slider.to}</span>
          </span>
          <input
            aria-label={slider.label}
            max={100}
            min={0}
            onChange={(event) => {
              const value = Number(event.target.value);
              setOrder(value);
              apply(value, focus);
            }}
            type="range"
            value={order}
          />
        </label>
        <ul aria-label={tilesLabel} className="stream__tiles">
          {tiles.map((tile, index) => (
            <li key={tile.name}>
              <button
                aria-pressed={focus === index}
                onClick={() => {
                  const next = focus === index ? -1 : index;
                  setFocus(next);
                  apply(order, next);
                }}
                type="button"
              >
                <span className="stream__n">{tile.n}</span>
                <span className="stream__name">{tile.name}</span>
                <span className="stream__line">{tile.line}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

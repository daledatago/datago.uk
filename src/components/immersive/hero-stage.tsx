"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useField } from "./use-field";

type HeroStageProps = {
  children: ReactNode;
  poster: ReactNode;
  chapters: { name: string; body: string }[];
  label: string;
  cue: string;
  pause: string;
  play: string;
};

/** How far the field has assembled at each step: clusters, a lattice, its layers, the whole. */
const STEP_AT = [0.16, 0.44, 0.72, 1];
/** How long each step shows while the steps play in turn. */
const STEP_MS = 4200;

/**
 * The home hero. One screen: the message on the left, the field on the
 * right, and four steps beneath. The steps play in turn and the field
 * assembles with them; choosing a step, or Pause, stops the turn-taking.
 * Every step's words are on the page at all times, so nothing depends on
 * motion, on WebGL or on JavaScript.
 */
export function HeroStage({ children, poster, chapters, label, cue, pause, play }: HeroStageProps) {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const value = useRef(STEP_AT[0]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const progress = useCallback(() => value.current, []);
  const { state, field } = useField(stage, canvas, { mode: "assemble", progress });

  useEffect(() => {
    value.current = STEP_AT[step];
    field.current?.setProgress(value.current);
    stage.current?.style.setProperty("--p", String(value.current));
  }, [step, field, state]);

  /* Play only when motion is welcome, and only once the page has hydrated. */
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const start = window.setTimeout(() => setPlaying(true), 0);
      return () => window.clearTimeout(start);
    }
  }, []);

  useEffect(() => {
    if (!playing) {
      return;
    }
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setStep((current) => (current + 1) % STEP_AT.length);
      }
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  const choose = (index: number) => {
    setPlaying(false);
    setStep(index);
  };

  return (
    <section
      className="stage"
      data-field={state}
      data-playing={playing ? "" : undefined}
      id="top"
      ref={stage}
    >
      <div className="stage__pin">
        <div className="shell stage__copy">{children}</div>
        <div aria-hidden="true" className="stage__field">
          {poster}
          <canvas ref={canvas} />
        </div>
        <div className="shell stage__story">
          <div className="stage__bar">
            <p className="label" id="stage-steps">
              {cue}
            </p>
            <button
              aria-pressed={!playing}
              className="stage__toggle"
              onClick={() => setPlaying((current) => !current)}
              type="button"
            >
              {playing ? pause : play}
            </button>
          </div>
          <ol aria-label={label} className="stage__chapters">
            {chapters.map((item, index) => (
              <li data-on={index === step ? "" : undefined} key={item.name}>
                <button
                  aria-current={index === step ? "step" : undefined}
                  onClick={() => choose(index)}
                  type="button"
                >
                  <span className="stage__n">{`0${index + 1}`}</span>
                  <span className="stage__name">{item.name}</span>
                  <span className="stage__body">{item.body}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

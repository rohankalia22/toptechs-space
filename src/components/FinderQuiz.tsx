"use client";

import { useState } from "react";

export type QuizOption = { label: string; tag: string };
export type QuizStep = { q: string; options: QuizOption[] };
export type QuizResult = {
  tags: string[];
  name: string;
  why: string;
  price: string;
  url: string;
  image: string;
};

/**
 * Scores every result against the answers and returns the closest match, so
 * an unusual combination still lands somewhere sensible instead of dead-ending.
 */
function bestMatch(results: QuizResult[], answers: string[]): QuizResult {
  let best = results[0];
  let bestScore = -1;
  for (const r of results) {
    const score = r.tags.filter((t) => answers.includes(t)).length;
    if (score > bestScore) {
      best = r;
      bestScore = score;
    }
  }
  return best;
}

export default function FinderQuiz({
  steps,
  results,
}: {
  steps: QuizStep[];
  results: QuizResult[];
}) {
  const [answers, setAnswers] = useState<string[]>([]);
  const done = answers.length >= steps.length;
  const step = steps[answers.length];
  const match = done ? bestMatch(results, answers) : null;

  return (
    <div className="quiz">
      <div className="quiz-dots" aria-hidden="true">
        {steps.map((_, i) => (
          <span key={i} className={i < answers.length ? "on" : ""} />
        ))}
      </div>

      {!done && step && (
        <div>
          <p className="quiz-step">
            Question {answers.length + 1} of {steps.length}
          </p>
          <h2 className="quiz-q">{step.q}</h2>
          <div className="quiz-opts">
            {step.options.map((o) => (
              <button
                key={o.tag}
                type="button"
                className="quiz-opt"
                onClick={() => setAnswers([...answers, o.tag])}
              >
                {o.label}
              </button>
            ))}
          </div>
          {answers.length > 0 && (
            <button
              type="button"
              className="quiz-back"
              onClick={() => setAnswers(answers.slice(0, -1))}
            >
              ← Back
            </button>
          )}
        </div>
      )}

      {done && match && (
        <div>
          <p className="quiz-step">Your match</p>
          <div className="pcard is-top">
            <div className="pcard-shot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={match.image}
                alt={match.name}
                width={760}
                height={760}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="pcard-body">
              <span className="award">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 1.8l3.1 6.3 7 1-5 4.9 1.2 6.9L12 17.6 5.7 20.9 6.9 14l-5-4.9 7-1z" />
                </svg>
                Best for you
              </span>
              <p className="pcard-name">{match.name}</p>
              <p className="pcard-blurb">{match.why}</p>
              <p className="pcard-price">
                {match.price}
                <small>{match.url.includes("flipkart") ? "Flipkart" : "Amazon.in"}</small>
              </p>
              <a
                className="pcard-cta"
                href={match.url}
                target="_blank"
                rel="nofollow noopener sponsored"
              >
                Check price →
              </a>
            </div>
          </div>
          <button type="button" className="quiz-back" onClick={() => setAnswers([])}>
            Start again
          </button>
        </div>
      )}
    </div>
  );
}

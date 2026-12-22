import { describe, expect, it } from "vitest";
import {
  MOCK_CANDIDATES,
  MOCK_OFFERS,
  SAMPLE_QUIZ_QUESTIONS,
} from "../lib/mock-data";

describe("US-01 TaskD domain fixtures", () => {
  it("Given MOCK_OFFERS fixture, When reading offers list, Then it is non-empty", () => {
    const offers = MOCK_OFFERS;

    const count = offers.length;

    expect(count).toBeGreaterThan(0);
  });

  it("Given MOCK_OFFERS fixture, When checking tasks, Then at least one offer has tasks", () => {
    const offers = MOCK_OFFERS;

    const someHaveTasks = offers.some((offer) => (offer.tasks?.length ?? 0) > 0);

    expect(someHaveTasks).toBe(true);
  });

  it("Given MOCK_CANDIDATES fixture, When checking list, Then it is non-empty", () => {
    const candidates = MOCK_CANDIDATES;

    const count = candidates.length;

    expect(count).toBeGreaterThan(0);
  });

  it("Given SAMPLE_QUIZ_QUESTIONS fixture, When checking options, Then every question has a correct option", () => {
    const questions = SAMPLE_QUIZ_QUESTIONS;

    const allValid = questions.every((q) => q.options.some((opt) => opt.isCorrect));

    expect(allValid).toBe(true);
  });
});

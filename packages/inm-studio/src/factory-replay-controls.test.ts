import { describe, expect, test } from "bun:test";
import {
  FACTORY_REPLAY_KEYBOARD_STEP_TICKS,
  FACTORY_REPLAY_RANGE_STEP_TICKS,
  applyFactoryReplayCommand,
  applyFactoryReplayPlay,
  factoryReplayKeyboardCommand,
  factoryReplayPlayDescription,
  factoryReplayPlayLabel,
  isFactoryReplayAtEnd,
  isFactoryReplayPlayDisabled,
  isFactoryReplayTypingTarget,
  stepFactoryReplayTick,
} from "./factory-replay-controls";

const END = 240_000;

describe("factory replay end state", () => {
  test("Play at the end of a 240s track restarts from 0 instead of staying a no-op", () => {
    expect(isFactoryReplayAtEnd(END, END)).toBe(true);
    expect(isFactoryReplayPlayDisabled(END)).toBe(false);
    expect(factoryReplayPlayLabel(false, true)).toBe("REPLAY");
    expect(factoryReplayPlayDescription(false, true)).toBe("Replay from start");
    expect(applyFactoryReplayPlay(false, END, END)).toEqual({ playing: true, tick: 0 });
  });

  test("Play mid-track starts and Pause stops without moving the playhead", () => {
    expect(factoryReplayPlayLabel(false, false)).toBe("PLAY");
    expect(factoryReplayPlayLabel(true, false)).toBe("PAUSE");
    expect(applyFactoryReplayPlay(false, 12_000, END)).toEqual({ playing: true, tick: 12_000 });
    expect(applyFactoryReplayPlay(true, END, END)).toEqual({ playing: false, tick: END });
  });

  test("an empty track has no playable end state", () => {
    expect(isFactoryReplayAtEnd(0, 0)).toBe(false);
    expect(isFactoryReplayPlayDisabled(0)).toBe(true);
    expect(applyFactoryReplayPlay(false, 0, 0)).toEqual({ playing: true, tick: 0 });
  });
});

describe("factory replay keyboard and range steps", () => {
  test("the range steps 0.1s and J/L step 1s on a 240s track", () => {
    expect(FACTORY_REPLAY_RANGE_STEP_TICKS).toBe(100);
    expect(FACTORY_REPLAY_KEYBOARD_STEP_TICKS).toBe(1_000);
    expect(stepFactoryReplayTick(END, END, -FACTORY_REPLAY_RANGE_STEP_TICKS)).toBe(239_900);
    expect(stepFactoryReplayTick(0, END, FACTORY_REPLAY_KEYBOARD_STEP_TICKS)).toBe(1_000);
    expect(stepFactoryReplayTick(500, END, -FACTORY_REPLAY_KEYBOARD_STEP_TICKS)).toBe(0);
    expect(stepFactoryReplayTick(END - 200, END, FACTORY_REPLAY_KEYBOARD_STEP_TICKS)).toBe(END);
  });

  test("Space and K toggle or replay; J/L and arrows scrub; typing fields are ignored", () => {
    expect(factoryReplayKeyboardCommand({ key: " " })).toEqual({ kind: "toggle-play" });
    expect(factoryReplayKeyboardCommand({ key: "k" })).toEqual({ kind: "toggle-play" });
    expect(factoryReplayKeyboardCommand({ key: "j" })).toEqual({
      kind: "step",
      deltaTicks: -FACTORY_REPLAY_KEYBOARD_STEP_TICKS,
    });
    expect(factoryReplayKeyboardCommand({ key: "L" })).toEqual({
      kind: "step",
      deltaTicks: FACTORY_REPLAY_KEYBOARD_STEP_TICKS,
    });
    expect(factoryReplayKeyboardCommand({ key: "ArrowLeft" })).toEqual({
      kind: "step",
      deltaTicks: -FACTORY_REPLAY_RANGE_STEP_TICKS,
    });
    expect(factoryReplayKeyboardCommand({ key: "ArrowRight" })).toEqual({
      kind: "step",
      deltaTicks: FACTORY_REPLAY_RANGE_STEP_TICKS,
    });
    expect(factoryReplayKeyboardCommand({ key: " ", ctrlKey: true })).toBeNull();
    expect(factoryReplayKeyboardCommand({ key: " ", target: { tagName: "INPUT", type: "search" } })).toBeNull();
    expect(factoryReplayKeyboardCommand({ key: "j", target: { tagName: "TEXTAREA" } })).toBeNull();
    expect(factoryReplayKeyboardCommand({ key: "l", target: { tagName: "INPUT", type: "range" } })).toEqual({
      kind: "step",
      deltaTicks: FACTORY_REPLAY_KEYBOARD_STEP_TICKS,
    });
    expect(isFactoryReplayTypingTarget({ tagName: "INPUT", type: "text" })).toBe(true);
    expect(isFactoryReplayTypingTarget({ tagName: "INPUT", type: "range" })).toBe(false);
  });

  test("Space at end-of-track is Replay, not a silent Play", () => {
    expect(applyFactoryReplayCommand({ kind: "toggle-play" }, {
      playing: false,
      tick: END,
      maxTick: END,
    })).toEqual({ playing: true, tick: 0 });
  });
});

/** Human-scale timeline step: 0.1 s. Arrow keys and the range input use this. */
export const FACTORY_REPLAY_RANGE_STEP_TICKS = 100;
/** Faster keyboard scrub: 1 s. J and L use this. */
export const FACTORY_REPLAY_KEYBOARD_STEP_TICKS = 1000;

export const FACTORY_REPLAY_KEYBOARD_HELP =
  "Space or K play, pause, or replay from the end. J and L step 1s. Arrow keys step 0.1s.";

export type FactoryReplayPlayLabel = "PLAY" | "PAUSE" | "REPLAY";

export type FactoryReplayKeyboardCommand =
  | { kind: "toggle-play" }
  | { kind: "step"; deltaTicks: number };

export type FactoryReplayKeyEvent = {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  target?: { tagName?: string; isContentEditable?: boolean; type?: string } | EventTarget | null;
};

export function isFactoryReplayAtEnd(tick: number, maxTick: number): boolean {
  return maxTick > 0 && tick >= maxTick;
}

export function isFactoryReplayPlayDisabled(maxTick: number): boolean {
  return maxTick <= 0;
}

export function factoryReplayPlayLabel(playing: boolean, atEnd: boolean): FactoryReplayPlayLabel {
  if (playing) return "PAUSE";
  if (atEnd) return "REPLAY";
  return "PLAY";
}

export function factoryReplayPlayDescription(playing: boolean, atEnd: boolean): string {
  if (playing) return "Pause factory replay";
  if (atEnd) return "Replay from start";
  return "Play factory replay";
}

export function applyFactoryReplayPlay(
  playing: boolean,
  tick: number,
  maxTick: number,
): { playing: boolean; tick: number } {
  if (playing) return { playing: false, tick };
  if (isFactoryReplayAtEnd(tick, maxTick)) return { playing: true, tick: 0 };
  return { playing: true, tick };
}

export function clampFactoryReplayTick(tick: number, maxTick: number): number {
  if (!Number.isFinite(tick) || !Number.isFinite(maxTick) || maxTick <= 0) return 0;
  return Math.min(maxTick, Math.max(0, tick));
}

export function stepFactoryReplayTick(tick: number, maxTick: number, deltaTicks: number): number {
  return clampFactoryReplayTick(tick + deltaTicks, maxTick);
}

export function isFactoryReplayTypingTarget(target: FactoryReplayKeyEvent["target"]): boolean {
  if (target == null || typeof target !== "object") return false;
  const element = target as { tagName?: string; isContentEditable?: boolean; type?: string };
  if (element.isContentEditable) return true;
  const tag = element.tagName?.toUpperCase();
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag !== "INPUT") return false;
  return element.type !== "range";
}

export function factoryReplayKeyboardCommand(event: FactoryReplayKeyEvent): FactoryReplayKeyboardCommand | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  if (isFactoryReplayTypingTarget(event.target)) return null;
  switch (event.key) {
    case " ":
    case "k":
    case "K":
      return { kind: "toggle-play" };
    case "j":
    case "J":
      return { kind: "step", deltaTicks: -FACTORY_REPLAY_KEYBOARD_STEP_TICKS };
    case "l":
    case "L":
      return { kind: "step", deltaTicks: FACTORY_REPLAY_KEYBOARD_STEP_TICKS };
    case "ArrowLeft":
      return { kind: "step", deltaTicks: -FACTORY_REPLAY_RANGE_STEP_TICKS };
    case "ArrowRight":
      return { kind: "step", deltaTicks: FACTORY_REPLAY_RANGE_STEP_TICKS };
    default:
      return null;
  }
}

export function applyFactoryReplayCommand(
  command: FactoryReplayKeyboardCommand,
  state: { playing: boolean; tick: number; maxTick: number },
): { playing: boolean; tick: number } {
  if (command.kind === "toggle-play") {
    return applyFactoryReplayPlay(state.playing, state.tick, state.maxTick);
  }
  return {
    playing: state.playing,
    tick: stepFactoryReplayTick(state.tick, state.maxTick, command.deltaTicks),
  };
}

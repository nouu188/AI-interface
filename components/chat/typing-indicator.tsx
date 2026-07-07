import { SpikeMark } from "./spike-mark";

/**
 * "Thinking" indicator shown after a prompt is sent and while awaiting the
 * first token — the coral spike-mark breathing + slowly rotating, matching the
 * live app. Animation is disabled under reduced-motion (globals.css), leaving a
 * static coral sunburst.
 */
export function TypingIndicator() {
  return (
    <div
      className="flex items-center py-1"
      role="status"
      aria-label="Claude is thinking"
    >
      <SpikeMark className="text-coral spike-loading size-6" />
    </div>
  );
}

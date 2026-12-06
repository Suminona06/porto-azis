/**
 * Live Jakarta (GMT +7 / WIB) monospace clock formatting and lifecycle helpers.
 */

const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

export interface JakartaClockOptions {
  includeZone?: boolean;
  onTick?: (formatted: string) => void;
}

/**
 * Formats a Date instance in UTC+7 (Asia/Jakarta) as `hh:mm A (GMT +7)` (default)
 * or `hh:mm A` when `includeZone` is `false`.
 */
export function formatJakartaTime12h(
  date: Date = new Date(),
  options: Pick<JakartaClockOptions, 'includeZone'> = {},
): string {
  const shifted = new Date(date.getTime() + JAKARTA_OFFSET_MS);
  const hours24 = shifted.getUTCHours();
  const minutes = shifted.getUTCMinutes();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;

  const hh = String(hours12).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const includeZone = options.includeZone ?? true;
  return includeZone ? `${hh}:${mm} ${period} (GMT +7)` : `${hh}:${mm} ${period}`;
}

/**
 * Immediately renders the live Jakarta clock into `target` and updates whenever the minute changes.
 * Returns a cleanup callback to stop the timer.
 */
export function startJakartaClock(
  target: HTMLElement,
  onTickOrOptions?: ((formatted: string) => void) | JakartaClockOptions,
): () => void {
  const options: JakartaClockOptions =
    typeof onTickOrOptions === 'function' ? { onTick: onTickOrOptions } : (onTickOrOptions ?? {});
  const includeZone = options.includeZone ?? true;
  let lastRendered = '';

  const render = () => {
    const formatted = formatJakartaTime12h(new Date(), { includeZone });
    if (formatted !== lastRendered) {
      lastRendered = formatted;
      target.textContent = formatted;
      options.onTick?.(formatted);
    }
  };

  render();
  const intervalId = window.setInterval(render, 1000);

  return () => {
    window.clearInterval(intervalId);
  };
}

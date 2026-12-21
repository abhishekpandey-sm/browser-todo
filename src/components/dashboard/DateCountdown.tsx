
import { getDateLabel } from "../../utils/date";
import type { CountdownData } from "../../types";

type DateCountdownProps = {
  countdown: CountdownData;
};

export default function DateCountdown({
  countdown,
}: DateCountdownProps) {
  return (
    <section className="date-row">
      <div className="date-info">
        <span className="eyebrow">YOUR DAY</span>
        <h2>{getDateLabel()}</h2>
      </div>

      <div className="countdown">
        <span className="eyebrow">NEXT DAY IN</span>

        <strong style={{ color: countdown.color }}>
          {countdown.text}
        </strong>

        <span className="countdown-caption">
          HOURS : MINUTES : SECONDS
        </span>
      </div>
    </section>
  );
}

import Icon from "@/components/Icon";

// Parts of the privacy page: the summary panel, the warning callout and the
// "What we never do" list. Server-safe.

export function PrivacySummary({ children, points }: { children: React.ReactNode; points: string[] }) {
  return (
    <div className="reveal mt-4 flex flex-col gap-[18px] rounded-[28px] bg-sage-soft p-6 md:p-7">
      <p className="m-0 max-w-[760px] text-lg leading-relaxed text-forest">{children}</p>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4">
        {points.map(point => (
          <li key={point} className="flex flex-col gap-1.5 rounded-2xl bg-paper p-5">
            <span className="font-serif text-[26px] leading-none">No</span>
            <span className="text-[15px] text-body">{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WarningCallout({ children }: { children: React.ReactNode }) {
  return (
    <div className="callout reveal flex gap-4 rounded-card border border-warn-line bg-warn-bg px-6 py-[22px]">
      <Icon name="warning" size={22} strokeWidth={1.8} className="mt-0.5 shrink-0 text-clay" />
      <p className="m-0 text-[17px] leading-relaxed text-warn-ink">{children}</p>
    </div>
  );
}

export function NeverList({ items }: { items: string[] }) {
  return (
    <ul className="never">
      {items.map(item => (
        <li key={item}>
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-forest text-paper" aria-hidden="true">
            <Icon name="close" size={14} strokeWidth={2.2} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

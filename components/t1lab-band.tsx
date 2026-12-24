// 1型の本人・家族をラボへ案内する帯（2026-12-25：月に約270人が来るのに、ラボへの入口が1つも無かった）
export function T1LabBand() {
  return (
    <section aria-labelledby="t1lab-h" className="border-b border-foreground bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="kicker text-tomato">1型糖尿病のご本人・ご家族へ</p>
          <h2 id="t1lab-h" className="mt-1 font-serif text-2xl font-extrabold">診察で聞きそびれたことを、専門医に質問できる場所。</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-foreground/75">
            Dr.いわたつの1型糖尿病ラボ（有料の会員制）。よくある悩みへの答えと会員ページの見本は、登録なしで見られます。
          </p>
        </div>
        <a
          href="https://t1-lab.vercel.app/?utm_source=medapp&utm_medium=referral&utm_campaign=home_band"
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-foreground px-7 py-3.5 text-[15px] font-bold text-background transition-colors hover:bg-tomato"
        >
          1型ラボをのぞいてみる
        </a>
      </div>
    </section>
  );
}

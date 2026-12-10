export default async function run(page, ui) {
  const call = (method) =>
    page.evaluate(async (m) => {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentRank: "epic", currentStars: 0, desiredRank: "legend", targetStars: 5,
          heroSpam: false, heroName: "", method: m, identity: "hide",
        }),
      });
      const body = await res.text();
      let json = null;
      try { json = JSON.parse(body); } catch {}
      return {
        status: res.status,
        mode: json?.mode ?? null,
        error: json?.error ?? null,
        hasCheckoutUrl: Boolean(json?.checkoutUrl),
        hasQrImage: Boolean(json?.qrImage),
        reference: json?.reference ?? null,
        raw: body.slice(0, 300),
      };
    }, method);

  return {
    gcash: await call("gcash"),
    qrph: await call("qrph"),
  };
}

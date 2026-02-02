import { NextResponse } from "next/server";

function uniqBy<T>(items: T[], keyFn: (t: T) => string) {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const it of items) {
    const k = keyFn(it);
    if (!k) continue;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(it);
  }
  return out;
}

function chunk<T>(arr: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export async function GET(request: Request) {
  const apiKey = process.env.NEWS_API_KEY;
  try {
    if (!apiKey) {
      return NextResponse.json(
        { error: "NEWS_API_KEY is not set on the server. Add it to your .env / deployment env vars." },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    // NewsData supports comma-separated country/language codes.
    // Defaults: India + major global markets, English + Hindi.
    const countries = searchParams.get("countries") || "in,us,gb,ca,au";
    const languages = searchParams.get("languages") || "en,hi";
    const category = searchParams.get("category");

    // Provider limit: max 5 country codes per request.
    const countryList = countries
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    const batches = chunk(countryList.length ? countryList : ["in"], 5);
    const responses = await Promise.all(
      batches.map(async (batch) => {
        const qs = new URLSearchParams({
          apikey: apiKey,
          country: batch.join(","),
          language: languages,
        });
        if (category) qs.set("category", category);
        const res = await fetch(`https://newsdata.io/api/1/latest?${qs.toString()}`);
        const data = await res.json();
        return { res, data };
      })
    );

    // If any batch failed, surface the first provider error
    const failed = responses.find((r) => !r.res.ok);
    if (failed) {
      return NextResponse.json(
        { error: failed.data?.message || "News provider error", raw: failed.data },
        { status: failed.res.status }
      );
    }

    const all = responses.flatMap((r) => r.data?.results || []);
    const deduped = uniqBy(all, (a: any) => a?.article_id || a?.link || a?.url || "");
    return NextResponse.json({ articles: deduped });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}

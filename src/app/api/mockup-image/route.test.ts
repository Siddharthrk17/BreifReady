import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/mockup-image QuiverAI integration", () => {
  const originalQuiverKey = process.env.QUIVER_API_KEY;
  const originalQuiverModel = process.env.QUIVER_MODEL;
  const originalGeminiKey = process.env.GEMINI_API_KEY;
  const originalGoogleKey = process.env.GOOGLE_API_KEY;
  const originalFetch = global.fetch;

  afterEach(() => {
    if (originalQuiverKey === undefined) delete process.env.QUIVER_API_KEY;
    else process.env.QUIVER_API_KEY = originalQuiverKey;
    if (originalQuiverModel === undefined) delete process.env.QUIVER_MODEL;
    else process.env.QUIVER_MODEL = originalQuiverModel;
    if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalGeminiKey;
    if (originalGoogleKey === undefined) delete process.env.GOOGLE_API_KEY;
    else process.env.GOOGLE_API_KEY = originalGoogleKey;
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  function makeReq(body: unknown) {
    return new Request("http://localhost:3000/api/mockup-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  const validBody = {
    sources: [
      {
        id: "src-1",
        label: "Original request",
        text: "We need a clean bakery website with Home, Menu, and Contact pages.",
        kind: "request",
        createdAt: "2026-12-29T12:00:00.000Z",
      },
    ],
    items: [
      {
        id: "item-1",
        category: "pages",
        title: "Pages",
        value: "Home, Menu, Contact",
        status: "confirmed",
        quote: "Home, Menu, and Contact pages",
        sourceLabel: "Original request",
        manuallyEdited: false,
      },
    ],
    viewport: "desktop" as const,
  };

  it("returns 400 on invalid request body", async () => {
    const res = await POST(makeReq({ sources: [] }));
    expect(res.status).toBe(400);
  });

  it("generates an SVG data URL via QuiverAI and flags sandbox responses", async () => {
    process.env.QUIVER_API_KEY = "sk_test_example123";
    process.env.QUIVER_MODEL = "arrow-2.5";
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_API_KEY;

    const mockSvg =
      '<svg data-quiverai-sandbox="true" xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#fff"/></svg>';

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [{ mime_type: "image/svg+xml", svg: mockSvg }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    global.fetch = fetchMock;

    const res = await POST(makeReq(validBody));
    expect(res.status).toBe(200);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.quiver.ai/v1/svgs/generations");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer sk_test_example123"
    );

    const payload = (await res.json()) as {
      image: {
        dataUrl: string;
        mimeType: string;
        engine: string;
        model: string;
        viewport: string;
        note: string;
      };
    };
    expect(payload.image.engine).toBe("quiver-svg");
    expect(payload.image.mimeType).toBe("image/svg+xml");
    expect(payload.image.model).toBe("arrow-2.5");
    expect(payload.image.viewport).toBe("desktop");
    expect(payload.image.dataUrl.startsWith("data:image/svg+xml;base64,")).toBe(true);
    const decoded = Buffer.from(
      payload.image.dataUrl.replace("data:image/svg+xml;base64,", ""),
      "base64"
    ).toString("utf8");
    expect(decoded).toBe(mockSvg);
    expect(payload.image.note).toContain("sandbox mode");
  });

  it("surfaces QuiverAI errors cleanly when GEMINI_API_KEY is not configured", async () => {
    process.env.QUIVER_API_KEY = "sk_test_badkey";
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_API_KEY;

    global.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "Unauthorized API key" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    );

    const res = await POST(makeReq(validBody));
    expect(res.status).toBe(401);
    const body = (await res.json()) as { error: string; code: string };
    expect(body.code).toBe("AUTH_ERROR");
    expect(body.error).toContain("Unauthorized API key");
  });
});

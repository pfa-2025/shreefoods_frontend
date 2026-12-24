import { describe, expect, it } from "vitest";
import { analyticsUrl, isUntracked, scrubOrderTokens } from "./analytics";

describe("analyticsUrl", () => {
  it("never passes on an order token", () => {
    expect(analyticsUrl("https://x.test/order/s3cret")).toBe("https://x.test/order/private");
    expect(analyticsUrl("https://x.test/order/s3cret/confirmation")).toBe("https://x.test/order/private/confirmation");
  });

  it("keeps campaign parameters and drops everything else", () => {
    expect(analyticsUrl("https://x.test/menu?utm_source=insta&token=s3cret#top")).toBe("https://x.test/menu?utm_source=insta");
  });
});

describe("isUntracked", () => {
  it("excludes only the admin area", () => {
    expect(isUntracked("/admin")).toBe(true);
    expect(isUntracked("/admin/reset-password")).toBe(true);
    expect(isUntracked("/menu")).toBe(false);
  });
});

describe("scrubOrderTokens", () => {
  it("cleans plain and encoded addresses, and leaves other parameters alone", () => {
    expect(scrubOrderTokens("dr=https%3A%2F%2Fx.test%2Forder%2Fs3cret%2Fconfirmation&en=page_view")).toBe("dr=https%3A%2F%2Fx.test%2Forder%2Fprivate%2Fconfirmation&en=page_view");
    expect(scrubOrderTokens("dr=https://x.test/order/s3cret&en=scroll\nen=click")).toBe("dr=https://x.test/order/private&en=scroll\nen=click");
  });
});

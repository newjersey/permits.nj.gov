import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import type { PermitInput } from "../schemas/project.ts";
import { buildPermit } from "../test/factories.ts";
import PermitCard from "./PermitCard.astro";

const copy = {
  chipOne: "one waiting",
  chipMany: "{count} waiting",
  alertHeading: "Action heading",
  alertMessage: "{agency} asked about {step} on {date}",
  alertMessageNoDate: "{agency} asked about {step}",
};

const steps = [{ name: "Application" }, { name: "Technical Review" }];

const render = async (requests: PermitInput["requests"]) => {
  const container = await AstroContainer.create();
  const permit = buildPermit({ agency: "DOT", status: "In Review", steps, requests });
  return container.renderToString(PermitCard, { props: { permit, applicantActionCopy: copy } });
};

describe("PermitCard", () => {
  it("shows the applicant action alert for an open request, keeping the status badge", async () => {
    const html = await render([{ step: "Technical Review", sentDate: "2026-09-10" }]);
    expect(html).toMatch(/<h3 class="usa-alert__heading"[^>]*>Action heading<\/h3>/);
    expect(html).toContain("DOT asked about Technical Review on Sep 10, 2026");
    expect(html).toContain(">In Review</span>");
    expect(html).not.toContain('role="alert"');
  });

  it("shows no alert once the request is answered", async () => {
    const html = await render([
      { step: "Technical Review", sentDate: "2026-09-10", responseDate: "2026-09-20" },
    ]);
    expect(html).not.toContain("usa-alert");
  });
});

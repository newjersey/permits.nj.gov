import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, it } from "vitest";
import ApplicantActionChip from "./ApplicantActionChip.astro";

const copy = {
  chipOne: "one waiting",
  chipMany: "{count} waiting",
  alertHeading: "heading",
  alertMessage: "{agency} {step} {date}",
  alertMessageNoDate: "{agency} {step}",
};

it("shows the chip only when permits are waiting", async () => {
  const container = await AstroContainer.create();
  const render = (count: number) =>
    container.renderToString(ApplicantActionChip, { props: { copy, count } });
  expect(await render(0)).not.toContain("applicant-action-chip");
  expect(await render(2)).toContain("2 waiting");
});

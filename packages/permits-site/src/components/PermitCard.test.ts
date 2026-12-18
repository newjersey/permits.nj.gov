import { describe, expect, it } from "vitest";
import { renderAstroComponent } from "../test/astroHelpers.ts";
import { buildPermit } from "../test/factories.ts";
import PermitCard from "./PermitCard.astro?container";

describe(PermitCard, () => {
  it("adds the DEP activity number along with screen reader text when a DEP activity number is present", async () => {
    const permit = buildPermit();
    const card = await renderAstroComponent(PermitCard, {
      props: { permit, activityNumberLabel: "DEP activity number" },
    });

    const activityNumberContainer = card.querySelector(".permit-card__activity-number");
    const agencyLineContainer = card.querySelector(".permit-card__agency");
    const agencyLineText = agencyLineContainer?.textContent;
    const screenReaderTextContainer = agencyLineContainer?.querySelector(".usa-sr-only");
    const screenReaderText = screenReaderTextContainer?.textContent;

    expect(activityNumberContainer).not.toBeNull();
    expect(agencyLineText).toContain(permit.depActivityNumber);
    expect(screenReaderTextContainer).not.toBeNull();
    expect(screenReaderText).toBe("DEP activity number ");
  });

  it("omits the DEP activity number and relevant containers when a DEP activity number is not present", async () => {
    const permit = buildPermit({ depActivityNumber: undefined });
    const card = await renderAstroComponent(PermitCard, {
      props: { permit, activityNumberLabel: "DEP activity number" },
    });

    const activityNumberContainer = card.querySelector(".permit-card__activity-number");
    const agencyLineContainer = card.querySelector(".permit-card__agency");
    const screenReaderTextContainer = agencyLineContainer?.querySelector(".usa-sr-only");

    expect(activityNumberContainer).toBeNull();
    expect(screenReaderTextContainer).toBeNull();
  });
});

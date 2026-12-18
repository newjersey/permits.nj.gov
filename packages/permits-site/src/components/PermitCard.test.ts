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

  it("uses the step-state 'Received' for completed 'Application' permit steps", async () => {
    const permit = buildPermit({
      steps: [{ name: "Application", startedDate: "2025-01-01", completedDate: "2025-02-02" }],
    });
    const permitCard = await renderAstroComponent(PermitCard, { props: { permit } });
    const stepInfoList = permitCard.querySelectorAll(".permit-step__date");
    expect(stepInfoList).toHaveLength(1);
    expect(stepInfoList[0]?.textContent).toBe("Received Feb 2, 2025");
  });

  it("uses the step-state 'Completed' for any other type of completed permit steps", async () => {
    const permit = buildPermit({
      steps: [{ name: "Technical Review", startedDate: "2025-01-01", completedDate: "2025-02-02" }],
    });
    const permitCard = await renderAstroComponent(PermitCard, { props: { permit } });
    const stepInfoList = permitCard.querySelectorAll(".permit-step__date");
    expect(stepInfoList).toHaveLength(1);
    expect(stepInfoList[0]?.textContent).toBe("Completed Feb 2, 2025");
  });
});

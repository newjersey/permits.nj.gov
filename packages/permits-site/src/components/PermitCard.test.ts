import { getByRole, queryByRole } from "@testing-library/dom";
import { describe, expect, it } from "vitest";
import { renderAstroComponent } from "../test/astroHelpers.ts";
import { buildPermit } from "../test/factories.ts";
import PermitCard from "./PermitCard.astro?container";

describe(PermitCard, () => {
  describe("openRequest", () => {
    const APPLICANT_ACTION_COPY = {
      chipOne: "one waiting",
      chipMany: "{count} waiting",
      alertHeading: "Action heading",
      alertMessage: "{agency} asked about {step} on {date}",
      alertMessageNoDate: "{agency} asked about {step}",
    };
    const STEPS = [{ name: "Application" }, { name: "Technical Review" }];

    it("shows the applicant action alert for an open request, keeping the status badge", async () => {
      const requests = [{ step: "Technical Review", sentDate: "2026-09-10" }];
      const permit = buildPermit({ agency: "DOT", status: "In Review", steps: STEPS, requests });
      const permitCard = await renderAstroComponent(PermitCard, {
        props: { permit, applicantActionCopy: APPLICANT_ACTION_COPY },
      });

      const heading = getByRole(permitCard, "heading", { level: 3, name: "Action heading" });
      expect(heading.classList).toContain("usa-alert__heading");
      expect(permitCard.querySelector(".usa-alert__text")?.textContent).toBe(
        "DOT asked about Technical Review on Sep 10, 2026",
      );
      expect(permitCard.querySelector(".permit-badge")?.textContent).toBe("In Review");
      expect(queryByRole(permitCard, "alert")).toBeNull();
    });

    it("shows no alert once the request is answered", async () => {
      const requests = [
        { step: "Technical Review", sentDate: "2026-09-10", responseDate: "2026-09-20" },
      ];
      const permit = buildPermit({ agency: "DOT", status: "In Review", steps: STEPS, requests });
      const permitCard = await renderAstroComponent(PermitCard, {
        props: { permit, applicantActionCopy: APPLICANT_ACTION_COPY },
      });

      expect(permitCard.querySelector(".usa-alert")).toBeNull();
    });
  });

  describe("activity number", () => {
    it("adds the activity number along with screen reader text when an activity number is present", async () => {
      const permit = buildPermit();
      const permitCard = await renderAstroComponent(PermitCard, {
        props: { permit, activityNumberLabel: "Activity number" },
      });

      const activityNumberContainer = permitCard.querySelector(".permit-card__activity-number");
      const agencyLineContainer = permitCard.querySelector(".permit-card__agency");
      const agencyLineText = agencyLineContainer?.textContent;
      const screenReaderTextContainer = agencyLineContainer?.querySelector(".usa-sr-only");
      const screenReaderText = screenReaderTextContainer?.textContent;

      expect(activityNumberContainer).not.toBeNull();
      expect(agencyLineText).toContain(permit.depActivityNumber);
      expect(screenReaderTextContainer).not.toBeNull();
      // Note that the element includes a trailing space because Astro's default `compressHTML: jsx`
      // setting incorrectly removes spacing between the usa-sr-only span and the activity number
      expect(screenReaderText).toBe("Activity number ");
    });

    it("omits the activity number and relevant containers when an activity number is not present", async () => {
      const permit = buildPermit({ depActivityNumber: undefined });
      const permitCard = await renderAstroComponent(PermitCard, {
        props: { permit, activityNumberLabel: "Activity number" },
      });

      const activityNumberContainer = permitCard.querySelector(".permit-card__activity-number");
      const agencyLineContainer = permitCard.querySelector(".permit-card__agency");
      const screenReaderTextContainer = agencyLineContainer?.querySelector(".usa-sr-only");

      expect(activityNumberContainer).toBeNull();
      expect(screenReaderTextContainer).toBeNull();
    });

    it("gives a clean info-line when the activity number is present", async () => {
      const permit = buildPermit({ depActivityNumber: "LUP260001" });
      const permitCard = await renderAstroComponent(PermitCard, {
        props: { permit, activityNumberLabel: "Activity number" },
      });

      const agencyLine = permitCard.querySelector(".permit-card__agency");
      expect(agencyLine?.textContent).toBe(
        "DEP · Watershed & Land Management · Activity number LUP260001",
      );
    });

    it("gives a clean info-line when the activity number is not present", async () => {
      const permit = buildPermit({ depActivityNumber: undefined });
      const permitCard = await renderAstroComponent(PermitCard, {
        props: { permit, activityNumberLabel: "Activity number" },
      });

      const agencyLine = permitCard.querySelector(".permit-card__agency");
      expect(agencyLine?.textContent).toBe("DEP · Watershed & Land Management");
    });
  });

  describe("step state", () => {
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
        steps: [
          { name: "Technical Review", startedDate: "2025-01-01", completedDate: "2025-02-02" },
        ],
      });
      const permitCard = await renderAstroComponent(PermitCard, { props: { permit } });
      const stepInfoList = permitCard.querySelectorAll(".permit-step__date");
      expect(stepInfoList).toHaveLength(1);
      expect(stepInfoList[0]?.textContent).toBe("Completed Feb 2, 2025");
    });
  });
});

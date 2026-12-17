import { defineHastPlugin } from "satteri";
import { SITE_URL } from "./constants.ts";

const SITE_HOSTNAME = new URL(SITE_URL).hostname;

export const hastExternalLinks = defineHastPlugin({
  name: "hast-external-links",
  element: {
    filter: ["a"],
    visit(node, context) {
      const nodeHref = node.properties.href;
      if (!nodeHref || !URL.canParse(nodeHref, SITE_URL)) return;
      const nodeUrl = new URL(nodeHref, SITE_URL);
      // Check for URLs with the http(s) protocols, excluding any permits.nj.gov links
      if (
        (nodeUrl.protocol === "http:" || nodeUrl.protocol === "https:") &&
        ![SITE_HOSTNAME, `www.${SITE_HOSTNAME}`].includes(nodeUrl.hostname)
      ) {
        context.setProperty(node, "className", ["usa-link", "usa-link--external"]);
        context.setProperty(node, "target", "_blank");
        context.setProperty(node, "rel", ["noopener", "noreferrer"]);
      }
    },
  },
});

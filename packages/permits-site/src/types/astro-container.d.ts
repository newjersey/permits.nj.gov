/**
 * Astro types `.astro` imports correctly, but the experimental Container API doesn't yet export a
 * type covering the `?container` query imports used by `renderComponent`. This type fills that gap.
 *
 * Revisit if this is still needed in the future.
 */
declare module "*.astro?container" {
  import type { experimental_AstroContainer } from "astro/container";

  const component: Parameters<experimental_AstroContainer["renderComponent"]>[0];
  export default component;
}

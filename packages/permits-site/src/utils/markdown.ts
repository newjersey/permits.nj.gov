import type { Loader, LoaderContext } from "astro/loaders";

const renderBodies = async (
  value: unknown,
  renderMarkdown: LoaderContext["renderMarkdown"],
): Promise<unknown> => {
  if (Array.isArray(value)) {
    return Promise.all(value.map((item) => renderBodies(item, renderMarkdown)));
  }
  if (value && typeof value === "object") {
    const entries = await Promise.all(
      Object.entries(value).map(async ([key, child]) =>
        key === "body" && typeof child === "string"
          ? [key, (await renderMarkdown(child)).html]
          : [key, await renderBodies(child, renderMarkdown)],
      ),
    );
    return Object.fromEntries(entries);
  }
  return value;
};

// Renders every string `body` field to HTML with Astro's markdown pipeline before the schema runs,
// so components that display `body` must insert it with `set:html`.
export const withMarkdownBodies = (loader: Loader): Loader => ({
  ...loader,
  load: (context) =>
    loader.load({
      ...context,
      parseData: async (props) =>
        context.parseData({
          ...props,
          data: (await renderBodies(props.data, context.renderMarkdown)) as typeof props.data,
        }),
    }),
});

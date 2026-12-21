import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { JSDOM } from "jsdom";

type AstroComponentFactory = Parameters<AstroContainer["renderComponent"]>[0];
type ContainerRenderOptions = Parameters<AstroContainer["renderComponent"]>[1];

export const renderAstroComponent = async (
  component: AstroComponentFactory,
  options?: ContainerRenderOptions,
): Promise<HTMLElement> => {
  const container = await AstroContainer.create();
  const html = await container.renderComponent(component, options);
  return new JSDOM(html).window.document.body;
};

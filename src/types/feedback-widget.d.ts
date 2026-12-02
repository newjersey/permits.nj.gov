/**
 * The published widget bundle ships no types. It is imported only for its side
 * effect of registering the `<feedback-widget>` custom element.
 */
declare module "@newjersey/feedback-widget/feedback-widget.min.js";

interface ImportMetaEnv {
  readonly PUBLIC_FEEDBACK_WIDGET_MODE?: string;
}

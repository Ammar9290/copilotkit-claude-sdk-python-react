"use client";

/**
 * `createCatalog` is what you hand to the provider.
 *
 * `includeBasicCatalog: true` merges CopilotKit's built-ins (Column, Row,
 * Text, Image, Card, Button, List, Tabs, …) so the LLM can compose custom and
 * basic components interchangeably. Where a name collides (Card) the
 * definition in this catalog wins.
 * CHANGED: the doc no longer overrides Row/Column/Text, so neither do we.
 */
import { createCatalog } from "@copilotkit/a2ui-renderer";

import { myDefinitions } from "./definitions";
import { myRenderers } from "./renderers";

export const myCatalog = createCatalog(myDefinitions, myRenderers, {
  catalogId: "declarative-gen-ui-catalog",
  includeBasicCatalog: true,
});

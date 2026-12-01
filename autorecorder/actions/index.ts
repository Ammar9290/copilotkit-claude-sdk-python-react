/**
 * Page id -> action. Pages not listed run the standard prompt-and-reply take.
 * Claude Agent SDK (Python) + React (CLS). Only working pages are filmed; a take that fails is not delivered.
 * Page-specific takes are the source harness's own (Claude-SDK-Py autorecorder/actions/*.action.ts); the shared
 * helpers ported from the CLT harness are in ./cls.actions.ts.
 */
import { type ActionContext, type PageActionHandler, type PageRecordConfig } from '../core/types';
import { runStandardAction } from '../core/actions';
import { type Page } from 'playwright';

import { waitForPageReady } from '../core/page-ready';
import { runKeyboardSendAction } from './cls.actions';

import { runA2uiAction } from './a2ui.action';
import { runAgentConfigAction } from './agent-config.action';
import { runChatControlsAction } from './chat-controls.action';
import { runComponentsAction } from './components.action';
import { runDeclarativeUiAction } from './declarative-ui.action';
import { runThreadsAction } from './threads.action';
import { runFrontendToolsAction } from './frontend-tools.action';
import { runGovernedAction } from './governed-action.action';
import { runHeadlessUiAction } from './headless-ui.action';
import { runHumanInTheLoopAction } from './human-in-the-loop.action';
import { runMultimodalAction } from './multimodal.action';
import { runOpenGenUiAction } from './open-gen-ui.action';
import { runProgrammaticAction } from './programmatic.action';
import { runReasoningAction } from './reasoning.action';
import { runSharedStateAction } from './shared-state.action';
import { runSlotsAction } from './slots.action';
import { runToolBasedAction } from './tool-based.action';
import { runToolRenderingAction } from './tool-rendering.action';
import { runVoiceAction } from './voice.action';

/** Keys are page ids from `config/pages.config.ts`. Doctor flags any orphans. */
export const ACTION_MAP: Record<string, PageActionHandler> = {
  'custom-look-and-feel-slots': runSlotsAction,
  'custom-look-and-feel-headless-ui': runHeadlessUiAction,
  'custom-look-and-feel-reasoning-messages': runReasoningAction,
  'custom-look-and-feel-markdown': runKeyboardSendAction,
  'prebuilt-components-chat-controls': runChatControlsAction,
  'prebuilt-components-threads-drawer': runThreadsAction,
  'headless-threads': runThreadsAction,
  'multimodal-attachments': runMultimodalAction,
  voice: runVoiceAction,
  'generative-ui-reasoning': runReasoningAction,
  'generative-ui-tool-based': runToolBasedAction,
  'generative-ui-tool-rendering': runToolRenderingAction,
  'generative-ui-a2ui-dynamic-schema': runA2uiAction,
  'generative-ui-a2ui-fixed-schema': runA2uiAction,
  'generative-ui-json-render': runDeclarativeUiAction,
  'generative-ui-hashbrown': runDeclarativeUiAction,
  'generative-ui-components': runComponentsAction,
  'generative-ui-components-surfaces': runComponentsAction,
  'generative-ui-components-catalogs': runComponentsAction,
  'generative-ui-components-standard-catalog': runComponentsAction,
  'generative-ui-components-state-and-actions': runComponentsAction,
  'generative-ui-components-theming': runComponentsAction,
  'generative-ui-components-transports': runComponentsAction,
  'generative-ui-components-markdown-mode': runComponentsAction,
  'generative-ui-open-generative-ui': runOpenGenUiAction,
  'frontend-tools': runFrontendToolsAction,
  'human-in-the-loop': runHumanInTheLoopAction,
  'human-in-the-loop-use-interrupt': runHumanInTheLoopAction,
  'human-in-the-loop-headless': runHumanInTheLoopAction,
  'human-in-the-loop-governed-actions': runGovernedAction,
  'programmatic-control': runProgrammaticAction,
  'shared-state': runSharedStateAction,
  'agent-config': runAgentConfigAction,
};

export async function executePageAction(
  page: Page,
  config: PageRecordConfig,
  rootPath: string,
  ctx: ActionContext,
): Promise<void> {
  if (!config.docOnly) await waitForPageReady(page, { label: config.id });

  const handler = ACTION_MAP[config.id] ?? runStandardAction;
  await handler(page, config, rootPath, ctx);
}

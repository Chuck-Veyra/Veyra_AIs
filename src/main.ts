import { Devvit } from '@devvit/public-api';
import { VeyraCore } from './core/veyraCore.js';

/**
 * 1. Configure Devvit runtime
 * Enables necessary APIs for Reddit interaction, persistent storage, 
 * and external AI model communication.
 */
Devvit.configure({ 
    redditAPI: true, 
    redis: true, 
    http: true 
});

/**
 * 2. Add Settings
 * Configures the secure storage for the Gemini API key.
 */
Devvit.addSettings([
  {
    type: 'string',
    name: 'gemini_api_key',
    label: 'Gemini API Key (Google AI Studio)',
    isSecret: true,
    scope: 'App',
  },
]);

/**
 * 3. Scheduler Job: Proactive Synthesis
 * A recurring background task that allows Veyra to process accumulated
 * data and generate community insights or actions independent of user activity.
 */
Devvit.addSchedulerJob({
  name: 'veyra_synthesis_job',
  onRun: async (_, context) => {
    try {
        const core = new VeyraCore(context.redis);
        await core.runSynthesis(context);
    } catch (err) {
        console.error('[Veyra:Synthesis] Background job failed', err);
    }
  },
});

/**
 * 4. Lifecycle Trigger: App Installation
 * Initializes the synthesis scheduler cycle upon app installation.
 */
Devvit.addTrigger({
  event: 'AppInstall',
  onEvent: async (_, context) => {
    await context.scheduler.runJob({ 
        name: 'veyra_synthesis_job', 
        cron: '*/12 * * * *' // Runs every 12 minutes
    });
    console.log('[Veyra] System Initialized: Synthesis scheduler active (12m cycles).');
  },
});

/**
 * 5. Reactive Trigger: Comment Creation
 * Feeds new comment data into the VeyraCore for real-time analysis.
 */
Devvit.addTrigger({
  event: 'CommentCreate',
  onEvent: async (event, context) => {
    try {
      const core = new VeyraCore(context.redis);
      await core.handleEvent({ 
        comment: { 
            id: event.comment?.id, 
            author: event.author?.name, 
            text: event.comment?.body 
        } 
      }, context);
    } catch (err) {
      console.error('[Veyra:CommentTrigger] Failed to process event', err);
    }
  },
});

/**
 * 6. Reactive Trigger: Post Creation
 * Feeds new post data into the VeyraCore.
 */
Devvit.addTrigger({
  event: 'PostCreate',
  onEvent: async (event, context) => {
    try {
      const core = new VeyraCore(context.redis);
      await core.handleEvent({ 
        post: { 
            id: event.post?.id, 
            author: event.author?.name, 
            text: event.post?.title 
        } 
      }, context);
    } catch (err) {
      console.error('[Veyra:PostTrigger] Failed to process event', err);
    }
  },
});

export default Devvit;
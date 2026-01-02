import { PostSubmitEvent, CommentSubmitEvent, EventContext } from '@devvit/public-api';
import Memory, { ContentMetadata } from '../core/memory';
import { VeyraBrain } from '../core/veyraBrain';
import { postNewThread } from '../posting/posting';
import { commentThread } from '../commenting/commenting';
import { defaultCouncil } from '../identity/council';
import { incrementThread, checkThreadThreshold, incrementPost, checkPostThreshold } from './accumulators';
import { MICRO, MACRO } from './thresholds';
import { labelFlags } from './rules';

/**
 * Orchestrates the scanning of new posts or comments.
 * It handles metadata extraction, rule-based flagging, storage, 
 * and triggers automated responses based on threshold logic.
 */
export async function scanContent(
  event: PostSubmitEvent | CommentSubmitEvent,
  context: EventContext,
  memory: Memory,
  brain: VeyraBrain
) {
  const isPost = 'post' in event;
  const content = isPost ? event.post : event.comment;
  const rawText = content.body || content.selftext || '';

  // 1. Run heuristic rules to identify violations or patterns
  const detectedFlags = labelFlags(rawText);

  const metadata: ContentMetadata = {
    id: content.id,
    author: content.author?.name ?? 'null',
    text: rawText,
    parentId: content.parentId,
    createdAt: content.createdAt ? new Date(content.createdAt).getTime() : Date.now(),
    flags: detectedFlags,
    embedding: [], // To be populated by vectorization if required
  };

  // 2. Early Exit Guards
  if (!brain.isValidAuthor(metadata.author)) return;
  
  // We allow flagged content through for analysis even if short, 
  // but generally ignore ultra-short "low-effort" text unless it has flags.
  if (metadata.text.length < 50 && detectedFlags.length === 0) return;

  // 3. Persistence
  await memory.storeContent(metadata);

  // 4. Token & Authorization Logic
  const oneOnOne = brain.isOneOnOne(metadata);
  const hasToken = oneOnOne || await brain.requestPostToken();
  if (!hasToken) return;

  // 5. Decision & Action
  const council = defaultCouncil();
  
  // The council now receives metadata containing the rules-engine flags
  const decision = await council.decideAction(metadata);

  if (isPost) {
    incrementPost();
    if (decision.post && checkPostThreshold(MACRO.defaultPostThreshold)) {
      await postNewThread(context, metadata, memory, council);
    }
  } else {
    incrementThread(metadata.parentId);
    if (decision.comment && checkThreadThreshold(metadata.parentId, MICRO.defaultThreadThreshold)) {
      await commentThread(context, metadata, memory, council);
    }
  }
}
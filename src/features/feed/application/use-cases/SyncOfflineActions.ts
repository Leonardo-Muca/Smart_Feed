import { PostRepository } from '../../domain/repositories/PostRepository';

export class SyncOfflineActionsUseCase {
  constructor(
    private remoteRepo: PostRepository,
    private localRepo: PostRepository
  ) {}

  async execute(): Promise<void> {
    const actions = await this.localRepo.getOfflineActions();
    if (actions.length === 0) {
      return;
    }

    const failedActions: typeof actions = [];

    for (const action of actions) {
      try {
        await this.remoteRepo.updatePostLikeStatus(action.postId, action.isLiked);
      } catch {
        failedActions.push(action);
      }
    }

    await this.localRepo.clearOfflineActions();

    for (const failed of failedActions) {
      await this.localRepo.queueOfflineAction(failed.postId, failed.isLiked);
    }

    if (failedActions.length > 0) {
      throw new Error('Some actions failed to sync');
    }
  }
}

import { PostRepository } from '../../domain/repositories/PostRepository';

export class ToggleLikeUseCase {
  constructor(
    private remoteRepo: PostRepository,
    private localRepo: PostRepository
  ) {}

  async execute(postId: string, isLiked: boolean, isOnline: boolean): Promise<void> {
    await this.localRepo.updatePostLikeStatus(postId, isLiked);

    if (isOnline) {
      try {
        await this.remoteRepo.updatePostLikeStatus(postId, isLiked);
      } catch {
        await this.localRepo.queueOfflineAction(postId, isLiked);
      }
    } else {
      await this.localRepo.queueOfflineAction(postId, isLiked);
    }
  }
}

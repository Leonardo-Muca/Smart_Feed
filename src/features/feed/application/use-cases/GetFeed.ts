import { PostResponse } from '../../domain/entities/Post';
import { PostRepository } from '../../domain/repositories/PostRepository';

export class GetFeedUseCase {
  constructor(
    private remoteRepo: PostRepository,
    private localRepo: PostRepository
  ) {}

  async execute(page: number, isOnline: boolean): Promise<PostResponse> {
    if (!isOnline) {
      if (page === 1) {
        const cached = await this.localRepo.getCachedFeed();
        if (cached.length > 0) {
          return {
            hasNextPage: false,
            page: 1,
            posts: cached,
          };
        }
      }
      throw new Error('No internet connection');
    }

    const response = await this.remoteRepo.fetchRemoteFeed(page);

    if (page === 1) {
      await this.localRepo.saveCachedFeed(response.posts);
    } else {
      const cached = await this.localRepo.getCachedFeed();
      const updated = [...cached, ...response.posts];
      await this.localRepo.saveCachedFeed(updated.slice(0, 10000));
    }

    return response;
  }
}

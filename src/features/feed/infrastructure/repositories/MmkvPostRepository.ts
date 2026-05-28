import { storage } from '../../../../app/store/mmkv';
import { Post, PostResponse } from '../../domain/entities/Post';
import { PostRepository } from '../../domain/repositories/PostRepository';

interface OfflineAction {
  isLiked: boolean;
  postId: string;
}

export class MmkvPostRepository implements PostRepository {
  private CACHE_KEY = 'cached_feed_posts';
  private QUEUE_KEY = 'offline_likes_queue';

  async clearOfflineActions(): Promise<void> {
    storage.remove(this.QUEUE_KEY);
    return Promise.resolve();
  }

  async fetchRemoteFeed(): Promise<PostResponse> {
    throw new Error('Not implemented in storage repository');
  }

  async getCachedFeed(): Promise<Post[]> {
    const raw = storage.getString(this.CACHE_KEY);
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  async getOfflineActions(): Promise<OfflineAction[]> {
    const raw = storage.getString(this.QUEUE_KEY);
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  async queueOfflineAction(postId: string, isLiked: boolean): Promise<void> {
    const actions = await this.getOfflineActions();
    const filtered = actions.filter((action) => action.postId !== postId);
    filtered.push({ isLiked, postId });
    storage.set(this.QUEUE_KEY, JSON.stringify(filtered));
    return Promise.resolve();
  }

  async saveCachedFeed(posts: Post[]): Promise<void> {
    storage.set(this.CACHE_KEY, JSON.stringify(posts));
    return Promise.resolve();
  }

  async updatePostLikeStatus(postId: string, isLiked: boolean): Promise<void> {
    const posts = await this.getCachedFeed();
    const updated = posts.map((post) => {
      if (post.id === postId) {
        const diff = isLiked ? 1 : -1;
        return {
          ...post,
          isLiked,
          likes: Math.max(0, post.likes + (post.isLiked === isLiked ? 0 : diff)),
        };
      }
      return post;
    });
    await this.saveCachedFeed(updated);
  }
}

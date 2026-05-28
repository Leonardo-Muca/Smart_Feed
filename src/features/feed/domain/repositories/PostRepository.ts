import { Post, PostResponse } from '../entities/Post';

export interface PostRepository {
  clearOfflineActions(): Promise<void>;
  fetchRemoteFeed(page: number): Promise<PostResponse>;
  getCachedFeed(): Promise<Post[]>;
  getOfflineActions(): Promise<{ isLiked: boolean; postId: string }[]>;
  queueOfflineAction(postId: string, isLiked: boolean): Promise<void>;
  saveCachedFeed(posts: Post[]): Promise<void>;
  updatePostLikeStatus(postId: string, isLiked: boolean): Promise<void>;
}

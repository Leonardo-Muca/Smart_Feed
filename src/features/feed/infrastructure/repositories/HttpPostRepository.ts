import { Post, PostResponse } from '../../domain/entities/Post';
import { PostRepository } from '../../domain/repositories/PostRepository';

export class HttpPostRepository implements PostRepository {
  async clearOfflineActions(): Promise<void> {
    return Promise.resolve();
  }

  async fetchRemoteFeed(page: number): Promise<PostResponse> {
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (Math.random() < 0.1) {
      throw new Error('Network request failed');
    }

    const response = await fetch(
      `https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=10`
    );

    if (!response.ok) {
      throw new Error('Server responded with an error');
    }

    const data = await response.json();
    const colors = [
      '#2a1b1b',
      '#1b2a1b',
      '#1b1b2a',
      '#2a2a1b',
      '#2a1b2a',
      '#1b2a2a',
      '#3a2212',
      '#1d2d3d',
      '#2d1d3d',
      '#1d3d2d',
    ];

    const posts: Post[] = data.map((item: any) => {
      const globalId = item.id;
      const colorIndex = globalId % colors.length;
      return {
        averageColor: colors[colorIndex],
        createdAt: new Date(Date.now() - globalId * 3600000).toISOString(),
        id: String(globalId),
        imageUrl: `https://picsum.photos/id/${(globalId + 10) % 100}/600/400`,
        isLiked: false,
        likes: Math.floor((globalId * 47) % 500),
        title: item.title,
      };
    });

    const hasNextPage = data.length === 10;

    return {
      hasNextPage,
      page,
      posts,
    };
  }

  async getCachedFeed(): Promise<Post[]> {
    return Promise.resolve([]);
  }

  async getOfflineActions(): Promise<{ isLiked: boolean; postId: string }[]> {
    return Promise.resolve([]);
  }

  async queueOfflineAction(): Promise<void> {
    return Promise.resolve();
  }

  async saveCachedFeed(): Promise<void> {
    return Promise.resolve();
  }

  async updatePostLikeStatus(): Promise<void> {
    return Promise.resolve();
  }
}

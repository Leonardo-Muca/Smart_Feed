import { create } from 'zustand';
import { GetFeedUseCase } from '../../application/use-cases/GetFeed';
import { SyncOfflineActionsUseCase } from '../../application/use-cases/SyncOfflineActions';
import { ToggleLikeUseCase } from '../../application/use-cases/ToggleLike';
import { Post } from '../../domain/entities/Post';
import { HttpPostRepository } from '../../infrastructure/repositories/HttpPostRepository';
import { MmkvPostRepository } from '../../infrastructure/repositories/MmkvPostRepository';

interface FeedState {
  error: string | null;
  fetchFeed: (reset?: boolean) => Promise<void>;
  hasNextPage: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  isOnline: boolean;
  isRefreshing: boolean;
  page: number;
  posts: Post[];
  setOnlineStatus: (isOnline: boolean) => void;
  syncOffline: () => Promise<void>;
  toggleLike: (postId: string) => Promise<void>;
}

const remoteRepo = new HttpPostRepository();
const localRepo = new MmkvPostRepository();
const getFeedUseCase = new GetFeedUseCase(remoteRepo, localRepo);
const toggleLikeUseCase = new ToggleLikeUseCase(remoteRepo, localRepo);
const syncUseCase = new SyncOfflineActionsUseCase(remoteRepo, localRepo);

export const useFeedStore = create<FeedState>((set, get) => {
  let syncRetries = 0;

  const runSyncWithBackoff = async (): Promise<void> => {
    try {
      await syncUseCase.execute();
      syncRetries = 0;
      const cached = await localRepo.getCachedFeed();
      if (cached.length > 0) {
        set({ posts: cached });
      }
    } catch {
      if (syncRetries < 5) {
        const delay = 1000 * Math.pow(2, syncRetries);
        syncRetries += 1;
        setTimeout(() => {
          runSyncWithBackoff();
        }, delay);
      }
    }
  };

  return {
    error: null,
    hasNextPage: true,
    isLoading: false,
    isLoadingMore: false,
    isOnline: true,
    isRefreshing: false,
    page: 1,
    posts: [],

    fetchFeed: async (reset = false) => {
      const { isLoading, isLoadingMore, isRefreshing, page, posts, isOnline } = get();
      if (isLoading || isLoadingMore || isRefreshing) {
        return;
      }

      const nextPage = reset ? 1 : page;

      if (reset) {
        set({ error: null, isRefreshing: true });
      } else if (nextPage === 1) {
        set({ error: null, isLoading: true });
      } else {
        set({ error: null, isLoadingMore: true });
      }

      try {
        const response = await getFeedUseCase.execute(nextPage, isOnline);
        set({
          error: null,
          hasNextPage: response.hasNextPage,
          isLoading: false,
          isLoadingMore: false,
          isRefreshing: false,
          page: nextPage + 1,
          posts: reset ? response.posts : [...posts, ...response.posts],
        });
      } catch (err) {
        console.error('[FeedStore] fetchFeed error:', err);
        set({
          error: err instanceof Error ? err.message : 'Unknown error occurred',
          isLoading: false,
          isLoadingMore: false,
          isRefreshing: false,
        });
      }
    },

    setOnlineStatus: (isOnline) => {
      const wasOffline = !get().isOnline;
      set({ isOnline });
      if (isOnline && wasOffline) {
        get().syncOffline();
      }
    },

    syncOffline: async () => {
      if (!get().isOnline) {
        return;
      }
      await runSyncWithBackoff();
    },

    toggleLike: async (postId) => {
      const { posts, isOnline } = get();
      const targetPost = posts.find((p) => p.id === postId);
      if (!targetPost) {
        return;
      }

      const originalLiked = targetPost.isLiked || false;
      const nextLiked = !originalLiked;
      const diff = nextLiked ? 1 : -1;

      set({
        posts: posts.map((p) => {
          if (p.id === postId) {
            return {
              ...p,
              isLiked: nextLiked,
              likes: Math.max(0, p.likes + diff),
            };
          }
          return p;
        }),
      });

      try {
        await toggleLikeUseCase.execute(postId, nextLiked, isOnline);
      } catch {
        set({
          posts: posts.map((p) => {
            if (p.id === postId) {
              return {
                ...p,
                isLiked: originalLiked,
                likes: targetPost.likes,
              };
            }
            return p;
          }),
        });
      }
    },
  };
});

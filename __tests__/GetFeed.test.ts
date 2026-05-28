import { GetFeedUseCase } from '../src/features/feed/application/use-cases/GetFeed';
import { PostRepository } from '../src/features/feed/domain/repositories/PostRepository';

describe('GetFeedUseCase', () => {
  let mockRemoteRepo: jest.Mocked<PostRepository>;
  let mockLocalRepo: jest.Mocked<PostRepository>;
  let useCase: GetFeedUseCase;

  beforeEach(() => {
    mockRemoteRepo = {
      clearOfflineActions: jest.fn(),
      fetchRemoteFeed: jest.fn(),
      getCachedFeed: jest.fn(),
      getOfflineActions: jest.fn(),
      queueOfflineAction: jest.fn(),
      saveCachedFeed: jest.fn(),
      updatePostLikeStatus: jest.fn(),
    };

    mockLocalRepo = {
      clearOfflineActions: jest.fn(),
      fetchRemoteFeed: jest.fn(),
      getCachedFeed: jest.fn(),
      getOfflineActions: jest.fn(),
      queueOfflineAction: jest.fn(),
      saveCachedFeed: jest.fn(),
      updatePostLikeStatus: jest.fn(),
    };

    useCase = new GetFeedUseCase(mockRemoteRepo, mockLocalRepo);
  });

  test('should load feed from remote and cache it when online', async () => {
    const mockPosts = [
      {
        createdAt: '2026-05-28T00:00:00.000Z',
        id: '1',
        imageUrl: 'https://example.com/1.jpg',
        likes: 10,
        title: 'Post 1',
      },
    ];

    mockRemoteRepo.fetchRemoteFeed.mockResolvedValue({
      hasNextPage: true,
      page: 1,
      posts: mockPosts,
    });

    mockLocalRepo.getCachedFeed.mockResolvedValue([]);

    const result = await useCase.execute(1, true);

    expect(mockRemoteRepo.fetchRemoteFeed).toHaveBeenCalledWith(1);
    expect(mockLocalRepo.saveCachedFeed).toHaveBeenCalledWith(mockPosts);
    expect(result.posts).toEqual(mockPosts);
  });

  test('should load feed from cache when offline on page 1', async () => {
    const mockCachedPosts = [
      {
        createdAt: '2026-05-28T00:00:00.000Z',
        id: '1',
        imageUrl: 'https://example.com/1.jpg',
        likes: 10,
        title: 'Post 1',
      },
    ];

    mockLocalRepo.getCachedFeed.mockResolvedValue(mockCachedPosts);

    const result = await useCase.execute(1, false);

    expect(mockRemoteRepo.fetchRemoteFeed).not.toHaveBeenCalled();
    expect(mockLocalRepo.getCachedFeed).toHaveBeenCalled();
    expect(result.posts).toEqual(mockCachedPosts);
  });

  test('should throw error when offline on page greater than 1', async () => {
    await expect(useCase.execute(2, false)).rejects.toThrow('No internet connection');
  });
});

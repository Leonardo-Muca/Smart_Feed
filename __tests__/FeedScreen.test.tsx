import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { FeedScreen } from '../src/features/feed/presentation/screens/FeedScreen';
import { useFeedStore } from '../src/features/feed/presentation/store/useFeedStore';

describe('FeedScreen Integration Test', () => {
  test('should render loading indicator when loading', () => {
    useFeedStore.setState({
      error: null,
      fetchFeed: jest.fn(),
      isLoading: true,
      posts: [],
    });

    render(
      <GestureHandlerRootView style={{ flex: 1 }}>
        <FeedScreen />
      </GestureHandlerRootView>
    );

    expect(screen.getByTestId('loading-indicator')).toBeTruthy();
  });

  test('should render error view when error exists and posts are empty', () => {
    useFeedStore.setState({
      error: 'Network request failed',
      fetchFeed: jest.fn(),
      isLoading: false,
      posts: [],
    });

    render(
      <GestureHandlerRootView style={{ flex: 1 }}>
        <FeedScreen />
      </GestureHandlerRootView>
    );

    expect(screen.getByText('Oops!')).toBeTruthy();
    expect(screen.getByText('Network request failed')).toBeTruthy();
  });

  test('should render posts list correctly', async () => {
    const mockPosts = [
      {
        averageColor: '#2a1b1b',
        createdAt: '2026-05-28T00:00:00.000Z',
        id: '1',
        imageUrl: 'https://example.com/1.jpg',
        isLiked: false,
        likes: 10,
        title: 'Integration Test Title 1',
      },
    ];

    useFeedStore.setState({
      error: null,
      fetchFeed: jest.fn(),
      isLoading: false,
      posts: mockPosts,
    });

    render(
      <GestureHandlerRootView style={{ flex: 1 }}>
        <FeedScreen />
      </GestureHandlerRootView>
    );

    expect(await screen.findByText('Integration Test Title 1')).toBeTruthy();
  });
});

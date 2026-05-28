import { COLORS, SPACING } from '../../../../shared/theme';
import { PostItem } from '../components/PostItem';
import { SwipeableRow } from '../components/SwipeableRow';
import { useFeedStore } from '../store/useFeedStore';
import { feedStyles as styles } from '../styles/feedStyles';
import NetInfo from '@react-native-community/netinfo';
import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Share,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const FeedScreen: React.FC = () => {
  const { width: windowWidth } = useWindowDimensions();

  const {
    posts,
    isLoading,
    isLoadingMore,
    isRefreshing,
    error,
    hasNextPage,
    isOnline,
    fetchFeed,
    toggleLike,
    setOnlineStatus,
  } = useFeedStore();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOnlineStatus(state.isConnected ?? false);
    });
    return () => unsubscribe();
  }, [setOnlineStatus]);

  useEffect(() => {
    fetchFeed(true);
  }, []);

  const handleLike = (postId: string) => {
    toggleLike(postId);
  };

  const handleFav = (postId: string) => {
    Alert.alert('Favorite Added', `Post #${postId} has been added to your favorites.`);
  };

  const handleShare = async (title: string) => {
    try {
      await Share.share({
        message: `Check out this awesome post: ${title}`,
      });
    } catch {
      // ignore
    }
  };

  const imageWidth = windowWidth - SPACING.md * 2;
  const imageHeight = imageWidth * (2 / 3);
  const itemHeight = imageHeight + 104 + SPACING.md;

  const getItemLayout = (_: any, index: number) => ({
    index,
    length: itemHeight,
    offset: itemHeight * index,
  });

  const renderFooter = () => {
    if (isLoadingMore) {
      return (
        <ActivityIndicator
          color={COLORS.accent}
          size="small"
          style={styles.loader}
        />
      );
    }
    if (error && posts.length > 0) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => fetchFeed()} style={styles.retryButton}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      );
    }
    return null;
  };

  if (isLoading && posts.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Smart Feed</Text>
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator testID="loading-indicator" color={COLORS.accent} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (error && posts.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Smart Feed</Text>
        </View>
        <View style={styles.centerContainer}>
          <Text style={styles.errorTitle}>Oops!</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => fetchFeed(true)} style={styles.retryButton}>
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Smart Feed</Text>
      </View>

      {!isOnline && (
        <View style={styles.connectionBar}>
          <Text style={styles.connectionText}>Offline Mode - Viewing Cached Posts</Text>
        </View>
      )}

      <FlatList
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Text style={styles.emptyTitle}>No Posts Found</Text>
            <Text style={styles.emptyText}>Pull down to refresh</Text>
          </View>
        }
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContainer}
        data={posts}
        getItemLayout={getItemLayout}
        initialNumToRender={5}
        keyExtractor={(item) => item.id}
        maxToRenderPerBatch={5}
        onEndReached={() => {
          if (hasNextPage && !isLoadingMore && !isLoading) {
            fetchFeed();
          }
        }}
        onEndReachedThreshold={0.5}
        onRefresh={() => fetchFeed(true)}
        refreshing={isRefreshing}
        removeClippedSubviews={true}
        renderItem={({ item }) => (
          <SwipeableRow
            onFav={() => handleFav(item.id)}
            onShare={() => handleShare(item.title)}
          >
            <PostItem
              onFav={handleFav}
              onLike={handleLike}
              post={item}
              windowWidth={windowWidth}
            />
          </SwipeableRow>
        )}
        updateCellsBatchingPeriod={30}
        windowSize={11}
      />
    </SafeAreaView>
  );
};

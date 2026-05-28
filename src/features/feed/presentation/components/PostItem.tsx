import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { CachedImage } from '../../../../shared/components/CachedImage';
import { COLORS, SPACING, TYPOGRAPHY } from '../../../../shared/theme';
import { Post } from '../../domain/entities/Post';

interface PostItemProps {
  onFav: (postId: string) => void;
  onLike: (postId: string) => void;
  post: Post;
  windowWidth: number;
}

const PostItemComponent: React.FC<PostItemProps> = ({ post, onLike, onFav, windowWidth }) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 10, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 10, stiffness: 300 });
  };

  const imageWidth = windowWidth - SPACING.md * 2;
  const imageHeight = imageWidth * (2 / 3);

  const backgroundStyle = {
    backgroundColor: post.averageColor || COLORS.card,
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(400).springify().damping(15)}
      style={[styles.container, animatedStyle]}
    >
      <Pressable
        accessibilityActions={[
          { label: 'like', name: 'activate' },
          { label: 'favorite', name: 'escape' },
        ]}
        accessibilityHint="Double tap to toggle like, swipe left to favorite"
        accessibilityLabel={`Post number ${post.id}. ${post.title}. Likes: ${post.likes}.`}
        accessibilityRole="button"
        accessibilityState={{ checked: post.isLiked }}
        accessible={true}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'activate') {
            onLike(post.id);
          } else if (event.nativeEvent.actionName === 'escape') {
            onFav(post.id);
          }
        }}
        onLongPress={() => onFav(post.id)}
        onPress={() => onLike(post.id)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.card}
      >
        <CachedImage style={{ height: imageHeight, width: imageWidth }} uri={post.imageUrl} />
        <View style={[styles.textContainer, backgroundStyle]}>
          <Text numberOfLines={3} style={styles.title}>
            {post.title}
          </Text>
          <View style={styles.footer}>
            <Text style={styles.date}>
              {new Date(post.createdAt).toLocaleDateString()}
            </Text>
            <View style={styles.likeRow}>
              <Text style={[styles.heart, post.isLiked && styles.heartActive]}>
                ♥
              </Text>
              <Text style={styles.likeCount}>{post.likes}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

export const PostItem = React.memo(PostItemComponent, (prevProps, nextProps) => {
  return (
    prevProps.post.id === nextProps.post.id &&
    prevProps.post.likes === nextProps.post.likes &&
    prevProps.post.isLiked === nextProps.post.isLiked &&
    prevProps.post.title === nextProps.post.title &&
    prevProps.post.imageUrl === nextProps.post.imageUrl &&
    prevProps.post.averageColor === nextProps.post.averageColor &&
    prevProps.windowWidth === nextProps.windowWidth
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  container: {
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  date: {
    color: COLORS.textMuted,
    ...TYPOGRAPHY.caption,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  heart: {
    color: COLORS.textMuted,
    fontSize: 16,
    marginRight: 4,
  },
  heartActive: {
    color: COLORS.error,
  },
  likeCount: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    ...TYPOGRAPHY.caption,
  },
  likeRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  textContainer: {
    padding: SPACING.md,
  },
  title: {
    color: COLORS.textPrimary,
    fontWeight: '500',
    ...TYPOGRAPHY.body,
  },
});

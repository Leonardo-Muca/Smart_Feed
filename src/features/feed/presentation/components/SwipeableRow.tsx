import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { COLORS } from '../../../../shared/theme';

interface SwipeableRowProps {
  children: React.ReactNode;
  onFav: () => void;
  onShare: () => void;
}

const SWIPE_LIMIT = -160;

export const SwipeableRow: React.FC<SwipeableRowProps> = ({ children, onFav, onShare }) => {
  const translateX = useSharedValue(0);
  const contextX = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onStart(() => {
      contextX.value = translateX.value;
    })
    .onUpdate((event) => {
      const nextX = contextX.value + event.translationX;
      translateX.value = Math.max(SWIPE_LIMIT * 1.3, Math.min(0, nextX));
    })
    .onEnd((event) => {
      if (event.velocityX < -500 || translateX.value < SWIPE_LIMIT / 2) {
        translateX.value = withSpring(SWIPE_LIMIT, { damping: 15 });
      } else {
        translateX.value = withSpring(0, { damping: 15 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const shareAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(translateX.value, [0, -80], [0.4, 1], 'clamp');
    const opacity = interpolate(translateX.value, [0, -80], [0, 1], 'clamp');
    return {
      opacity,
      transform: [{ scale }],
    };
  });

  const favAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(translateX.value, [-40, -160], [0.4, 1], 'clamp');
    const opacity = interpolate(translateX.value, [-40, -160], [0, 1], 'clamp');
    return {
      opacity,
      transform: [{ scale }],
    };
  });

  const handleSharePress = () => {
    translateX.value = withSpring(0, { damping: 15 });
    onShare();
  };

  const handleFavPress = () => {
    translateX.value = withSpring(0, { damping: 15 });
    onFav();
  };

  return (
    <View style={styles.container}>
      <View style={styles.actionContainer}>
        <Animated.View style={[styles.actionWrapper, shareAnimatedStyle, { right: 80 }]}>
          <Pressable onPress={handleSharePress} style={[styles.actionButton, styles.shareButton]}>
            <Text style={styles.actionIcon}>➦</Text>
            <Text style={styles.actionText}>Share</Text>
          </Pressable>
        </Animated.View>
        <Animated.View style={[styles.actionWrapper, favAnimatedStyle, { right: 0 }]}>
          <Pressable onPress={handleFavPress} style={[styles.actionButton, styles.favButton]}>
            <Text style={styles.actionIcon}>★</Text>
            <Text style={styles.actionText}>Fav</Text>
          </Pressable>
        </Animated.View>
      </View>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.contentContainer, animatedStyle]}>
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  actionContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.background,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionIcon: {
    color: COLORS.textPrimary,
    fontSize: 18,
    marginBottom: 2,
  },
  actionText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  actionWrapper: {
    bottom: 0,
    position: 'absolute',
    top: 0,
    width: 80,
  },
  container: {
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  contentContainer: {
    backgroundColor: COLORS.background,
  },
  favButton: {
    backgroundColor: COLORS.accent,
  },
  shareButton: {
    backgroundColor: COLORS.border,
  },
});

jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    Gesture: {
      Pan: () => ({
        activeOffsetX: () => ({
          onStart: () => ({
            onUpdate: () => ({
              onEnd: () => {},
            }),
          }),
        }),
      }),
    },
    GestureDetector: ({ children }) => children,
    GestureHandlerRootView: View,
  };
});

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
}));

jest.mock('react-native-blob-util', () => ({
  config: jest.fn().mockReturnValue({
    fetch: jest.fn().mockResolvedValue({
      info: jest.fn().mockReturnValue({ status: 200 }),
    }),
  }),
  fs: {
    dirs: {
      CacheDir: 'CacheDir',
    },
    exists: jest.fn().mockResolvedValue(true),
  },
}));

jest.mock('react-native-mmkv', () => ({
  createMMKV: jest.fn().mockImplementation(() => ({
    getString: jest.fn(),
    remove: jest.fn(),
    set: jest.fn(),
  })),
}));

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  const mockAnimation = {
    damping: jest.fn().mockReturnThis(),
    duration: jest.fn().mockReturnThis(),
    springify: jest.fn().mockReturnThis(),
  };

  return {
    __esModule: true,
    default: {
      Text,
      View,
    },
    FadeInDown: mockAnimation,
    Text,
    View,
    interpolate: jest.fn().mockImplementation((val) => val),
    runOnJS: (fn: any) => fn,
    useAnimatedStyle: (fn: any) => fn(),
    useSharedValue: (val: any) => ({ value: val }),
    withSpring: (val: any) => val,
    withTiming: (val: any) => val,
  };
});

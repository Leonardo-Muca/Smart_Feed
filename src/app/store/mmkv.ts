import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV({
  id: 'smart-feed-storage',
});

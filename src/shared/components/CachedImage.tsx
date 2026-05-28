import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, ImageStyle, StyleProp, StyleSheet, View } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { COLORS } from '../theme';

interface CachedImageProps {
  style?: StyleProp<ImageStyle>;
  uri: string;
}

export const CachedImage: React.FC<CachedImageProps> = ({ style, uri }) => {
  const [source, setSource] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const cancelRef = useRef<(() => void) | null>(null);

  const getCacheFilename = (url: string) => {
    const parts = url.split('/');
    const lastPart = parts[parts.length - 1] || 'image';
    const cleanPart = lastPart.replace(/[^a-zA-Z0-9.-]/g, '_');
    return `cached_${cleanPart}.jpg`;
  };

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setHasError(false);

    const load = async () => {
      const filename = getCacheFilename(uri);
      const path = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${filename}`;

      try {
        const exists = await ReactNativeBlobUtil.fs.exists(path);
        if (exists) {
          if (isMounted) {
            setSource(`file://${path}`);
            setIsLoading(false);
          }
          return;
        }

        const task = ReactNativeBlobUtil.config({ path }).fetch('GET', uri);
        cancelRef.current = () => {
          task.cancel();
        };

        const res = await task;
        const status = res.info().status;

        if (status === 200) {
          if (isMounted) {
            setSource(`file://${path}`);
            setIsLoading(false);
          }
        } else {
          throw new Error('Non-200 response');
        }
      } catch {
        if (isMounted) {
          setHasError(true);
          setIsLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
      if (cancelRef.current) {
        cancelRef.current();
      }
    };
  }, [uri]);

  if (isLoading && !source) {
    return (
      <View style={[style, styles.placeholder]}>
        <ActivityIndicator color={COLORS.accent} size="small" />
      </View>
    );
  }

  if (hasError && !source) {
    return (
      <View style={[style, styles.placeholder, styles.errorContainer]}>
        <View style={styles.errorDot} />
      </View>
    );
  }

  return source ? (
    <Image source={{ uri: source }} style={style} />
  ) : (
    <View style={[style, styles.placeholder]} />
  );
};

const styles = StyleSheet.create({
  errorContainer: {
    borderColor: COLORS.error,
    borderWidth: 1,
  },
  errorDot: {
    backgroundColor: COLORS.error,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  placeholder: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    justifyContent: 'center',
  },
});

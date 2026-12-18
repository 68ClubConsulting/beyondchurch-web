import React, { useState } from 'react';
import { Image, StyleSheet } from 'react-native';

// Shows the large thumbnail, falling back to the small one if YouTube has no HD image.
export default function VideoThumb({ large, small }: { large: string; small: string }) {
  const [uri, setUri] = useState(large);
  return (
    <Image
      source={{ uri }}
      style={StyleSheet.absoluteFill}
      resizeMode="cover"
      onError={() => uri !== small && setUri(small)}
    />
  );
}

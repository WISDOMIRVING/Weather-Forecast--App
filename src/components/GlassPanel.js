import React from 'react';
import { View, StyleSheet } from 'react-native';

export const GlassPanel = ({ children, style }) => {
  return (
    <View style={[styles.glass, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  glass: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
    backdropFilter: 'blur(10px)', // Note: backdropFilter doesn't work in standard RN, but we use semi-transparent bg.
  }
});

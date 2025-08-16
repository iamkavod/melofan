import { openBrowserAsync } from 'expo-web-browser';
import React from 'react';
import { Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';

interface Props {
  href: string;
  children: React.ReactNode;
  style?: any;
}

export function ExternalLink({ href, children, style, ...rest }: Props) {
  const handlePress = async () => {
    if (Platform.OS !== 'web') {
      // Open the link in an in-app browser.
      await openBrowserAsync(href);
    } else {
      // Open in new tab for web
      window.open(href, '_blank');
    }
  };

  return (
    <TouchableOpacity style={[styles.link, style]} onPress={handlePress} {...rest}>
      <Text style={styles.linkText}>{children}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  link: {
    alignSelf: 'flex-start',
  },
  linkText: {
    color: '#007AFF',
    textDecorationLine: 'underline',
  },
});

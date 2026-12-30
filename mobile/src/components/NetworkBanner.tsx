import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../theme';

export const NetworkBanner: React.FC = () => {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setOffline(state.isConnected === false || state.isInternetReachable === false);
    });
    return () => unsub();
  }, []);

  if (!offline) return null;
  return (
    <View style={styles.banner}>
      <Ionicons name="cloud-offline-outline" size={15} color={COLORS.white} />
      <Text style={styles.text}>You appear to be offline. Connect to Wi-Fi or mobile data to sync with PortfolioPilot.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#B45309',
    paddingVertical: 7,
    paddingHorizontal: 12,
    gap: 7,
  },
  text: { color: COLORS.white, fontSize: 11.5, fontWeight: '600', flexShrink: 1, marginLeft: 6 },
});

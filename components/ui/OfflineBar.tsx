import { Colors } from '@/constants/colors';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function OfflineBar() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    // Simple fetch-based connectivity check
    let mounted = true;
    const check = async () => {
      try {
        const res = await fetch('https://www.google.com/favicon.ico', {
          method: 'HEAD', cache: 'no-store',
        });
        if (mounted) setOffline(!res.ok);
      } catch {
        if (mounted) setOffline(true);
      }
    };
    check();
    const interval = setInterval(check, 30000);
    return () => { mounted = false; clearInterval(interval); };
  }, []);

  if (!offline) return null;

  return (
    <View style={styles.bar}>
      <Text style={styles.text}>● Connexion limitée — Mode hors ligne</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: 28, backgroundColor: Colors.red,
    alignItems: 'center', justifyContent: 'center', zIndex: 9999,
  },
  text: {
    fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 11, color: '#fff', letterSpacing: 0.05,
  },
});

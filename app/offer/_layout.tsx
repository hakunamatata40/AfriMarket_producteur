import { Colors } from '@/constants/colors';
import { Stack } from 'expo-router';

export default function OfferLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.bg },
        animation: 'slide_from_right',
      }}
    />
  );
}

import { Colors } from '@/constants/colors';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  ViewStyle,
} from 'react-native';

type Variant = 'gold' | 'outline' | 'ghost' | 'danger';

interface Props extends TouchableOpacityProps {
  label: string;
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export default function AfriButton({
  label, variant = 'gold', size = 'md', loading, icon, style, ...rest
}: Props) {
  const heights = { sm: 36, md: 48, lg: 56 };
  const fontSizes = { sm: 12, md: 14, lg: 15 };

  return (
    <TouchableOpacity
      style={[styles.base, styles[variant], { height: heights[size] }, style as ViewStyle]}
      activeOpacity={0.75}
      {...rest}
    >
      {loading
        ? <ActivityIndicator color={variant === 'gold' ? '#0F1F0F' : Colors.gold} />
        : <>
            {icon}
            <Text style={[styles.label, styles[`label_${variant}`], { fontSize: fontSizes[size] }]}>
              {label}
            </Text>
          </>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 20,
    gap: 8,
  },
  gold: {
    backgroundColor: Colors.gold,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  ghost: {
    backgroundColor: Colors.goldDim,
  },
  danger: {
    backgroundColor: Colors.redDim,
    borderWidth: 1,
    borderColor: Colors.red,
  },
  label: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    letterSpacing: 0.2,
  },
  label_gold: { color: '#0F1F0F' },
  label_outline: { color: Colors.gold },
  label_ghost: { color: Colors.gold },
  label_danger: { color: Colors.red },
});

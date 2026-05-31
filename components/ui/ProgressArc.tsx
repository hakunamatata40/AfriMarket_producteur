import { Colors } from '@/constants/colors';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

interface Props {
  current: number;
  max: number;
  size?: number;
  unit?: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end   = polarToCartesian(cx, cy, r, startAngle);
  const large = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 0 ${end.x} ${end.y}`;
}

export default function ProgressArc({ current, max, size = 200, unit = 'kg' }: Props) {
  const pct = max > 0 ? Math.min(current / max, 1) : 0;
  const arcAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(arcAnim, { toValue: pct, duration: 1200, useNativeDriver: false }).start();
  }, [pct]);

  const cx = size / 2;
  const cy = size / 2 + 10;
  const r = size * 0.38;

  // Static arc (background): 180° from -180 to 0 (bottom)
  const bgPath = arcPath(cx, cy, r, -180, 0);

  const color = pct >= 1 ? Colors.green : pct > 0.6 ? Colors.gold : Colors.gold;
  const remaining = Math.max(0, max - current).toFixed(0);

  return (
    <View style={{ width: size, height: size * 0.7, alignItems: 'center' }}>
      <Svg width={size} height={size * 0.8}>
        {/* Background arc */}
        <Path d={bgPath} fill="none" stroke={Colors.border} strokeWidth={10} strokeLinecap="round" />
        {/* Progress arc — computed inline */}
        <Path
          d={arcPath(cx, cy, r, -180, -180 + pct * 180)}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeLinecap="round"
        />
      </Svg>

      {/* Center text */}
      <View style={[StyleSheet.absoluteFillObject, { justifyContent: 'center', alignItems: 'center', paddingTop: 20 }]}>
        <Text style={{ fontFamily: 'InstrumentSerif_400Regular', fontSize: 32, color: Colors.textPrimary }}>
          {current.toFixed(0)} / {max.toFixed(0)}
        </Text>
        <Text style={{ fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary, marginTop: 2 }}>
          {unit} commandé(s)
        </Text>
        {pct < 1 && (
          <Text style={{ fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.gold, marginTop: 4 }}>
            encore {remaining} {unit} pour déclencher
          </Text>
        )}
        {pct >= 1 && (
          <Text style={{ fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 13, color: Colors.green, marginTop: 4 }}>
            SEUIL ATTEINT 🎉
          </Text>
        )}
      </View>
    </View>
  );
}

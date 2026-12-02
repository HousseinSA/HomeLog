import { View, StyleSheet, ViewProps, useWindowDimensions } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';

import { theme } from '@/constants/theme';

const HOUSE_SIZE = 40;
const GAP = 32;
const CELL = HOUSE_SIZE + GAP;

function HousePattern({ width, height }: { width: number; height: number }) {
  const cols = Math.ceil(width / CELL) + 1;
  const rows = Math.ceil(height / CELL) + 1;

  const houses = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * CELL;
      const y = row * CELL;
      // Offset every other row for a staggered look
      const offsetX = row % 2 === 0 ? 0 : CELL / 2;
      houses.push(
        <G key={`${row}-${col}`} transform={`translate(${x + offsetX}, ${y})`}>
          {/* Roof */}
          <Path
            d={`M${HOUSE_SIZE / 2} 0 L${HOUSE_SIZE} ${HOUSE_SIZE * 0.45} L0 ${HOUSE_SIZE * 0.45} Z`}
            fill="none"
            stroke={theme.light.bgPattern}
            strokeWidth={1}
            strokeLinejoin="round"
          />
          {/* Body */}
          <Path
            d={`M${HOUSE_SIZE * 0.1} ${HOUSE_SIZE * 0.45} L${HOUSE_SIZE * 0.1} ${HOUSE_SIZE} L${HOUSE_SIZE * 0.9} ${HOUSE_SIZE} L${HOUSE_SIZE * 0.9} ${HOUSE_SIZE * 0.45}`}
            fill="none"
            stroke={theme.light.bgPattern}
            strokeWidth={1}
            strokeLinejoin="round"
          />
          {/* Door */}
          <Path
            d={`M${HOUSE_SIZE * 0.38} ${HOUSE_SIZE} L${HOUSE_SIZE * 0.38} ${HOUSE_SIZE * 0.72} Q${HOUSE_SIZE * 0.5} ${HOUSE_SIZE * 0.65} ${HOUSE_SIZE * 0.62} ${HOUSE_SIZE * 0.72} L${HOUSE_SIZE * 0.62} ${HOUSE_SIZE}`}
            fill="none"
            stroke={theme.light.bgPattern}
            strokeWidth={1}
          />
        </G>
      );
    }
  }

  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      {houses}
    </Svg>
  );
}

export function Background({ style, children, ...props }: ViewProps) {
  const { width, height } = useWindowDimensions();

  return (
    <View style={[styles.container, style]} {...props}>
      <HousePattern width={width} height={height} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.light.bg,
  },
});

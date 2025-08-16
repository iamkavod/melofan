import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

interface MeloFanLogoProps {
  size?: number;
  color?: string;
  backgroundColor?: string;
}

export const MeloFanLogo: React.FC<MeloFanLogoProps> = ({ 
  size = 120, 
  color = '#1a1a1a',
  backgroundColor = '#F8F9FA'
}) => {
  const viewBox = `0 0 400 400`;
  
  return (
    <View style={[styles.container, { width: size, height: size, backgroundColor }]}>
      <Svg width={size} height={size} viewBox={viewBox}>
        {/* Main "M" Shape */}
        <Path
          d="M80 120L80 320L110 320L110 180L140 240L170 180L170 320L200 320L200 120L160 120L140 180L120 120L80 120Z"
          fill={color}
          stroke={color}
          strokeWidth="8"
          strokeLinejoin="round"
        />
        
        {/* Musical Note Extension */}
        <Path
          d="M220 140L320 140L320 170L280 170L280 280C280 295 270 305 255 305C240 305 230 295 230 280C230 265 240 255 255 255C265 255 275 260 280 270L280 170L320 170L320 200L350 200L350 140L320 140"
          fill={color}
        />
        
        {/* Decorative Elements */}
        <Circle cx="340" cy="120" r="8" fill="#6B73FF" />
        <Circle cx="360" cy="140" r="6" fill="#6B73FF" />
        <Circle cx="350" cy="160" r="4" fill="#6B73FF" />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
});
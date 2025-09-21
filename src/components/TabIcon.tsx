import React from 'react';
import {View, StyleSheet} from 'react-native';

interface TabIconProps {
  SvgXml: any;
  size: number;
  color: string;
  focused: boolean;
}

const TabIcon: React.FC<TabIconProps> = ({SvgXml, size, color, focused}) => {
  return (
    <View style={[styles.container, focused && styles.focusedContainer]}>
      <SvgXml
        width={focused ? size + 2 : size}
        height={focused ? size + 2 : size}
        fill={color}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
  },
  focusedContainer: {
    borderRadius: 16,
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
  },
  focusedIcon: {
    textShadowColor: 'rgba(33, 150, 243, 0.3)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
});

export default TabIcon;
import React, { useRef } from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ViewStyle, 
  TextStyle, 
  Animated,
  View,
} from 'react-native';
import { Colors } from '@/constants/Colors';

interface NeonButtonProps {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  type?: 'primary' | 'secondary' | 'outline' | 'danger';
  icon?: React.ReactNode;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export function NeonButton({ 
  title, 
  onPress, 
  style, 
  textStyle, 
  type = 'primary',
  icon,
  disabled = false,
  size = 'medium',
}: NeonButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const getButtonStyle = () => {
    switch (type) {
      case 'primary': return styles.primaryButton;
      case 'secondary': return styles.secondaryButton;
      case 'outline': return styles.outlineButton;
      case 'danger': return styles.dangerButton;
      default: return styles.primaryButton;
    }
  };

  const getTextStyle = () => {
    switch (type) {
      case 'outline': return styles.outlineText;
      case 'danger': return styles.dangerText;
      default: return styles.text;
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small': return styles.small;
      case 'large': return styles.large;
      default: return styles.medium;
    }
  };

  const getSizeTextStyle = () => {
    switch (size) {
      case 'small': return styles.smallText;
      case 'large': return styles.largeText;
      default: return {};
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale }], opacity: disabled ? 0.5 : 1 }}>
      <TouchableOpacity
        activeOpacity={0.6}
        onPress={() => {
          console.log('DRUNKVA: NeonButton pressed -', title);
          onPress();
        }}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled}
        style={[styles.button, getButtonStyle(), getSizeStyle(), style]}
      >
        {icon && <View style={styles.iconWrapper}>{icon}</View>}
        <Text style={[getTextStyle(), getSizeTextStyle(), textStyle]}>{title}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  small: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  medium: {
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  large: {
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 20,
  },
  primaryButton: {
    backgroundColor: Colors.dark.accent,
    shadowColor: Colors.dark.accent,
  },
  secondaryButton: {
    backgroundColor: Colors.dark.tint,
    shadowColor: Colors.dark.tint,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.dark.accent,
    shadowColor: Colors.dark.accent,
    shadowOpacity: 0.15,
  },
  dangerButton: {
    backgroundColor: Colors.dark.errorDim,
    borderWidth: 1,
    borderColor: Colors.dark.error,
    shadowColor: Colors.dark.error,
  },
  iconWrapper: {
    marginRight: 8,
  },
  text: {
    color: '#000',
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  smallText: {
    fontSize: 13,
    letterSpacing: 1,
  },
  largeText: {
    fontSize: 18,
    letterSpacing: 2,
  },
  outlineText: {
    color: Colors.dark.accent,
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  dangerText: {
    color: Colors.dark.error,
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
});

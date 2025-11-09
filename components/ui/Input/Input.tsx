import React from 'react';
import { TextInput, TextInputProps, ViewStyle } from 'react-native';
import { styles } from './styles';

interface InputProps extends TextInputProps {
  containerStyle?: ViewStyle;
}

export default function Input({ containerStyle, style, ...props }: InputProps) {
  return (
    <TextInput
      style={[styles.input, style]}
      placeholderTextColor="#8E8E93"
      {...props}
    />
  );
}

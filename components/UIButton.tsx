import React from "react";
import { StyleProp, StyleSheet, Text, ViewStyle } from "react-native";
import { Button } from "react-native-paper";

export interface UIButtonProps {
  mode?: "text" | "outlined" | "contained" | undefined;
  onPress?: () => void;
  title?: string;
  style?: StyleProp<ViewStyle>;
  [key: string]: any;
}

const UIButton: React.FC<UIButtonProps> = ({
  mode = "contained",
  onPress,
  children,
  style,
  title,
  ...rest
}) => {
  return (
    <Button mode={mode} onPress={onPress} style={[styles.btn, style]} {...rest}>
      <Text style={styles.text}>{title}</Text>
    </Button>
  );
};

const styles = StyleSheet.create({
  btn: {
    marginVertical: 8,
  },
  text: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

export default UIButton;

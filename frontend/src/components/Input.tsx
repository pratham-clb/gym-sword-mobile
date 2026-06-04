import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { colors, fonts } from "@/src/theme";

type Props = TextInputProps & {
  label?: string;
  error?: string | null;
  testID?: string;
};

export default function Input({ label, error, style, testID, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      {label ? <Text style={[fonts.caption, { marginBottom: 8 }]}>{label}</Text> : null}
      <TextInput
        testID={testID}
        placeholderTextColor={colors.textMuted}
        {...rest}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        style={[
          styles.input,
          {
            borderBottomColor: error ? colors.error : focused ? colors.gold : colors.borderMid,
          },
          style,
        ]}
      />
      {error ? <Text style={styles.err}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 18 },
  input: {
    height: 50,
    fontFamily: "Manrope_400Regular",
    fontSize: 16,
    color: colors.text,
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  err: {
    color: colors.error,
    fontFamily: "Manrope_500Medium",
    fontSize: 12,
    marginTop: 6,
  },
});

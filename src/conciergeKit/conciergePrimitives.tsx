import React, {ReactNode} from 'react';
import {
  Image,
  ImageBackground,
  ImageSourcePropType,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  Vibration,
  View,
  ViewStyle,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, shadow, spacing, typography} from '../visualSystem/nightGoldPalette';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  avoidKeyboard?: boolean;
  safeTop?: boolean;
};

export function Screen({
  children,
  scroll = true,
  contentStyle,
  style,
  avoidKeyboard,
  safeTop,
}: ScreenProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const topPadding = safeTop
    ? (Platform.OS === 'android' ? Math.max(insets.top, spacing.androidInset) : insets.top) + 20
    : Platform.OS === 'android'
      ? spacing.androidInset
      : 22;
  const bottomPadding =
    Platform.OS === 'android'
      ? Math.max(insets.bottom, spacing.androidInset) + 132
      : insets.bottom + 132;
  const content = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      scrollIndicatorInsets={{bottom: bottomPadding}}
      contentContainerStyle={[
        styles.screenContent,
        {paddingTop: topPadding, paddingBottom: bottomPadding},
        contentStyle,
      ]}>
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.screenContent,
        {paddingTop: topPadding, paddingBottom: bottomPadding},
        contentStyle,
      ]}>
      {children}
    </View>
  );

  if (avoidKeyboard) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.screen, style]}>
        {content}
      </KeyboardAvoidingView>
    );
  }

  return <View style={[styles.screen, style]}>{content}</View>;
}

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  style,
  textStyle,
}: ButtonProps): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        if (!disabled) {
          Vibration.vibrate(8);
          onPress();
        }
      }}
      style={({pressed}) => [
        styles.button,
        variant === 'primary' && styles.primaryButton,
        variant === 'secondary' && styles.secondaryButton,
        variant === 'danger' && styles.dangerButton,
        disabled && styles.disabledButton,
        pressed && !disabled && styles.pressed,
        style,
      ]}>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          styles.buttonText,
          variant !== 'primary' && styles.secondaryButtonText,
          textStyle,
        ]}>
        {title}
      </Text>
    </Pressable>
  );
}

type IconButtonProps = {
  icon: string;
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({
  icon,
  label,
  onPress,
  style,
}: IconButtonProps): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        Vibration.vibrate(8);
        onPress();
      }}
      style={({pressed}) => [
        styles.iconButton,
        pressed && styles.pressed,
        style,
      ]}>
      <Text style={styles.iconButtonText}>{icon}</Text>
    </Pressable>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}): React.JSX.Element {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}): React.JSX.Element {
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.sectionTitleText}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action}
    </View>
  );
}

export function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}): React.JSX.Element {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text numberOfLines={2} style={styles.infoValue}>
        {value}
      </Text>
    </View>
  );
}

export function TextField({
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric';
}): React.JSX.Element {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="rgba(189, 189, 189, 0.58)"
      multiline={multiline}
      keyboardType={keyboardType}
      style={[styles.input, multiline && styles.multilineInput]}
      selectionColor={colors.luxuryGold}
    />
  );
}

export function SegmentedControl<T extends string>({
  values,
  selected,
  onChange,
}: {
  values: readonly T[];
  selected: T;
  onChange: (value: T) => void;
}): React.JSX.Element {
  return (
    <View style={styles.segmented}>
      {values.map(value => {
        const active = selected === value;
        return (
          <Pressable
            key={value}
            onPress={() => {
              Vibration.vibrate(8);
              onChange(value);
            }}
            style={[styles.segment, active && styles.segmentActive]}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.segmentText, active && styles.segmentTextActive]}>
              {value}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function HeroImage({
  image,
  children,
  height = 260,
}: {
  image: ImageSourcePropType;
  children?: ReactNode;
  height?: number;
}): React.JSX.Element {
  return (
    <ImageBackground
      source={image}
      resizeMode="cover"
      imageStyle={styles.heroImageRadius}
      style={[styles.heroImage, {height}]}>
      <View style={styles.heroOverlay} />
      <View style={styles.heroContent}>{children}</View>
    </ImageBackground>
  );
}

export function InlineImage({
  image,
  height = 180,
}: {
  image: ImageSourcePropType;
  height?: number;
}): React.JSX.Element {
  return <Image source={image} resizeMode="cover" style={[styles.inlineImage, {height}]} />;
}

export function QRPattern({
  size = 220,
  dark = colors.black,
  light = colors.text,
  accent = colors.primaryGold,
}: {
  size?: number;
  dark?: string;
  light?: string;
  accent?: string;
}): React.JSX.Element {
  const cells = 25;
  const cellSize = size / cells;
  const seed = 'SKYCITY-AUCKLAND-TRAVEL-GUIDE-VICTORIA-FEDERAL';
  const modules = Array.from({length: cells * cells}, (_, index) => {
    const row = Math.floor(index / cells);
    const col = index % cells;
    const finder =
      (row < 7 && col < 7) ||
      (row < 7 && col > cells - 8) ||
      (row > cells - 8 && col < 7);
    if (finder) {
      const localRow = row < 7 ? row : row - (cells - 7);
      const localCol = col < 7 ? col : col - (cells - 7);
      return (
        localRow === 0 ||
        localRow === 6 ||
        localCol === 0 ||
        localCol === 6 ||
        (localRow >= 2 && localRow <= 4 && localCol >= 2 && localCol <= 4)
      );
    }
    const char = seed.charCodeAt(index % seed.length);
    return (char + row * 11 + col * 7 + row * col) % 5 < 2;
  });

  return (
    <View style={[styles.qr, {width: size, height: size, backgroundColor: light}]}>
      {modules.map((active, index) => {
        const row = Math.floor(index / cells);
        const col = index % cells;
        const finderAccent =
          (row < 7 && col < 7) ||
          (row < 7 && col > cells - 8) ||
          (row > cells - 8 && col < 7);
        return active ? (
          <View
            key={index}
            style={[
              styles.qrCell,
              {
              left: col * cellSize,
              top: row * cellSize,
              width: cellSize,
              height: cellSize,
              backgroundColor: finderAccent ? accent : dark,
              },
            ]}
          />
        ) : null;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.black,
  },
  screenContent: {
    paddingHorizontal: spacing.screenX,
    gap: 16,
  },
  button: {
    minHeight: 52,
    borderRadius: spacing.radius,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  primaryButton: {
    backgroundColor: colors.primaryGold,
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 213, 74, 0.08)',
    borderWidth: 1,
    borderColor: colors.line,
  },
  dangerButton: {
    backgroundColor: 'rgba(255, 69, 58, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 69, 58, 0.32)',
  },
  disabledButton: {
    opacity: 0.42,
  },
  buttonText: {
    color: colors.black,
    fontFamily: typography.text,
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButtonText: {
    color: colors.text,
  },
  pressed: {
    opacity: 0.78,
    transform: [{scale: 0.98}],
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 213, 74, 0.1)',
    borderWidth: 1,
    borderColor: colors.line,
  },
  iconButtonText: {
    fontSize: 22,
  },
  card: {
    borderRadius: spacing.radius,
    padding: 16,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadow,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 4,
  },
  sectionTitleText: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    color: colors.primaryGold,
    fontFamily: typography.text,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  infoLabel: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 14,
    flex: 1,
  },
  infoValue: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  input: {
    minHeight: 52,
    borderRadius: spacing.radius,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: typography.text,
  },
  multilineInput: {
    minHeight: 132,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: spacing.radius,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 4,
  },
  segment: {
    flex: 1,
    minHeight: 40,
    borderRadius: spacing.radius,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  segmentActive: {
    backgroundColor: colors.primaryGold,
  },
  segmentText: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: colors.black,
  },
  heroImage: {
    overflow: 'hidden',
    borderRadius: spacing.radius,
    justifyContent: 'flex-end',
  },
  heroImageRadius: {
    borderRadius: spacing.radius,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
  },
  heroContent: {
    padding: 18,
    gap: 12,
  },
  inlineImage: {
    width: '100%',
    borderRadius: spacing.radius,
    backgroundColor: colors.surface,
  },
  qr: {
    borderRadius: spacing.radius,
    overflow: 'hidden',
    borderWidth: 8,
    borderColor: colors.text,
  },
  qrCell: {
    position: 'absolute',
  },
});

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {moderateScale, textScale} from '../styles/responsiveSize';
import fontFamily from '../styles/fontFamily';
import colors from '../styles/colors';

export const ButtonComp = ({
  onPress = () => {},
  title = '',
  style = {},
  textStyle = {},
  isLoading = false,
  disabled = false,
  height = moderateScale(50),
}) => {
  return (
    <TouchableOpacity
      disabled={disabled}
      style={{...styles.buttonContainer, ...style, height}}
      onPress={onPress}
      activeOpacity={0.7}>
      <LinearGradient
        colors={[
          'rgba(185, 140, 13, 0.5)',
          'rgba(187, 138, 1, 1)',
          'rgba(185, 140, 13, 0.5)',
        ]}
        locations={[0, 0.5, 1.0]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 0}}
        style={styles.linearGradient}>
        {isLoading ? (
          <ActivityIndicator size={'small'} color={'white'} />
        ) : (
          <Text style={{...styles.textStyle, ...textStyle}}>{title}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
  linearGradient: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },

  textStyle: {
    fontFamily: fontFamily.bold,
    color: colors.whiteColor,
    fontSize: textScale(18),
  },
});

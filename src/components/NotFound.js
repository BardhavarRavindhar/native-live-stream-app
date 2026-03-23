import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import fontFamily from '../styles/fontFamily';
import {textScale, width} from '../styles/responsiveSize';
import colors from '../styles/colors';

const NotFound = ({message}) => {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: width / 1.3,
      }}>
      <Text
        style={{
          textTransform: 'capitalize',
          fontFamily: fontFamily.medium,
          fontSize: textScale(18),
          color: colors.themeColor,
        }}>
        {message}
      </Text>
    </View>
  );
};

export default NotFound;

const styles = StyleSheet.create({});

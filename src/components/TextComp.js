//import liraries
import React, {Component} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import fontFamily from '../styles/fontFamily';
import colors from '../styles/colors';
import {useSelector} from 'react-redux';
import {
  moderateScale,
  moderateScaleVertical,
  textScale,
} from '../styles/responsiveSize';

// create a component
const TextComp = ({text = '', style = {}, children, ...props}) => {
  return (
    <Text
      style={{
        ...styles.textStyle,
        color: colors.blackColor,
        ...style,
      }}
      {...props}>
      {text} {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  textStyle: {
    // fontFamily: fontFamily.regular,
    // color: colors.whiteColor,
    // fontSize: textScale(12),
    textAlign: 'left',
    color: colors.blackColor,
    fontFamily: fontFamily.semiBold,
    fontSize: textScale(20),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScaleVertical(8),
  },
});

export default TextComp;

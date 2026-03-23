//import liraries
import React, {Component} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {moderateScale, textScale, width} from '../styles/responsiveSize';
import colors from '../styles/colors';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icons from 'react-native-vector-icons/Ionicons';
const InternetModal = () => {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        position: 'absolute',
        bottom: insets.bottom,
        height: moderateScale(50),
        width: width,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.themeColor,
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
        }}>
        <Icons name="wifi-outline" color={colors.whiteColor} size={24} />
        <Text
          style={{
            color: colors.whiteColor,
            fontSize: textScale(14),
            textTransform: 'capitalize',
            marginLeft: moderateScale(14),
          }}>
          No Internet Connection
        </Text>
      </View>
    </View>
  );
};

//make this component available to the app
export default InternetModal;

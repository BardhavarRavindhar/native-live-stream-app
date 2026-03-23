import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import colors from '../styles/colors';
import {moderateScale} from '../styles/responsiveSize';

const Loader = () => {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        flex: 0.9,
        backgroundColor: colors.blackColor,
      }}>
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            backgroundColor: colors.whiteColor,
            borderRadius: 100,
            padding: moderateScale(7),
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          }}>
          <ActivityIndicator size="small" color={colors.themeColor} />
        </View>
      </View>
    </View>
  );
};

export default Loader;

const styles = StyleSheet.create({});

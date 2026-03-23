//import liraries
import React, {Component} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import FastImage from 'react-native-fast-image';
import colors from '../styles/colors';

// create a component
const FastImageComp = ({url = '', imageStyle = {}}) => {
  return (
    <FastImage
      style={{...styles.imageStyle, ...imageStyle}}
      source={{
        uri: url,
        priority: FastImage.priority.normal,
      }}
      // opacity={0.8}
      resizeMode={FastImage.resizeMode.cover}
    />
  );
};

// define your styles
const styles = StyleSheet.create({
  imageStyle: {
    width: 100,
    height: 100,
    backgroundColor: colors.whiteColorOpacity20,
  },
});

//make this component available to the app
export default FastImageComp;

import React from 'react';
import {View, StyleSheet} from 'react-native';

const CustomProgressBar = ({progress}) => {
  return (
    <View style={styles.container}>
      <View style={[styles.progressBar, {width: `${progress}%`}]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 5,
    backgroundColor: '#D3D3D3',
    borderRadius: 10,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#445626',
    borderRadius: 10,
  },
});

export default CustomProgressBar;

//import liraries
import React, {Component} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  useColorScheme,
  StatusBar,
} from 'react-native';
import colors from '../styles/colors';

// create a component
const WrapperContainer = ({style = {}, children}) => {
  //   const {selectedTheme} = useSelector(state => state?.appSetting);

  return (
    <View
      style={{
        ...styles.container,
        ...style,
        // backgroundColor: colors.whiteColor,
        //    backgroundColor:
        //      selectedTheme == 'dark' ? colors.themeColor : colors.whiteColor,
      }}>
      <StatusBar
        barStyle={'light-content'}
        backgroundColor={colors.blackColor}
        //    barStyle={selectedTheme == 'dark' ? 'light-content' : 'dark-content'}
      />
      <SafeAreaView style={{flex: 1}}>{children}</SafeAreaView>
    </View>
  );
};

// define your styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.blackColor,
  },
});

//make this component available to the app
export default WrapperContainer;

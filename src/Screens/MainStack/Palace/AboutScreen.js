import {Image, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {useNavigation} from '@react-navigation/native';
import HeaderComp from '../../../components/Header';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';

const AboutScreen = () => {
  const navigation = useNavigation();
  const image = '../../../assets/images/jamRacklogo.png';
  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      <HeaderComp title={'About'} back onPress={() => navigation.goBack()} />
      <View style={styles.container}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Image
            source={require(image)}
            resizeMode="cover"
            style={{width: width * 0.9, height: 120}}
          />
        </View>
        <Text style={styles.smText}>© 2024 Jamrack</Text>
      </View>
    </WrapperContainer>
  );
};

export default AboutScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: moderateScale(80),
  },
  jamColor: {
    color: colors.themeColor,
    fontFamily: fontFamily.bold,
    fontSize: textScale(34),
  },
  smText: {
    color: colors.themeColor,
    fontFamily: fontFamily.medium,
    fontSize: textScale(16),
  },
});

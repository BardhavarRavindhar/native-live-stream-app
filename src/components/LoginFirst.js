import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import WrapperContainer from './WrapperContainer';
import {ButtonComp} from './ButtonComp';
import {moderateScale, textScale} from '../styles/responsiveSize';
import fontFamily from '../styles/fontFamily';
import colors from '../styles/colors';
import Icons from 'react-native-vector-icons/Ionicons';
import LOCK from '../assets/svgs/locking.svg';
import {useNavigation} from '@react-navigation/native';
const LoginFirst = () => {
  const navigation = useNavigation();
  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      {/* <TouchableOpacity onPress={() => navigation.goBack()}>
        <Icons
          name="chevron-back-outline"
          color={colors.themeColor}
          size={26}
        />
      </TouchableOpacity> */}
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: moderateScale(24),
        }}>
        <View style={{alignItems: 'center'}}>
          <LOCK />
        </View>

        <Text style={styles.txtStyle}>Please login first</Text>
        <ButtonComp
          title="Login"
          onPress={() => navigation.navigate('login')}
        />
        <TouchableOpacity onPress={() => navigation.pop()}>
          <Text style={styles.smtxtStyle}>Go Back</Text>
        </TouchableOpacity>
      </View>
    </WrapperContainer>
  );
};

export default LoginFirst;

const styles = StyleSheet.create({
  txtStyle: {
    fontFamily: fontFamily.semiBold,
    fontSize: textScale(20),
    color: colors.whiteColor,
    textAlign: 'center',
    padding: moderateScale(24),
  },
  smtxtStyle: {
    fontFamily: fontFamily.semiBold,
    fontSize: textScale(14),
    color: colors.gray5,
    textAlign: 'center',
    padding: moderateScale(24),
  },
});

import {Keyboard, StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import WrapperContainer from '../../components/WrapperContainer';
import {moderateScale, textScale} from '../../styles/responsiveSize';
import {useNavigation} from '@react-navigation/native';
import Header from '../../components/Header';
import ForgotIcon from '../../assets/svgs/forgot.svg';
import fontFamily from '../../styles/fontFamily';
import colors from '../../styles/colors';
import InputComp from '../../components/InputComp';
import {ButtonComp} from '../../components/ButtonComp';
import axiosInstance from '../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import {showError} from '../../utils/helperFunctions';
const ForgotScreen = () => {
  const navigation = useNavigation();
  const [inputs, setInputs] = useState({email: ''});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const handleError = (error, input) => {
    setErrors(prevState => ({...prevState, [input]: error}));
  };

  const onPressValidate = () => {
    Keyboard.dismiss();
    let isValid = true;

    if (!inputs.email) {
      handleError('Enter your E-mail', 'email');
      isValid = false;
      return;
    } else if (!inputs.email.match(/\S+@\S+\.\S+/)) {
      handleError('Enter your Valid E-mail', 'email');
      isValid = false;
      return;
    }

    if (isValid) {
      setLoading(true);
      const payload = {
        email: inputs.email.trim().toLowerCase(),
      };
      // console.log('payload', payload);
      axiosInstance
        .post(`auth/forgotPasswordOtp`, payload)
        .then(res => {
          if (res && res.data) {
            let resp = res.data.data;
            navigation.navigate('checkemail', {value: resp});
          }
        })
        .catch(err => {
          if (err && err.response && err.response.data) {
            console.log('err', err.response.data);
            let errResp = err.response.data;
            showError(errResp.message);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  return (
    <WrapperContainer style={{padding: moderateScale(14)}}>
      <Header back onPress={() => navigation.goBack()} />
      <View>
        <View>
          <View style={{alignItems: 'center', marginBottom: moderateScale(14)}}>
            <ForgotIcon />
          </View>

          <Text style={[styles.textStyleSm, {marginBottom: moderateScale(14)}]}>
            Enter the email associated with your account and we’ll send an email
            with instructions to reset your password
          </Text>
        </View>

        <InputComp
          placeholder={'Enter your E-mail'}
          // keyboardType="numeric"
          onChangeText={text => handleOnchange(text, 'email')}
          onFocus={() => handleError(null, 'email')}
          error={errors.email}
          value={inputs.email}
          iconName="email"
          // maxLength={10}
        />
        <View style={{marginTop: moderateScale(14)}}>
          <ButtonComp
            title="Send"
            isLoading={loading}
            onPress={onPressValidate}
          />
        </View>
      </View>
    </WrapperContainer>
  );
};

export default ForgotScreen;

const styles = StyleSheet.create({
  textStyle: {
    color: colors.whiteColor,
    fontFamily: fontFamily.semiBold,
    fontSize: textScale(24),
    textAlign: 'center',
  },
  textStyleSm: {
    color: colors.gray1,
    fontFamily: fontFamily.medium,
    fontSize: textScale(16),
    textAlign: 'center',
  },
});

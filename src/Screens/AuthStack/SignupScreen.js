import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {useCallback, useState} from 'react';
import fontFamily from '../../styles/fontFamily';
import {ButtonComp} from '../../components/ButtonComp';
import colors from '../../styles/colors';
import {moderateScale, textScale, width} from '../../styles/responsiveSize';
import WrapperContainer from '../../components/WrapperContainer';
import SignupIcon from '../../assets/svgs/signup.svg';
import InputComp from '../../components/InputComp';
import {useNavigation} from '@react-navigation/native';
import axiosInstance from '../../utils/axiosInstance';
import {showError, showSucess} from '../../utils/helperFunctions';
import {userLogin} from '../../redux/actions/auth';
import HeaderComp from '../../components/Header';
import {useSelector} from 'react-redux';
import socketManager from '../MainStack/LiveStreaming/services/SocketManager';
const SignupScreen = () => {
  const navigation = useNavigation();
  const userToken = useSelector(state => state.auth.userToken);
  const [inputs, setInputs] = useState({email: '', password: '', name: ''});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const handleError = (error, input) => {
    setErrors(prevState => ({...prevState, [input]: error}));
  };

  const onValidate = () => {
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

    if (!inputs.name) {
      handleError('Enter your Name', 'name');
      isValid = false;
      return;
    }

    if (!inputs.password) {
      handleError('Enter your Password', 'password');
      isValid = false;
      return;
    } else if (
      !inputs.password.match(
        /^(?=.*\d)(?=.*[!@#$%^&*])(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
      )
    ) {
      handleError(
        'Password must contain min. 8 letter, at least a symbol, upper and lower case letters and a number',
        'password',
      );
      isValid = false;
      return;
    }

    if (isValid) {
      Signup();
    }
  };

  const Signup = useCallback(async () => {
    setLoading(true);
    const payload = {
      email: inputs.email.trim().toLowerCase(),
      password: inputs.password,
      name: inputs.name,
      confirm_password: inputs.password,
      deviceToken: userToken,
      userStatus: 0,
    };
    // console.log('payload', payload);
    axiosInstance
      .post('auth/registerWithApp', payload)
      .then(res => {
        if (res && res.data) {
          console.log('res', res.data);
          // userLogin(res.data);
          socketManager.onChangedEvent(true);
          navigation.navigate('otp', {value: res.data.data});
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
  }, [inputs, navigation, userToken]);

  return (
    <WrapperContainer style={{padding: moderateScale(14)}}>
      <HeaderComp back onPress={() => navigation.goBack()} />
      <View>
        <View style={{alignItems: 'center', marginBottom: moderateScale(14)}}>
          <SignupIcon />
        </View>

        <Text style={[styles.textStyleSm, {marginBottom: moderateScale(14)}]}>
          Please login or signup to continue to our app
        </Text>
      </View>

      <KeyboardAvoidingView
        style={{flex: 1, marginTop: moderateScale(14)}}
        behavior={Platform.OS === 'ios' ? 'padding' : {}}>
        <ScrollView keyboardShouldPersistTaps={'always'}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={{flex: 1, backgroundColor: colors.blackColor}}>
              <InputComp
                placeholder={'Enter your E-mail'}
                // keyboardType="numeric"
                onChangeText={text => handleOnchange(text, 'email')}
                onFocus={() => handleError(null, 'email')}
                error={errors.email}
                iconName="email"
                // maxLength={10}
              />

              <InputComp
                placeholder={'Enter your Name'}
                // keyboardType="numeric"
                onChangeText={text => handleOnchange(text, 'name')}
                onFocus={() => handleError(null, 'name')}
                error={errors.name}
                iconName="account"
                // maxLength={10}
              />

              <InputComp
                placeholder={'Enter your Password'}
                // keyboardType="numeric"
                onChangeText={text => handleOnchange(text, 'password')}
                onFocus={() => handleError(null, 'password')}
                error={errors.password}
                iconName="lock"
                password
                // maxLength={10}
              />

              <Text
                style={{
                  color: colors.whiteColor,
                  textAlign: 'center',
                  fontFamily: fontFamily.medium,
                  fontSize: textScale(14),
                  //  marginTop: moderateScale(24),
                  marginBottom: moderateScale(14),
                }}>
                By logging in you agree to our terms of service and privacy
                policy
              </Text>

              <ButtonComp
                title="Sign in"
                isLoading={loading}
                onPress={onValidate}
              />
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>

        <TouchableOpacity onPress={() => navigation.navigate('login')}>
          <Text style={[styles.textStyleSm, {color: colors.whiteColor}]}>
            Already have an account ?
            <Text style={[styles.textStyleSm, {color: colors.themeColor}]}>
              {' '}
              Sign in.
            </Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </WrapperContainer>
  );
};

export default SignupScreen;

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

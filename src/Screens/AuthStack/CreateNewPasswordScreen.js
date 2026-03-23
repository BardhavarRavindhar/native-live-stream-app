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
import Header from '../../components/Header';
import WrapperContainer from '../../components/WrapperContainer';
import CreatePassIcon from '../../assets/svgs/createpass.svg';
import ChangePassIcon from '../../assets/svgs/chnagepass.svg';
import InputComp from '../../components/InputComp';
import {useNavigation} from '@react-navigation/native';
import axiosInstance from '../../utils/axiosInstance';
import {showError, showSucess} from '../../utils/helperFunctions';
const CreateNewPasswordScreen = ({route}) => {
  const navigation = useNavigation();
  const {userId, isLogin} = route.params;
  const [inputs, setInputs] = useState({password: '', passwordc: ''});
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
        'Password must contain min 8 letter,at least a symbol, upper and lower case letters and a number',
        'password',
      );
      isValid = false;
      return;
    }
    if (!inputs.passwordc) {
      handleError('Please Confirm Password', 'passwordc');
      isValid = false;
      return;
    } else if (inputs.password !== inputs.passwordc) {
      handleError('Password Should Match', 'passwordc');
      isValid = false;
      return;
    }

    if (isValid) {
      ChangePassword();
    }
  };

  const ChangePassword = useCallback(async () => {
    setLoading(true);
    const payload = {
      userId: userId,
      password: inputs.password,
      confirm_password: inputs.passwordc,
    };

    axiosInstance
      .post('auth/changePassword', payload)
      .then(res => {
        if (res && res.data) {
          console.log('res', res.data);
          showSucess(res.data.message);
          if (isLogin) {
            navigation.goBack();
          } else {
            navigation.navigate('login');
          }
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
  }, [inputs, navigation, userId, isLogin]);

  return (
    <WrapperContainer style={{padding: moderateScale(14)}}>
      {isLogin && <Header back onPress={() => navigation.goBack()} />}
      <View style={{marginTop: moderateScale(12)}}>
        <View style={{alignItems: 'center', marginBottom: moderateScale(14)}}>
          {isLogin ? <ChangePassIcon /> : <CreatePassIcon />}
        </View>

        <Text style={[styles.textStyleSm, {marginBottom: moderateScale(14)}]}>
          Your New Password must be different from previous used passwords
        </Text>
      </View>

      <KeyboardAvoidingView
        style={{flex: 1, marginTop: moderateScale(14)}}
        behavior={Platform.OS === 'ios' ? 'padding' : {}}>
        <ScrollView
          keyboardShouldPersistTaps={'always'}
          style={{marginBottom: Platform.OS === 'ios' ? moderateScale(14) : 0}}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={{flex: 1, backgroundColor: colors.blackColor}}>
              <InputComp
                placeholder={'Enter New Password'}
                // keyboardType="numeric"
                onChangeText={text => handleOnchange(text, 'password')}
                onFocus={() => handleError(null, 'password')}
                error={errors.password}
                iconName="lock"
                password
                // maxLength={10}
              />

              <InputComp
                placeholder={'Please Confirm Password'}
                // keyboardType="numeric"
                onChangeText={text => handleOnchange(text, 'passwordc')}
                onFocus={() => handleError(null, 'passwordc')}
                error={errors.passwordc}
                iconName="lock"
                password
                // maxLength={10}
              />

              <View
                style={{
                  marginTop: moderateScale(14),
                }}>
                <ButtonComp
                  title="Confirm"
                  isLoading={loading}
                  onPress={onValidate}
                />
              </View>

              {/* <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: moderateScale(14),
                }}>
                <View
                  style={{
                    width: width / 5,
                    height: 1,
                    backgroundColor: colors.whiteColor,
                  }}
                />
                <Text
                  style={{
                    color: colors.whiteColor,
                    fontFamily: fontFamily.semiBold,
                    fontSize: textScale(14),
                  }}>
                  {'  '}
                  Or
                  {'  '}
                </Text>
                <View
                  style={{
                    width: width / 5,
                    height: 1,
                    backgroundColor: colors.whiteColor,
                  }}
                />
              </View> */}
              {/* <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: moderateScale(20),
                  marginTop: moderateScale(14),
                }}>
                <GoogleIcon />
                <FbIcon />
                <AppleIcon />
              </View> */}
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>
    </WrapperContainer>
  );
};

export default CreateNewPasswordScreen;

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

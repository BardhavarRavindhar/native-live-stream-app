import {useNavigation} from '@react-navigation/native';
import {useCallback, useEffect, useRef, useState} from 'react';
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
import axiosInstance from '../../utils/axiosInstance';
import {showError, showSucess} from '../../utils/helperFunctions';
import {userLogin} from '../../redux/actions/auth';
import {moderateScale, textScale, width} from '../../styles/responsiveSize';
import WrapperContainer from '../../components/WrapperContainer';
import HeaderComp from '../../components/Header';
import InputComp from '../../components/InputComp';
import colors from '../../styles/colors';
import {ButtonComp} from '../../components/ButtonComp';
import fontFamily from '../../styles/fontFamily';
import LoginIcon from '../../assets/svgs/login.svg';
import GoogleIcon from '../../assets/svgs/google.svg';
import InstaIcon from '../../assets/svgs/insta.svg';
import AppleIcon from '../../assets/svgs/apples.svg';
import {useSelector} from 'react-redux';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import {WEB_CLIENT_ID, INSTAGRAM_LOGIN} from '@env';
import axios from 'axios';
import socketManager from '../MainStack/LiveStreaming/services/SocketManager';
import appleAuth, {
  appleAuthAndroid,
} from '@invertase/react-native-apple-authentication';
import 'react-native-get-random-values';
import {v4 as uuid} from 'uuid';
import auth from '@react-native-firebase/auth';

const LoginScreen = () => {
  const navigation = useNavigation();
  const [token, setToken] = useState(null);
  const userToken = useSelector(state => state.auth.userToken);
  const [inputs, setInputs] = useState({email: '', password: ''});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);

  // Handle user state changes
  function onAuthStateChanged(user) {
    setUser(user);
    if (initializing) setInitializing(false);
  }

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
    return subscriber; // unsubscribe on unmount
  }, []);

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

    if (isValid) {
      Login();
    }
  };

  const Login = useCallback(() => {
    // navigation.navigate('getotp');
    setLoading(true);
    const payload = {
      email: inputs.email.trim().toLowerCase(),
      password: inputs.password,
      deviceToken: userToken,
    };

    axiosInstance
      .post('auth/login', payload)
      .then(res => {
        if (res && res.data) {
          if (res.data.status) {
            // let userData = res.data.data;
            // console.log('userData', userData);

            userLogin(res.data);
            // navigation.pop(2);
            socketManager.reconnectSocket();
            socketManager.onChangedEvent(true);
            navigation.navigate('performance');
            // RNRestart.restart();
            // let bytes = CryptoJS.AES.decrypt(
            //   userData?.email,
            //   '$$JamRack@2024&LiveStream@2024$$',
            // );
            // let emailVal = bytes.toString(CryptoJS.enc.Utf8);

            // axiosInstance
            //   .get(`auth/sendOtp?email=${emailVal}`)
            //   .then(val => {
            //     if (val.data.status) {
            //       console.log('yo', val.data);
            //       navigation.navigate('otp', {value: userData});
            //     }
            //   })
            //   .catch(error => {
            //     console.log('error', error);
            //   })
            //   .finally(() => {
            //     setLoading(false);
            //   });
            //  navigation.navigate('otp', {value: res.data.data});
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
  }, [inputs, userToken, navigation]);

  const LoginByGoogle = useCallback(
    data => {
      setLoading(true);
      const payload = {
        email: data.user.email,
        name: data.user.name,
        loginBy: 'google',
        deviceToken: userToken,
      };

      axiosInstance
        .post('auth/createUserByGoogle', payload)
        .then(res => {
          if (res && res.data) {
            if (res.data.status) {
              userLogin(res.data);
              socketManager.reconnectSocket();
              socketManager.onChangedEvent(true);
              navigation.navigate('performance');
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
    },
    [userToken, navigation],
  );

  const LoginByInstagram = useCallback(() => {
    socketManager.reconnectSocket();
    navigation.navigate('instagramWeb', {
      uri: INSTAGRAM_LOGIN,
      isPalace: false,
    });
  }, [navigation]);

  const _signIn = async () => {
    try {
      GoogleSignin.configure({
        offlineAccess: false,
        webClientId: WEB_CLIENT_ID,
      });

      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();

      if (userInfo.type === 'cancelled') {
        setLoading(false);
        return;
      }

      LoginByGoogle(userInfo?.data);
    } catch (error) {
      console.log(error);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        console.log('User cancelled the login');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        console.log('Sign-in is in progress already');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        console.log('Play services not available or outdated');
      } else {
        console.log('Some other error occurred');
      }
    }
  };

  const LoginByApple = useCallback(
    data => {
      setLoading(true);
      const payload = {
        email: user.email,
        loginBy: 'apple',
        deviceToken: userToken,
        ...(user.displayName && {name: user.displayName}),
      };

      axiosInstance
        .post('auth/createUserByGoogle', payload)
        .then(res => {
          if (res && res.data) {
            if (res.data.status) {
              userLogin(res.data);
              socketManager.reconnectSocket();
              socketManager.onChangedEvent(true);
              navigation.navigate('performance');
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
    },
    [userToken, navigation, user],
  );

  const signInWithAppleIos = async () => {
    const appleAuthRequestResponse = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
    });

    if (!appleAuthRequestResponse.identityToken) {
      throw new Error('Apple Sign-In failed - no identify token returned');
    }

    const {identityToken, nonce} = appleAuthRequestResponse;
    const appleCredential = auth.AppleAuthProvider.credential(
      identityToken,
      nonce,
    );

    console.log('appleCredential', appleCredential);

    return auth().signInWithCredential(appleCredential);
  };

  const signInWithApple = async () => {
    if (Platform.OS === 'ios') {
      signInWithAppleIos().then(() => console.log('Apple sign-in complete!'));
    }
  };

  console.log('user', user);

  useEffect(() => {
    if (user) {
      LoginByApple();
    }
  }, [LoginByApple, user]);

  return (
    <WrapperContainer style={{padding: moderateScale(14)}}>
      <HeaderComp back onPress={() => navigation.goBack()} />
      <View>
        <View style={{alignItems: 'center', marginBottom: moderateScale(14)}}>
          <LoginIcon />
        </View>

        <Text style={[styles.textStyleSm, {marginBottom: moderateScale(14)}]}>
          Please login or signup to continue to our app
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
                placeholder={'Enter your E-mail'}
                // keyboardType="numeric"
                onChangeText={text => handleOnchange(text, 'email')}
                onFocus={() => handleError(null, 'email')}
                error={errors.email}
                iconName="email"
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

              <View
                style={{
                  marginBottom: moderateScale(24),
                }}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('forgot')}
                  style={{width: width / 3}}>
                  <Text
                    style={{
                      color: colors.lightColor,
                      fontFamily: fontFamily.semiBold,
                      fontSize: textScale(14),
                    }}>
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
              </View>

              <ButtonComp
                title="Log in"
                isLoading={loading}
                onPress={onValidate}
              />
              <View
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
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: moderateScale(20),
                  marginTop: moderateScale(14),
                }}>
                <TouchableOpacity
                  onPress={_signIn}
                  style={{
                    backgroundColor: colors.whiteColorOpacity20,
                    padding: moderateScale(10),
                    borderRadius: moderateScale(50),
                  }}>
                  <GoogleIcon />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={LoginByInstagram}
                  style={{
                    backgroundColor: colors.whiteColorOpacity20,
                    padding: moderateScale(10),
                    borderRadius: moderateScale(50),
                  }}>
                  <InstaIcon />
                </TouchableOpacity>
                {Platform.OS === 'ios' && (
                  <TouchableOpacity
                    onPress={signInWithApple}
                    style={{
                      backgroundColor: colors.whiteColor,
                      padding: moderateScale(10),
                      borderRadius: moderateScale(50),
                    }}>
                    <AppleIcon />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>

        <TouchableOpacity onPress={() => navigation.navigate('signup')}>
          <Text
            style={[
              styles.textStyleSm,
              {
                color: colors.whiteColor,
              },
            ]}>
            Don’t have account ?
            <Text style={[styles.textStyleSm, {color: colors.themeColor}]}>
              {' '}
              Create one.
            </Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </WrapperContainer>
  );
};

export default LoginScreen;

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

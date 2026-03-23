import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {
  height,
  moderateScale,
  textScale,
  width,
} from '../../../styles/responsiveSize';
import Icons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import LinearGradient from 'react-native-linear-gradient';
import {ButtonComp} from '../../../components/ButtonComp';
import {useSelector} from 'react-redux';
import axiosInstance from '../../../utils/axiosInstance';
import {showError, showSucess} from '../../../utils/helperFunctions';
import ModalComp from '../../../components/ModalComp';
import InputComp from '../../../components/InputComp';
import CryptoJS from 'react-native-crypto-js';
import {WebView} from 'react-native-webview';
import {EMAIL_KEY} from '@env';
const WalletScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const userData = useSelector(state => state.auth.userData);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingConnect, setLoadingConnect] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [amount, setAmount] = useState('');
  const [email, setEmail] = useState('');
  const [info, setInfo] = useState(undefined);
  const [webviewShown, setWebViewShown] = useState(false);
  const [stripeConn, setStripeConn] = useState(false);
  const [webviewUrl, setWebViewUrl] = useState('');
  const [payType, setType] = useState('Stripe');
  const [inputs, setInputs] = useState({otp: ''});
  const [errors, setErrors] = useState({});

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const handleError = (error, input) => {
    setErrors(prevState => ({...prevState, [input]: error}));
  };

  const [showPassModal, setShowPassModal] = useState(false);

  const onGeterify = async () => {
    try {
      const res = await axiosInstance.get(
        `user/getUserById?userId=${userData?.data?._id}`,
      );
      if (res && res.data) {
        let data = res.data;
        if (data.status) {
          setInfo(data.data);
        }
      }
    } catch (error) {}
  };

  useEffect(() => {
    if (info !== undefined) {
      let bytes = CryptoJS.AES.decrypt(info?.email, EMAIL_KEY);
      let originalText = bytes.toString(CryptoJS.enc.Utf8);
      setEmail(originalText);
    }
  }, [info]);

  const VerifyOtpFirst = () => {
    if (inputs.otp.length >= 6) {
      setLoading(true);
      const payload = {
        otp: Number(inputs.otp),
        userId: userData?.data?._id,
      };

      axiosInstance
        .post('auth/otpVerification', payload)
        .then(res => {
          if (res && res.data) {
            if (res.data.status) {
              console.log('res', res.data);
              setShowPassModal(false);
              WithdrawReq();
            }
          }
        })
        .catch(err => {
          if (err && err.response && err.response.data) {
            console.log('err', err.response.data);
            let errResp = err.response.data;
            // showError(errResp.message);
            handleError(errResp.message, 'otp');
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      handleError('Invalid OTP', 'otp');
    }
  };

  const WithdrawReq = useCallback(() => {
    setLoading(true);
    const payload = {
      userId: userData.data._id,
      withdrawAmount: amount,
      status: 'Pending',
      withdrawBy: payType,
    };

    axiosInstance
      .post(`ticket/withdrawByUser`, payload)
      .then(res => {
        if (res && res.data) {
          showSucess(res.data.message);
          getWithdrawAmt();
          setAmount('');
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
  }, [amount, payType, userData, getWithdrawAmt]);

  const OtpReq = () => {
    Keyboard.dismiss();
    if (amount !== '' && amount !== '0') {
      if (amount <= wallet?.leftAmount) {
        setLoading(true);
        axiosInstance
          .get(`auth/sendOtp?email=${email}`)
          .then(val => {
            if (val.data.status) {
              console.log('yo', val.data);
              setShowPassModal(true);
              setLoading(false);
            }
          })
          .catch(error => {
            setLoading(false);
            console.log('error', error);
          });
      } else {
        showError('Amount Should Not Be Greater Than Available Balance');
      }
    } else {
      showError('Enter Withdraw Amount');
    }
  };

  const creteStripeConnect = useCallback(async () => {
    let payload = {
      userId: userData?.data?._id,
    };

    try {
      setLoadingConnect(true);
      const res = await axiosInstance.post(
        '/stripe/createStripeConnectAccount',
        payload,
      );

      if (res && res.data) {
        let resp = res.data.data;
        if (resp.url) {
          navigation.navigate('stripeWeb', {url: resp.url});
        }
      }
    } catch (err) {
      if (err && err.response && err.response.data) {
        console.log('err', err.response.data);
        let errResp = err.response.data;
        showError(errResp.message);
      }

      return null;
    } finally {
      setLoadingConnect(false);
    }
  }, [navigation, userData?.data?._id]);

  const getWithdrawAmt = useCallback(async () => {
    try {
      const res = await axiosInstance.get(
        `/ticket/getWalletById?userId=${userData.data._id}`,
      );
      if (res && res.data) {
        let respp = res.data.data;
        setWallet(respp);
      }
    } catch (error) {}
  }, [userData.data._id]);

  const getStripeAccDetails = useCallback(async () => {
    let payload = {
      userId: userData?.data?._id,
    };
    try {
      setLoadingDetails(true);
      const res = await axiosInstance.post(
        '/stripe/get_connected_account_details',
        payload,
      );

      if (res && res.data) {
        let respp = res.data.data;
        //   console.log('getStripeAccDetails', respp);

        if (respp !== undefined) {
          setStripeConn(true);
        } else {
          setStripeConn(false);
        }
      }
    } catch (error) {
    } finally {
      setLoadingDetails(false);
    }
  }, [userData.data._id]);

  const getStripeConnectDetails = useCallback(async () => {
    let payload = {
      userId: userData?.data?._id,
    };
    try {
      setLoadingDetails(true);
      const res = await axiosInstance.post(
        '/stripe/get_stripe_connect_details',
        payload,
      );

      if (res && res.data) {
        let respp = res.data.data;
        console.log('getStripeConnectDetails', respp);
        if (respp == null) {
          setStripeConn(false);
        }
        if (respp.connect_onbording_status) {
          setStripeConn(true);
        } else {
          setStripeConn(false);
        }
      }
    } catch (error) {
    } finally {
      setLoadingDetails(false);
    }
  }, [userData.data._id]);

  const getStripeLoginDetails = useCallback(async () => {
    let payload = {
      userId: userData?.data?._id,
    };
    try {
      setLoadingConnect(true);
      const res = await axiosInstance.post(
        '/stripe/get_stripe_login_link',
        payload,
      );

      if (res && res.data) {
        let respp = res.data.data;
        navigation.navigate('stripeWeb', {url: respp.url});
      }
    } catch (error) {
      console.log('SignIn Error', error);
    } finally {
      setLoadingConnect(false);
    }
  }, [userData.data._id, navigation]);

  const delStripeLoginDetails = useCallback(async () => {
    let payload = {
      userId: userData?.data?._id,
    };
    try {
      setLoadingDetails(true);
      const res = await axiosInstance.post(
        '/stripe/delete_stripe_connect_account',
        payload,
      );

      if (res && res.data) {
        let respp = res.data;
        console.log('resp', respp);
        getStripeConnectDetails();
      }
    } catch (error) {
      console.log('Signout Error', error);
    }
  }, [getStripeConnectDetails, userData?.data?._id]);

  useEffect(() => {
    onGeterify();
  }, []);

  useEffect(() => {
    getWithdrawAmt();
    // getStripeAccDetails();
    getStripeConnectDetails();
  }, [getWithdrawAmt, getStripeConnectDetails, isFocused]);
  return (
    <WrapperContainer>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: moderateScale(12),
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icons
              name="chevron-back-outline"
              color={colors.themeColor}
              size={26}
            />
          </TouchableOpacity>

          <Text
            style={{
              color: colors.whiteColor,
              fontFamily: fontFamily.semiBold,
              fontSize: textScale(20),
              textTransform: 'capitalize',
              marginBottom: moderateScale(5),
            }}>
            Wallet
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('withdrawhistory')}
          activeOpacity={0.7}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}>
          <Icon name="history" color={colors.themeColor} size={24} />
        </TouchableOpacity>
      </View>
      <Text style={styles.bigText}>
        <Text style={{color: colors.themeColor}}>$</Text> {wallet?.totalAmount}
      </Text>
      <Text
        style={{
          textAlign: 'center',
          color: colors.gray5,
          fontFamily: fontFamily.semiBold,
          fontSize: textScale(16),
        }}>
        Current Balance
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          marginTop: moderateScale(24),
          marginHorizontal: moderateScale(12),
        }}>
        <View style={{...styles.buttonContainer}} activeOpacity={0.7}>
          <LinearGradient
            colors={[
              'rgba(185, 140, 13, 0.5)',
              'rgba(187, 138, 1, 1)',
              'rgba(185, 140, 13, 0.5)',
            ]}
            locations={[0, 0.5, 1.0]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.linearGradient}>
            <Text style={{...styles.textStyle}}>$ {wallet?.leftAmount}</Text>
            <Text style={{...styles.textStyle1}}>Available Balance</Text>
          </LinearGradient>
        </View>
        <View style={{...styles.buttonContainer}} activeOpacity={0.7}>
          <LinearGradient
            colors={[
              'rgba(185, 140, 13, 0.5)',
              'rgba(187, 138, 1, 1)',
              'rgba(185, 140, 13, 0.5)',
            ]}
            locations={[0, 0.5, 1.0]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.linearGradient}>
            <Text style={{...styles.textStyle}}>
              $ {wallet?.totalAmount - wallet?.leftAmount}
            </Text>
            <Text style={{...styles.textStyle1}}>Withdrawal</Text>
          </LinearGradient>
        </View>
      </View>
      <ScrollView
        keyboardShouldPersistTaps={'always'}
        style={{marginBottom: Platform.OS === 'ios' ? moderateScale(14) : 0}}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{flex: 1, backgroundColor: colors.blackColor}}>
            <View
              style={{
                // flex: 1,
                height: height * 0.75,
                backgroundColor: colors.blackColor,
                borderWidth: 1.5,
                borderColor: colors.whiteColor,
                borderTopLeftRadius: moderateScale(45),
                borderTopRightRadius: moderateScale(45),
                marginTop: moderateScale(24),
              }}>
              <Text
                style={{
                  textAlign: 'center',
                  color: colors.gray5,
                  fontFamily: fontFamily.medium,
                  fontSize: textScale(16),
                  top: moderateScale(12),
                }}>
                {stripeConn
                  ? 'Enter the amount you want to withdraw'
                  : 'Connect Your Stripe Acc. Before Withdrawal'}
              </Text>

              <View
                style={{
                  marginTop: moderateScale(12),
                  marginBottom: moderateScale(12),
                  alignItems: 'center',
                }}>
                <TextInput
                  style={styles.input}
                  placeholder="$ 0.0"
                  placeholderTextColor={
                    stripeConn ? colors.whiteColor : colors.gray5
                  }
                  keyboardType="number-pad"
                  maxLength={10}
                  value={amount}
                  editable={stripeConn}
                  onChangeText={text => setAmount(text)}
                />
              </View>
              <View style={[styles.lineStyle]} />

              <View style={{padding: moderateScale(12)}}>
                {/* <Text
                  style={{
                    color: colors.themeColor,
                    fontFamily: fontFamily.medium,
                    fontSize: textScale(16),
                    marginTop: moderateScale(12),
                  }}>
                  Select your payment method
                </Text> */}
                <View
                  style={{
                    backgroundColor: 'rgba(18, 152, 38, 0.3)',
                    borderRadius: moderateScale(12),
                    margin: moderateScale(12),
                    // padding: moderateScale(4),
                    paddingTop: moderateScale(8),
                    paddingBottom: moderateScale(8),
                  }}>
                  <View
                    style={{
                      paddingHorizontal: moderateScale(12),
                      paddingVertical: moderateScale(4),
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                      <Icons
                        name={
                          payType === 'Stripe'
                            ? 'radio-button-on'
                            : 'radio-button-off'
                        }
                        size={24}
                        color={colors.whiteColor}
                      />
                      <Text
                        style={{
                          color: colors.whiteColor,
                          fontFamily: fontFamily.bold,
                          fontSize: textScale(14),
                          marginLeft: moderateScale(8),
                        }}>
                        Stripe Connect
                      </Text>
                    </View>
                    {loadingDetails ? (
                      <ActivityIndicator
                        size={'small'}
                        color={colors.whiteColor}
                      />
                    ) : (
                      <>
                        {stripeConn ? (
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: moderateScale(12),
                            }}>
                            <TouchableOpacity
                              onPress={getStripeLoginDetails}
                              style={{
                                backgroundColor: colors.themeColor,
                                borderRadius: moderateScale(8),
                                paddingVertical: moderateScale(6),
                                paddingHorizontal: moderateScale(10),
                              }}>
                              {loadingConnect ? (
                                <ActivityIndicator
                                  size={'small'}
                                  color={colors.whiteColor}
                                />
                              ) : (
                                <Text
                                  style={{
                                    color: colors.whiteColor,
                                    fontFamily: fontFamily.medium,
                                    fontSize: textScale(14),
                                  }}>
                                  Log In
                                </Text>
                              )}
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={delStripeLoginDetails}
                              style={{
                                backgroundColor: colors.redColor,
                                marginLeft: moderateScale(12),
                                padding: moderateScale(1),
                                borderRadius: moderateScale(14),
                              }}>
                              <Icon
                                name="delete-circle-outline"
                                color={colors.whiteColor}
                                size={28}
                              />
                              {/* <Text
                                style={{
                                  color: colors.whiteColor,
                                  fontFamily: fontFamily.medium,
                                  fontSize: textScale(14),
                                }}>
                                Sign Out
                              </Text> */}
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <TouchableOpacity
                            onPress={creteStripeConnect}
                            disabled={loadingConnect}
                            style={{
                              backgroundColor: colors.themeColor,
                              borderRadius: moderateScale(8),
                              paddingVertical: moderateScale(6),
                              paddingHorizontal: moderateScale(10),
                            }}>
                            {loadingConnect ? (
                              <ActivityIndicator
                                size={'small'}
                                color={colors.whiteColor}
                              />
                            ) : (
                              <Text
                                style={{
                                  color: colors.whiteColor,
                                  fontFamily: fontFamily.medium,
                                  fontSize: textScale(14),
                                }}>
                                Connect
                              </Text>
                            )}
                          </TouchableOpacity>
                        )}
                      </>
                    )}
                  </View>
                  {/* <View style={[styles.lineStyle]} />
                  <TouchableOpacity
                    onPress={() => setType('Cheque')}
                    style={{
                      padding: moderateScale(12),
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                    <Icons
                      name={
                        payType === 'Cheque'
                          ? 'radio-button-on'
                          : 'radio-button-off'
                      }
                      size={24}
                      color={colors.whiteColor}
                    />
                    <Text
                      style={{
                        color: colors.whiteColor,
                        fontFamily: fontFamily.bold,
                        fontSize: textScale(16),
                        marginLeft: moderateScale(8),
                      }}>
                      Cheque
                    </Text>
                  </TouchableOpacity> */}
                </View>
              </View>

              {stripeConn && (
                <View style={{paddingHorizontal: moderateScale(24)}}>
                  <ButtonComp
                    onPress={OtpReq}
                    title="Withdraw"
                    isLoading={loading}
                    // onPress={() => navigation.navigate('checkemail')}
                  />
                </View>
              )}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
      <ModalComp
        key={'2'}
        animationIn="fadeInUp"
        animationOut="fadeOut"
        isVisible={showPassModal}
        hasBackdrop={true}
        backdropOpacity={0.8}
        backdropColor={'rgba(0, 0, 0, 0.8)'}
        // onBackdropPress={() => setShowPassModal(false)}
        style={{margin: 0, justifyContent: 'flex-end'}}
        avoidKeyboard>
        <View
          style={{
            ...styles.modalStyle,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            borderWidth: 1,
            borderTopLeftRadius: moderateScale(32),
            borderTopRightRadius: moderateScale(32),
            borderColor: colors.whiteColor,
            borderBlockEndColor: colors.blackColor,
          }}>
          <View style={{padding: moderateScale(12)}}>
            <View
              style={{
                position: 'absolute',
                top: moderateScale(-45),
                alignSelf: 'center',
              }}>
              <Icon
                name="close-circle"
                color={colors.themeColor}
                size={34}
                onPress={() => setShowPassModal(false)}
              />
            </View>
            <View
              style={{
                padding: moderateScale(12),
                marginTop: moderateScale(12),
              }}>
              <Text
                style={[
                  styles.ModalTextColor,
                  {marginBottom: moderateScale(14)},
                ]}>
                Verify Your OTP Sent To Your Email
              </Text>
            </View>
            <InputComp
              placeholder={'Enter OTP'}
              keyboardType="numeric"
              maxLength={6}
              onChangeText={text => handleOnchange(text, 'otp')}
              onFocus={() => handleError(null, 'otp')}
              error={errors.otp}
            />
            <ButtonComp
              title="Verify"
              onPress={VerifyOtpFirst}
              isLoading={loading}
            />
          </View>
        </View>
      </ModalComp>
    </WrapperContainer>
  );
};

export default WalletScreen;

const styles = StyleSheet.create({
  bigText: {
    textAlign: 'center',
    color: colors.whiteColor,
    fontFamily: fontFamily.bold,
    fontSize: textScale(34),
    marginTop: moderateScale(24),
  },
  buttonContainer: {
    borderRadius: moderateScale(12),
    height: moderateScale(50),
    width: width / 2.6,
    overflow: 'hidden',
  },
  linearGradient: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },

  textStyle: {
    fontFamily: fontFamily.semiBold,
    color: colors.whiteColor,
    fontSize: textScale(18),
  },
  textStyle1: {
    fontFamily: fontFamily.semiBold,
    color: colors.whiteColor,
    fontSize: textScale(14),
    opacity: 0.75,
  },
  lineStyle: {
    borderBottomWidth: 0.5,
    borderBottomColor: colors.gray5,
    marginHorizontal: moderateScale(14),
  },
  btnTextStyle: {
    fontSize: textScale(14),
    paddingHorizontal: moderateScale(10),
    fontFamily: fontFamily.bold,
    color: colors.blackColor,
  },
  input: {
    backgroundColor: colors.blackColor,
    borderColor: colors.themeColor,
    fontSize: textScale(40),
    color: colors.whiteColor,
    fontFamily: fontFamily.bold,
  },
  modalStyle: {
    borderTopRightRadius: moderateScale(8),
    borderTopLeftRadius: moderateScale(8),
    paddingBottom: moderateScale(moderateScale(32)),
  },

  ModalTextColor: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(16),
    textAlign: 'center',
    color: colors.whiteColor,
  },
});

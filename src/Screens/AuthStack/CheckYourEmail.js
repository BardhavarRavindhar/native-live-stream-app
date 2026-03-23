import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useState} from 'react';
import WrapperContainer from '../../components/WrapperContainer';
import {moderateScale, textScale} from '../../styles/responsiveSize';
import {useNavigation} from '@react-navigation/native';
import Header from '../../components/Header';
import EmailIcon from '../../assets/svgs/email.svg';
import fontFamily from '../../styles/fontFamily';
import colors from '../../styles/colors';
import {openInbox} from 'react-native-email-link';
import {ButtonComp} from '../../components/ButtonComp';
import InputComp from '../../components/InputComp';
import axiosInstance from '../../utils/axiosInstance';
import {showError, showSucess} from '../../utils/helperFunctions';
const CheckEmail = ({route}) => {
  const {value} = route.params;
  const navigation = useNavigation();
  const [inputs, setInputs] = useState({otp: ''});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const handleError = (error, input) => {
    setErrors(prevState => ({...prevState, [input]: error}));
  };

  const onPressOpenEmail = async () => {
    openInbox();
  };

  const onPressVerify = useCallback(async () => {
    if (inputs.otp.length >= 6) {
      setLoading(true);
      const payload = {
        otp: Number(inputs.otp),
        userId: value._id,
      };
      axiosInstance
        .post('auth/otpVerification', payload)
        .then(res => {
          if (res && res.data) {
            if (res.data.status) {
              showSucess(res.data.message);
              navigation.navigate('createnewpassword', {
                userId: value._id,
                isLogin: false,
              });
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
    } else {
      showError('Invalid OTP');
    }
  }, [inputs, value, navigation]);

  return (
    <WrapperContainer style={{padding: moderateScale(14)}}>
      <View style={{marginTop: moderateScale(12)}}>
        <View>
          <View style={{alignItems: 'center', marginBottom: moderateScale(18)}}>
            <Text
              style={{
                fontFamily: fontFamily.semiBold,
                fontSize: textScale(24),
                color: colors.whiteColor,
              }}>
              OTP Authentication
            </Text>
          </View>

          {/* <Text style={[styles.textStyleSm, {marginBottom: moderateScale(14)}]}>
            Voila! You’ve successfully verified your account
          </Text> */}
        </View>

        <InputComp
          placeholder={'Check Your Email For OTP'}
          keyboardType="numeric"
          maxLength={6}
          onChangeText={text => handleOnchange(text, 'otp')}
          onFocus={() => handleError(null, 'otp')}
          value={inputs.otp}
          error={errors.otp}
        />
        {/* <TouchableOpacity>
          <Text
            style={[
              styles.textStyless,
              {
                alignSelf: 'flex-end',
                marginHorizontal: moderateScale(4),
                marginBottom: moderateScale(8),
                color: colors.themeColor,
              },
            ]}>
            Resend
          </Text>
        </TouchableOpacity> */}
        <ButtonComp
          title="Verify"
          onPress={onPressVerify}
          isLoading={loading}
        />
      </View>
      <View style={{position: 'absolute', bottom: 0}}>
        <TouchableOpacity
          style={styles.buttonContainer}
          onPress={onPressOpenEmail}
          activeOpacity={0.7}>
          <Text style={styles.textStyless}>Open Email</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('performance')}>
          <Text
            style={[
              styles.textStyleSm,
              {
                color: colors.whiteColor,
                marginTop: moderateScale(14),
                marginBottom: moderateScale(14),
              },
            ]}>
            Skip, I’ll confirm later
          </Text>
        </TouchableOpacity>
        <Text style={[styles.textStyleSm, {marginBottom: moderateScale(14)}]}>
          Did not receive the email? Check the spam filter and try again later
        </Text>
      </View>
    </WrapperContainer>
  );
};

export default CheckEmail;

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
  buttonContainer: {
    borderRadius: moderateScale(12),
    backgroundColor: colors.gray2,
    height: moderateScale(47),
    justifyContent: 'center',
  },

  textStyless: {
    fontFamily: fontFamily.bold,
    color: colors.whiteColor,
    fontSize: textScale(18),
    textAlign: 'center',
  },
});

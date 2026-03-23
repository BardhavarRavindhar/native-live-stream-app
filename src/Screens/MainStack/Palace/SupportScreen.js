import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {useCallback, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale} from '../../../styles/responsiveSize';
import HeaderComp from '../../../components/Header';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import {ButtonComp} from '../../../components/ButtonComp';
import {showError, showSucess} from '../../../utils/helperFunctions';
import Icons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axiosInstance from '../../../utils/axiosInstance';
import {hasAndroidPermission} from '../../../utils/Permission';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {
  AWS_ACCESS_KEY_ID,
  AWS_BUCKET_NAME,
  AWS_REGION,
  AWS_SECRET_ACCESS_KEY,
} from '@env';
import {RNS3} from 'react-native-aws3';

const SupportScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [inputs, setInputs] = useState({
    subject: '',
    description: '',
  });

  const userData = useSelector(state => state.auth.userData);
  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const onPressSend = useCallback(async () => {
    Keyboard.dismiss();

    let isValid = true;

    if (!inputs.subject) {
      showError('Enter The Subject');
      isValid = false;
      return;
    }
    if (inputs.description.length < 10) {
      showError('Description Should be minimum 10 Characters');
      isValid = false;
      return;
    }
    if (isValid) {
      onSentSupport();
    }
  }, [inputs, onSentSupport]);

  const openGallery = async () => {
    if (Platform.OS === 'android' && !(await hasAndroidPermission())) {
      return;
    }

    launchImageLibrary(
      {
        mediaType: 'photo',
        includeBase64: false,
        maxHeight: 2000,
        maxWidth: 2000,
      },
      response => {
        console.log('response', response);
        if (response.didCancel) {
          console.log('User Cancelled');
        } else if (response.error) {
          console.log('Error', response.error);
        } else {
          let imgUrl = response.uri || response.assets?.[0]?.uri;
          setImage(imgUrl);
        }
      },
    );
  };

  const onSentSupport = useCallback(() => {
    if (image !== null) {
      setLoading(true);
      const file = {
        uri: image,
        name: `Img${Date.now()}.jpg`,
        type: 'image/jpeg',
      };

      console.log('file', file);

      const options = {
        bucket: AWS_BUCKET_NAME,
        region: AWS_REGION,
        accessKey: AWS_ACCESS_KEY_ID,
        secretKey: AWS_SECRET_ACCESS_KEY,
        successActionStatus: 201,
      };
      RNS3.put(file, options).then(async res => {
        if (res.status === 201) {
          let payload = {
            image: res.body.postResponse.location,
            userId: userData?.data?._id,
            subject: inputs.subject,
            description: inputs.description,
            status: 'Pending',
          };

          console.log('payload', payload);

          axiosInstance
            .post('user/createSupport', payload)
            .then(resp => {
              if (resp && resp.data) {
                // console.log('yo', res.data);
                showSucess(resp.data.message);
                navigation.goBack();
              }
            })
            .catch(err => {
              if (err && err.response && err.response.data) {
                let errResp = err.response.data;
                console.log('errresp', errResp);
                showError(errResp.message);
                setLoading(false);
              }
            })
            .finally(() => {
              setLoading(false);
            });
        }
      });
    } else {
      setLoading(true);
      let payload = {
        userId: userData?.data?._id,
        subject: inputs.subject,
        description: inputs.description,
        status: 'Pending',
      };

      console.log('payload', payload);
      axiosInstance
        .post('user/createSupport', payload)
        .then(resp => {
          if (resp && resp.data) {
            // console.log('yo', res.data);
            showSucess(resp.data.message);
            navigation.goBack();
          }
        })
        .catch(err => {
          if (err && err.response && err.response.data) {
            let errResp = err.response.data;
            console.log('errresp', errResp);
            showError(errResp.message);
            setLoading(false);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [inputs, image, userData, navigation]);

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
            Support
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('supporthistory')}
          activeOpacity={0.7}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}>
          <Icon name="history" color={colors.themeColor} size={24} />
        </TouchableOpacity>
      </View>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : {}}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{flex: 1, padding: moderateScale(12)}}>
            <TextInput
              style={styles.input}
              placeholder="Subject"
              placeholderTextColor={colors.themeColor}
              value={inputs.subject}
              onChangeText={text => handleOnchange(text, 'subject')}
            />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <Text style={styles.label}></Text>
              <Text style={[styles.label, {top: moderateScale(14)}]}>
                {inputs.description.length}/250
              </Text>
            </View>
            <TextInput
              style={[
                styles.input,
                {
                  height: moderateScale(120),
                  marginTop: moderateScale(12),
                  textAlignVertical: 'top',
                },
              ]}
              multiline={true}
              placeholder="Describe Your Issue"
              placeholderTextColor={colors.themeColor}
              value={inputs.description}
              maxLength={250}
              onChangeText={text => handleOnchange(text, 'description')}
            />
            <View style={{marginTop: moderateScale(24)}}>
              <ButtonComp
                title={image !== null ? 'image.jpg' : 'Upload A Picture'}
                onPress={openGallery}
                height={moderateScale(40)}
              />
            </View>
            <View style={{marginTop: moderateScale(24)}}>
              <ButtonComp
                title="Send"
                onPress={onPressSend}
                isLoading={loading}
              />
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </WrapperContainer>
  );
};

export default SupportScreen;

const styles = StyleSheet.create({
  label: {
    color: colors.whiteColor,
    fontFamily: fontFamily.bold,
    fontSize: textScale(14),
    marginTop: moderateScale(12),
  },
  labeldob: {
    color: colors.whiteColor,
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
    marginTop: moderateScale(12),
  },
  input: {
    height: moderateScale(42),
    borderBottomWidth: 1,
    borderBottomColor: colors.whiteColor,
    fontSize: textScale(16),
    color: colors.whiteColor,
  },
});

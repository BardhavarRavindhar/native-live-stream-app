import {
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {
  moderateScale,
  moderateScaleVertical,
  textScale,
  width,
} from '../../../styles/responsiveSize';
import HeaderComp from '../../../components/Header';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import FastImageComp from '../../../components/FastImageComp';
import {personUrl} from '../../../utils/config';
import colors from '../../../styles/colors';
import PlusProfile from '../../../assets/svgs/plusProfile.svg';
import Icons from 'react-native-vector-icons/Ionicons';
import fontFamily from '../../../styles/fontFamily';
import ModalComp from '../../../components/ModalComp';
import ImagePicker from 'react-native-image-crop-picker';
import axiosInstance from '../../../utils/axiosInstance';
import CryptoJS from 'react-native-crypto-js';
import {useSelector} from 'react-redux';
import moment from 'moment';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {
  hasAndroidPermission,
  requestCameraPermission,
} from '../../../utils/Permission';
import {showError, showSucess} from '../../../utils/helperFunctions';
import {
  AWS_ACCESS_KEY_ID,
  AWS_BUCKET_NAME,
  AWS_REGION,
  AWS_SECRET_ACCESS_KEY,
  EMAIL_KEY,
} from '@env';
import {RNS3} from 'react-native-aws3';
import {ButtonComp} from '../../../components/ButtonComp';
const EditPalaceScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [address, setAddress] = useState('');
  const [showPassModal, setShowPassModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [info, setInfo] = useState(undefined);
  const [email, setEmail] = useState('');
  const userData = useSelector(state => state.auth.userData);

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
    onGeterify();
  }, [isFocused]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get(
          `/user/getAddress?userId=${userData.data._id}`,
        );
        if (res && res.data) {
          let addr = res.data.data;

          if (addr == null) {
            setAddress('');
          } else {
            setAddress(addr);
          }
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
      }
    })();
  }, [userData, isFocused]);

  useEffect(() => {
    if (info !== undefined) {
      let bytes = CryptoJS.AES.decrypt(info?.email, EMAIL_KEY);
      let originalText = bytes.toString(CryptoJS.enc.Utf8);
      setEmail(originalText);
    }
  }, [info]);

  const openCamera = async () => {
    if (Platform.OS === 'android' && !(await requestCameraPermission())) {
      return;
    }

    launchCamera(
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

  const RemoveImage = useCallback(() => {
    if (info?.profileUrl) {
      setLoading(true);
      axiosInstance
        .delete(`user/deleteProfile?userId=${userData?.data?._id}`)
        .then(res => {
          if (res && res.data) {
            showSucess(res.data.message);
            onGeterify();
            setImage(null);
          }
        })
        .catch(err => {
          if (err && err.response && err.response.data) {
            console.log('err', err.response.data);
            let errResp = err.response.data;
            showError(errResp.message);
            setLoading(false);
          }
        })
        .finally(() => {
          setLoading(false);
          setShowPassModal(false);
        });
    } else {
      setShowPassModal(false);
      showError('Upload Profile Image First');
    }
  }, [userData, info]);

  const onPressUpdate = useCallback(() => {
    setLoading(true);
    const imageFile = {
      uri: image,
      name: `Profile${Date.now()}.jpg`,
      type: 'image/jpeg',
    };

    const options = {
      bucket: AWS_BUCKET_NAME,
      region: AWS_REGION,
      accessKey: AWS_ACCESS_KEY_ID,
      secretKey: AWS_SECRET_ACCESS_KEY,
      successActionStatus: 201,
    };

    RNS3.put(imageFile, options).then(async imageRes => {
      if (imageRes.status === 201) {
        let payload = {
          profileUrl: imageRes.body.postResponse.location,
        };

        axiosInstance
          .put(`user/updateUserById/${userData.data._id}`, payload)
          .then(resp => {
            if (resp && resp.data) {
              showSucess(resp.data.message);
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
            setShowPassModal(false);
          });
      } else {
        showError('Failed to upload image');
        setLoading(false);
      }
    });
  }, [image, userData]);

  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      <HeaderComp
        title={'Edit Palace'}
        back
        settings
        onPressSettings={() => navigation.navigate('settings')}
        onPress={() => navigation.goBack()}
      />

      <View style={{alignItems: 'center', marginTop: moderateScale(16)}}>
        <TouchableOpacity onPress={() => setShowPassModal(true)}>
          {info?.profileUrl && !image ? (
            <FastImageComp
              url={info.profileUrl}
              imageStyle={{
                width: moderateScale(100),
                height: moderateScale(100),
                borderRadius: moderateScale(12),
                borderWidth: 1,
                borderColor: colors.themeColor,
              }}
            />
          ) : image ? (
            <FastImageComp
              url={image}
              imageStyle={{
                width: moderateScale(100),
                height: moderateScale(100),
                borderRadius: moderateScale(12),
                borderWidth: 1,
                borderColor: colors.themeColor,
              }}
            />
          ) : (
            <FastImageComp
              url={personUrl}
              imageStyle={{
                width: moderateScale(100),
                height: moderateScale(100),
                borderRadius: moderateScale(12),
                borderWidth: 1,
                borderColor: colors.themeColor,
              }}
            />
          )}

          <View style={{position: 'absolute', bottom: 0, right: 0}}>
            <View
              style={{
                backgroundColor: colors.blackColor,
                borderRadius: moderateScale(50),
                borderWidth: 1,
                borderColor: colors.themeColor,
              }}>
              <PlusProfile />
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {!loading && (
        <View>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('edit', {
                name: 'name',
                value: {
                  name: info?.name,
                  email: email,
                  username: info?.username,
                  dob: moment(info?.dob).format('YYYY/MM/DD'),
                },
              })
            }
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: moderateScale(18),
              paddingHorizontal: moderateScale(6),
            }}>
            <Text style={[styles.textStyle, {width: width / 3}]}>Name</Text>
            <Text style={[styles.textStyle, {width: width / 2.2}]}>
              {info?.name}
            </Text>
            <Icons
              name="chevron-forward-outline"
              color={colors.themeColor}
              size={24}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('edit', {
                name: 'username',
                value: {
                  name: info?.name,
                  email: email,
                  username: info?.username,
                  dob: moment(info?.dob).format('YYYY/MM/DD'),
                },
              })
            }
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: moderateScale(18),
              paddingHorizontal: moderateScale(6),
            }}>
            <Text style={[styles.textStyle, {width: width / 3}]}>Username</Text>
            <Text style={[styles.textStyle, {width: width / 2.2}]}>
              @{info?.username}
            </Text>
            <Icons
              name="chevron-forward-outline"
              color={colors.themeColor}
              size={24}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('edit', {name: 'Address'})}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: moderateScale(18),
              paddingHorizontal: moderateScale(6),
            }}>
            <Text style={[styles.textStyle, {width: width / 3}]}>
              Shipping Address
            </Text>
            {address !== '' ? (
              <Text style={[styles.textStyle, {width: width / 2.2}]}>
                {address?.address}, {address?.city}, {address?.country}
              </Text>
            ) : (
              <Text style={[styles.textStyle, {width: width / 2.2}]}>
                Add New Address
              </Text>
            )}
            <Icons
              name="chevron-forward-outline"
              color={colors.themeColor}
              size={24}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate('edit', {
                name: 'email',
                value: {
                  name: info?.name,
                  email: email,
                  username: info?.username,
                  dob: moment(info?.dob).format('YYYY/MM/DD'),
                },
              })
            }
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: moderateScale(18),
              paddingHorizontal: moderateScale(6),
            }}>
            <Text style={[styles.textStyle, {width: width / 3}]}>Email</Text>
            <Text style={[styles.textStyle, {width: width / 2.2}]}>
              {email}
            </Text>
            <Icons
              name="chevron-forward-outline"
              color={colors.themeColor}
              size={24}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('edit', {
                name: 'Birth Date',
                value: {
                  name: info?.name,
                  email: email,
                  username: info?.username,
                  dob: moment(info?.dob).format('YYYY/MM/DD'),
                },
              })
            }
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: moderateScale(18),
              paddingHorizontal: moderateScale(6),
            }}>
            <Text style={[styles.textStyle, {width: width / 3}]}>
              Birth Date
            </Text>
            {info?.dob !== undefined ? (
              <Text style={[styles.textStyle, {width: width / 2.2}]}>
                {moment(info?.dob).format('MMMM Do, YYYY')}
              </Text>
            ) : (
              <Text style={[styles.textStyle, {width: width / 2.2}]}>
                Select Birth Date
              </Text>
            )}
            <Icons
              name="chevron-forward-outline"
              color={colors.themeColor}
              size={24}
            />
          </TouchableOpacity>
        </View>
      )}
      <ModalComp
        key={'1'}
        isVisible={showPassModal}
        hasBackdrop={true}
        backdropOpacity={0.8}
        backdropColor={'rgba(0, 0, 0, 0.1)'}
        // onBackdropPress={() => setShowPassModal(false)}
        style={{margin: 0, justifyContent: 'flex-end'}}
        avoidKeyboard>
        <View
          style={{
            ...styles.modalStyle,
            backgroundColor: '#000',
            borderWidth: 1,
            borderTopLeftRadius: moderateScale(32),
            borderTopRightRadius: moderateScale(32),
            borderBlockEndColor: colors.blackColor,
            borderColor: colors.whiteColor,
          }}>
          <View
            style={{
              position: 'absolute',
              top: moderateScale(-45),
              alignSelf: 'center',
            }}>
            <Icons
              name="close-circle"
              color={colors.themeColor}
              size={34}
              onPress={() => setShowPassModal(false)}
            />
          </View>
          <Text
            style={{
              fontFamily: fontFamily.semiBold,
              fontSize: textScale(18),
              color: colors.whiteColor,
              textTransform: 'capitalize',
              marginBottom: moderateScale(26),
              marginTop: moderateScale(12),
              // textAlign: 'center',
            }}>
            Edit Palace Picture
          </Text>
          <TouchableOpacity
            onPress={openGallery}
            style={{flexDirection: 'row', alignItems: 'center'}}>
            <Icons
              name="documents-outline"
              color={colors.themeColor}
              size={20}
            />
            <Text style={styles.smlText}>Edit Palace Picture</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={openCamera}
            style={{flexDirection: 'row', alignItems: 'center'}}>
            <Icons name="camera" color={colors.themeColor} size={20} />
            <Text style={styles.smlText}>Take a Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={RemoveImage}
            style={{flexDirection: 'row', alignItems: 'center'}}>
            <Icons name="trash-bin-outline" color={colors.redColor} size={18} />
            <Text style={styles.smlText}>Delete Profile Picture</Text>
          </TouchableOpacity>
          {image !== null && (
            <View
              style={{
                marginBottom: moderateScale(14),
                marginTop: moderateScale(12),
              }}>
              <ButtonComp
                title="Confirm Save"
                onPress={onPressUpdate}
                height={moderateScale(47)}
                isLoading={loading}
              />
            </View>
          )}
        </View>
      </ModalComp>
    </WrapperContainer>
  );
};

export default EditPalaceScreen;

const styles = StyleSheet.create({
  textStyle: {
    color: colors.whiteColor,
    fontFamily: fontFamily.medium,
    fontSize: textScale(14),
  },
  modalStyle: {
    padding: moderateScale(16),
    borderRadius: moderateScale(8),
    // height: moderateScale(120),
  },
  smlText: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(14),
    color: colors.whiteColor,
    padding: moderateScale(16),
  },
});

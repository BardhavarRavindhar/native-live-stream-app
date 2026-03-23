import {Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import HeaderComp from '../../../components/Header';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import Icons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialIcons';
import IconClose from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {saveUserData} from '../../../redux/reducers/auth';
import store from '../../../redux/store';
import {showError, showSucess} from '../../../utils/helperFunctions';
import ModalComp from '../../../components/ModalComp';
import {ButtonComp} from '../../../components/ButtonComp';
import Congrats from '../../../assets/svgs/congo.svg';
import axiosInstance from '../../../utils/axiosInstance';
import Verified from '../../../assets/svgs/verified.svg';
import RNRestart from 'react-native-restart';
import {useSelector} from 'react-redux';
import auth, {firebase} from '@react-native-firebase/auth';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {WEB_CLIENT_ID, INSTAGRAM_LOGIN} from '@env';
import socketManager from '../LiveStreaming/services/SocketManager';
const PalaceSettingsScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const userData = useSelector(state => state.auth.userData);
  const [showPassModal, setShowPassModal] = useState(false);
  const [isVerified, setVerified] = useState('Unverified');
  const [loading, setLoading] = useState(false);
  const [loadingV, setLoadingV] = useState(false);

  console.log('userData', userData);

  const onSignOut = async () => {
    try {
      GoogleSignin.configure({
        offlineAccess: false,
        webClientId: WEB_CLIENT_ID,
      });
      await GoogleSignin.signOut();
    } catch (error) {
      console.log('Error logging out: ', error);
    }
  };

  const onhandleLogout = () => {
    if (Platform.OS === 'android') {
      AsyncStorage.removeItem('userData')
        .then(res => {
          socketManager.disconnectSocket();
          store.dispatch(saveUserData(undefined));
          onSignOut();
          navigation.pop(2);
          navigation.navigate('performance');

          // RNRestart.restart();
        })
        .catch(error => {
          showError('Data not found');
        });
    } else {
      if (userData?.data?.loginBy === 'apple') {
        AsyncStorage.removeItem('userData')
          .then(res => {
            socketManager.disconnectSocket();
            store.dispatch(saveUserData(undefined));
            auth().signOut();
            navigation.pop(2);
            navigation.navigate('performance');

            // RNRestart.restart();
          })
          .catch(error => {
            showError('Data not found');
          });
      } else {
        AsyncStorage.removeItem('userData')
          .then(res => {
            socketManager.disconnectSocket();
            store.dispatch(saveUserData(undefined));
            onSignOut();
            navigation.pop(2);
            navigation.navigate('performance');

            // RNRestart.restart();
          })
          .catch(error => {
            showError('Data not found');
          });
      }
    }
  };

  const onGeterify = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(
        `user/getUserById?userId=${userData?.data?._id}`,
      );
      if (res && res.data) {
        let data = res.data;
        if (data.status) {
          setVerified(data.data.isVerified);
        }
      }
    } catch (error) {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const onPressVerify = async () => {
    setLoadingV(true);
    try {
      const res = await axiosInstance.get(
        `user/requestVerified?userId=${userData?.data?._id}`,
      );
      if (res && res.data) {
        let data = res.data;
        if (data.status) {
          setShowPassModal(false);
          showSucess('Verification Requested !');
        }
      }
    } catch (error) {
      setLoadingV(false);
    } finally {
      setLoadingV(false);
    }
  };

  const onOpenInstagram = useCallback(() => {
    setShowPassModal(false);
    navigation.navigate('instagramWeb', {
      uri: INSTAGRAM_LOGIN,
      isPalace: true,
    });
  }, [navigation]);

  useEffect(() => {
    onGeterify();
  }, [isFocused, loadingV]);
  return (
    <WrapperContainer>
      <View style={{padding: moderateScale(12)}}>
        <HeaderComp
          title={'Palace Setting'}
          back
          onPress={() => navigation.goBack()}
        />
      </View>

      <View style={styles.lineStyle} />
      <View style={{paddingHorizontal: moderateScale(16)}}>
        <Text style={styles.label}>CUSTOMER VIEW</Text>
        <TouchableOpacity
          style={{flexDirection: 'row', alignItems: 'center'}}
          onPress={() => navigation.navigate('acdetails')}>
          <Icons
            name="person-circle-outline"
            color={colors.themeColor}
            size={26}
          />
          <Text style={[styles.smlText, {padding: moderateScale(10)}]}>
            Account details
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{flexDirection: 'row', alignItems: 'center'}}
          onPress={() =>
            navigation.navigate('createnewpassword', {
              userId: userData?.data?._id,
              isLogin: true,
            })
          }>
          <Icons
            name="lock-closed-outline"
            color={colors.themeColor}
            size={26}
          />
          <Text style={[styles.smlText, {padding: moderateScale(10)}]}>
            Change Password
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.lineStyle} />

      <View style={{paddingHorizontal: moderateScale(16)}}>
        <Text style={styles.label}>PROFESSIONAL VIEW</Text>

        <TouchableOpacity
          style={{flexDirection: 'row', alignItems: 'center'}}
          onPress={() => setShowPassModal(true)}>
          <Verified />
          {/* <Icons name="documents-outline" color={colors.themeColor} size={20} /> */}
          <Text style={[styles.smlText, {padding: moderateScale(10)}]}>
            Verification
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{flexDirection: 'row', alignItems: 'center'}}
          onPress={() => navigation.navigate('wallet')}>
          <Icons name="wallet-outline" color={colors.themeColor} size={26} />
          <View>
            <Text style={[styles.smlText]}>Banking</Text>
            {/* <Text style={[styles.smlText1]}>
              Tickets Sold in Categories per Show ,Bank Details to Send Money ,
              Cheque , Assistance
            </Text> */}
          </View>
        </TouchableOpacity>
        {/* <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Icons name="stats-chart" color={colors.themeColor} size={26} />
          <Text style={[styles.smlText, {padding: moderateScale(10)}]}>
            Media Quality
          </Text>
        </View> */}

        <TouchableOpacity
          style={{flexDirection: 'row', alignItems: 'center'}}
          onPress={() => navigation.navigate('support')}>
          <Icons
            name="help-circle-outline"
            color={colors.themeColor}
            size={26}
          />
          <Text style={[styles.smlText, {padding: moderateScale(10)}]}>
            Help
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{flexDirection: 'row', alignItems: 'center'}}
          onPress={() => navigation.navigate('about')}>
          <Icons
            name="information-circle-outline"
            color={colors.themeColor}
            size={26}
          />
          <Text style={[styles.smlText, {padding: moderateScale(10)}]}>
            About
          </Text>
        </TouchableOpacity>
        <View style={styles.lineStyle} />
        <TouchableOpacity onPress={onhandleLogout}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Icon name="logout" color={colors.green} size={26} />
            <Text style={[styles.smlText, {padding: moderateScale(10)}]}>
              Log Out
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('delete')}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Icons name="trash-bin" color={colors.redColor} size={22} />
            <Text style={[styles.smlText, {padding: moderateScale(10)}]}>
              Delete Account
            </Text>
          </View>
        </TouchableOpacity>
      </View>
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
          <View style={{alignItems: 'center'}}>
            <View
              style={{
                position: 'absolute',
                top: moderateScale(-45),
                alignSelf: 'center',
              }}>
              <IconClose
                name="close-circle"
                color={colors.themeColor}
                size={34}
                onPress={() => setShowPassModal(false)}
              />
            </View>
            {userData?.data?.instagramId ? (
              <>
                {isVerified === 'Pending' ? (
                  <View
                    style={{
                      padding: moderateScale(12),
                      marginTop: moderateScale(12),
                      marginHorizontal: moderateScale(12),
                    }}>
                    <Text style={styles.ModalTextColor}>
                      Your Account Is Under Verification
                    </Text>
                    <Text style={styles.ModalTextColorSm}>
                      This Would take 3-4 Working Days to Authorise and Verify
                      Your Account .
                    </Text>
                  </View>
                ) : isVerified === 'Verified' ? (
                  <View
                    style={{
                      alignItems: 'center',
                      padding: moderateScale(12),
                      marginTop: moderateScale(12),
                    }}>
                    <Congrats />
                    <Text style={styles.ModalTextColor}>
                      Your Account Is Verified .
                    </Text>
                  </View>
                ) : (
                  <View
                    style={{
                      padding: moderateScale(12),
                      marginTop: moderateScale(12),
                      marginHorizontal: moderateScale(12),
                    }}>
                    <Text style={styles.ModalTextColor}>
                      Do you Want to Verify This Account !
                    </Text>
                    <Text style={styles.ModalTextColorSm}>
                      This Would take 3-4 Working Days to Authorise and Verify
                      Your Account .
                    </Text>
                    <ButtonComp
                      title="Verify"
                      onPress={onPressVerify}
                      isLoading={loading}
                    />
                  </View>
                )}
              </>
            ) : (
              <View
                style={{
                  padding: moderateScale(12),
                  marginTop: moderateScale(12),
                  marginHorizontal: moderateScale(12),
                }}>
                <Text style={styles.ModalTextColor}>
                  Should Verify Using Instagram First !
                </Text>
                <TouchableOpacity
                  style={styles.buttonContainer}
                  onPress={onOpenInstagram}
                  activeOpacity={0.7}>
                  <Text style={styles.textStyless}>Verify</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </ModalComp>
    </WrapperContainer>
  );
};

export default PalaceSettingsScreen;

const styles = StyleSheet.create({
  label: {
    color: colors.whiteColorOpacity60,
    fontFamily: fontFamily.medium,
    fontSize: textScale(14),
    paddingTop: moderateScale(8),
  },
  smlText: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(16),
    color: colors.whiteColor,
    paddingHorizontal: moderateScale(8),
  },
  smlText1: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(12),
    width: width * 0.6,
    color: colors.gray5,
    paddingHorizontal: moderateScale(8),
  },
  lineStyle: {
    borderBottomWidth: 0.7,
    borderBottomColor: colors.themeColor,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(10),
  },
  modalStyle: {
    borderTopRightRadius: moderateScale(8),
    borderTopLeftRadius: moderateScale(8),
    paddingBottom: moderateScale(moderateScale(32)),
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
  ModalTextColor: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(16),
    textAlign: 'center',
    color: colors.whiteColor,
    marginBottom: moderateScale(12),
  },
  ModalTextColorSm: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(14),
    textAlign: 'center',
    color: colors.gray5,
    marginBottom: moderateScale(12),
  },
});

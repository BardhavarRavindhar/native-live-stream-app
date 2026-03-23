import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {useCallback, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import HeaderComp from '../../../components/Header';
import {useNavigation} from '@react-navigation/native';
import {
  moderateScale,
  moderateScaleVertical,
  textScale,
} from '../../../styles/responsiveSize';
import {ButtonComp} from '../../../components/ButtonComp';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import {showError} from '../../../utils/helperFunctions';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import SubmitModal from '../../../components/SubmitModal';
import {saveUserData} from '../../../redux/reducers/auth';
import auth, {firebase} from '@react-native-firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import store from '../../../redux/store';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {WEB_CLIENT_ID} from '@env';
import socketManager from '../LiveStreaming/services/SocketManager';

const DeleteAccount = () => {
  const navigation = useNavigation();
  const [loading, isLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const userData = useSelector(state => state.auth.userData);
  const [modalvisible, setModalVisible] = useState(false);
  const [inputs, setInputs] = React.useState({
    del: '',
  });

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const onPressCloseModal = () => {
    setModalVisible(false);
  };
  const onPressAcceptDel = () => {
    if (inputs.del.length <= 0) {
      showError('Tell Us Your Reason For Account Deletion');
    } else {
      setModalVisible(true);
    }
  };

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
  const onhandleDelete = useCallback(() => {
    isLoading(true);
    let payload = {
      id: userData?.data?._id,
      reason: inputs.del,
    };
    axiosInstance
      .put('user/deleteUserAccount', payload)
      .then(res => {
        if (res && res.data) {
          console.log('res', res.data);
          setModalVisible(false);
          onhandleLogout();
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          let errResp = err.response.data;
          setModalVisible(false);
          showError(errResp.message);
        }
      })
      .finally(() => {
        isLoading(false);
      });
  }, [inputs, userData]);
  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      <HeaderComp
        title={'Account Deletion'}
        back
        onPress={() => navigation.goBack()}
      />
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{flex: 1, padding: moderateScale(8)}}>
          <Text style={styles.textSyle}>
            "We're sorry to see you go! Before you delete your account, please
            note that this action is irreversible and you will lose access to
            all your data associated with this account. If you're sure you want
            to proceed, click the 'Delete Account' button below. If you have any
            concerns or feedback, we'd love to hear from you before you go.
            Thank you for being a part of our community!"
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <Text style={styles.label}>Reason For Deletion *</Text>
            <Text
              style={[
                styles.label,
                {
                  color: colors.redColor,
                  fontFamily: fontFamily.semiBold,
                  fontSize: textScale(10),
                },
              ]}>
              {inputs.del.length}/200
            </Text>
          </View>
          <View
            style={[
              styles.inputContainer,
              {
                borderColor: isFocused ? colors.themeColor : colors.gray7,
                height: moderateScale(120),
              },
            ]}>
            <TextInput
              onFocus={() => {
                setIsFocused(true);
              }}
              onBlur={() => setIsFocused(false)}
              multiline={true}
              onChangeText={text => handleOnchange(text, 'del')}
              maxLength={200}
              placeholder={'Tell Us Your Reason For Account Deletion'}
              placeholderTextColor={colors.gray3}
              style={{
                marginTop: Platform.OS === 'ios' ? 10 : 5,
                textAlignVertical: 'top',
                color: colors.whiteColor,
                flex: 1,
                fontSize: textScale(15),
              }}
            />
          </View>

          <ButtonComp title={'Delete Account'} onPress={onPressAcceptDel} />
        </View>
      </TouchableWithoutFeedback>
      <SubmitModal
        isVisible={modalvisible}
        onPressClose={onPressCloseModal}
        onPressCancel={onPressCloseModal}
        title={'Are Your Sure About Deletion ?'}
        no={'no'}
        yes={'yes'}
        loading={loading}
        onPressSubmit={onhandleDelete}
      />
    </WrapperContainer>
  );
};

export default DeleteAccount;

const styles = StyleSheet.create({
  textSyle: {
    color: colors.whiteColor,
    fontFamily: fontFamily.medium,
    textAlign: 'justify',
  },
  inputContainer: {
    backgroundColor: colors.blackColor,
    flexDirection: 'row',
    paddingHorizontal: 15,
    borderRadius: moderateScale(8),
    borderWidth: 1.5,
    marginBottom: moderateScale(15),
  },
  label: {
    // marginVertical: 2,
    fontSize: textScale(14),
    color: colors.redColor,
    textTransform: 'capitalize',
    marginTop: moderateScale(24),
    marginBottom: moderateScale(4),
  },
});

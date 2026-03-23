import React from 'react';
import {SafeAreaView, StyleSheet, View} from 'react-native';
import {WebView} from 'react-native-webview';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import {moderateScale} from '../styles/responsiveSize';
import colors from '../styles/colors';
import axiosInstance from '../utils/axiosInstance';
import {showError} from '../utils/helperFunctions';
import {useSelector} from 'react-redux';
import {userLogin} from '../redux/actions/auth';
import socketManager from '../Screens/MainStack/LiveStreaming/services/SocketManager';

const InstagramWebView = ({route, navigation}) => {
  const {uri, isPalace} = route.params;
  const userToken = useSelector(state => state.auth.userToken);
  const userData = useSelector(state => state.auth.userData);
  const insets = useSafeAreaInsets();

  const extractUserId = async url => {
    const userIdIndex = url.indexOf('instaId=');
    let userId = null;

    if (userIdIndex !== -1) {
      userId = url.slice(userIdIndex + 8);
    }

    await loginInstagramApi(userId);
    // return userId;
  };

  const loginInstagramApi = async userId => {
    let payload = {
      instagramId: userId,
      deviceToken: userToken,
    };

    axiosInstance
      .put('user/instaLogin', payload)
      .then(res => {
        if (res && res.data) {
          if (res.data.status) {
            console.log('res', res.data);
            userLogin(res.data);
            socketManager.onChangedEvent(true);
            !isPalace
              ? navigation.navigate('performance')
              : navigation.navigate('settings');
          }
        }
      })
      .catch(err => {
        console.log('err', err);
      });
  };

  return (
    <SafeAreaView style={{flex: 1}}>
      <View
        style={{
          position: 'absolute',
          top: insets.top + moderateScale(14),
          right: moderateScale(14),
          zIndex: 10,
        }}>
        <Icon
          name="close-circle"
          color={colors.themeColor}
          size={34}
          onPress={() => navigation.goBack()}
        />
      </View>
      <WebView
        style={{flex: 1}}
        source={{
          uri: !isPalace ? uri : `${uri}?userId=${userData?.data?._id}`,
        }}
        onNavigationStateChange={async navState => {
          const initUrl = navState.url;
          // console.log('backUrl', initUrl);

          if (initUrl.includes('/instagram-success')) {
            await extractUserId(initUrl);
            // console.log('UserID', userId);
          }
        }}
        mediaPlaybackRequiresUserAction={true} // video autoplay
      />
    </SafeAreaView>
  );
};

export default InstagramWebView;

const styles = StyleSheet.create({});

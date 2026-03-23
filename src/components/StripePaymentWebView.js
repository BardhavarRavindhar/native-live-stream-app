import {SafeAreaView, StyleSheet, View} from 'react-native';
import React from 'react';
import {WebView} from 'react-native-webview';
import {useSelector} from 'react-redux';
import {moderateScale} from '../styles/responsiveSize';
import colors from '../styles/colors';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const StripePaymentWebview = ({route, navigation}) => {
  const {url} = route.params;
  const insets = useSafeAreaInsets();
  const userData = useSelector(state => state.auth.userData);

  if (userData === undefined) {
    return null; // Return null to avoid rendering anything if userData is undefined
  }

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
          uri: url,
        }}
        onNavigationStateChange={navState => {
          const initUrl = navState.url;
          console.log('backUrl', initUrl);

          if (initUrl.includes('/success-page')) {
            navigation.goBack();
          }
        }}
        mediaPlaybackRequiresUserAction={true} //video autoplay
      />
    </SafeAreaView>
  );
};

export default StripePaymentWebview;

const styles = StyleSheet.create({});

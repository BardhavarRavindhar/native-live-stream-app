import {Linking, StyleSheet, Text, View} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {textScale} from './src/styles/responsiveSize';
import fontFamily from './src/styles/fontFamily';
import colors from './src/styles/colors';
import WrapperContainer from './src/components/WrapperContainer';
import {Provider} from 'react-redux';
import store from './src/redux/store';
import FlashMessage from 'react-native-flash-message';
import Routes from './src/Navigations/Routes';
import {getFcmToken, registerListenerWithFCM} from './src/utils/fcmHelper';
import {getData} from './src/utils/helperFunctions';
import {saveUserData, saveUserToken} from './src/redux/reducers/auth';
import notifee from '@notifee/react-native';
import {fetchUser} from './src/redux/reducers/UserSlice';
import {StripeProvider, useStripe} from '@stripe/stripe-react-native';
import {StreamProvider} from './src/Screens/MainStack/LiveStreaming/context/StreamContext';
import crashlytics from '@react-native-firebase/crashlytics';
import {STRIPE_PUBLISHABLE_KEY} from '@env';
const App = () => {
  useEffect(() => {
    getFcmToken(); //calling fcm token
    initUser();
    initUserToken();
  }, []);

  useEffect(() => {
    const unsubscribe = registerListenerWithFCM(); //listener for fcm token
    return unsubscribe;
  }, []);

  const initUser = async () => {
    try {
      let data = await getData('userData');
      // console.log('data', data);
      if (!!data) {
        store.dispatch(saveUserData(JSON.parse(data)));
        store.dispatch(fetchUser(JSON.parse(data)));
      }
    } catch (error) {
      // console.log('no data found');
    }
  };

  const initUserToken = async () => {
    try {
      let data = await getData('userToken');
      // console.log('data', data);
      if (!!data) {
        store.dispatch(saveUserToken(JSON.parse(data)));
      }
    } catch (error) {
      // console.log('no data found');
    }
  };

  const {handleURLCallback} = useStripe();

  const handleDeepLink = useCallback(
    async url => {
      if (url) {
        const stripeHandled = await handleURLCallback(url);
        if (stripeHandled) {
          // This was a Stripe URL - you can return or add extra handling here as you see fit
        } else {
          // This was NOT a Stripe URL – handle as you normally would
        }
      }
    },
    [handleURLCallback],
  );

  useEffect(() => {
    const getUrlAsync = async () => {
      const initialUrl = await Linking.getInitialURL();
      handleDeepLink(initialUrl);
    };

    getUrlAsync();

    const deepLinkListener = Linking.addEventListener('url', event => {
      handleDeepLink(event.url);
    });

    return () => deepLinkListener.remove();
  }, [handleDeepLink]);

  useEffect(() => {
    crashlytics().log('App mounted.');
  }, []);

  return (
    <Provider store={store}>
      <StreamProvider>
        <StripeProvider
          publishableKey={STRIPE_PUBLISHABLE_KEY}
          urlScheme="jamRack://stripe-redirect" // required for 3D Secure and bank redirects
          // merchantIdentifier="merchant.com.{{YOUR_APP_NAME}}" // required for Apple Pay
        >
          <Routes />

          <FlashMessage
            position={'bottom'}
            titleStyle={{
              fontFamily: fontFamily.semiBold,
              fontSize: textScale(16),
              textAlign: 'center',
              // textTransform: 'capitalize',
            }}
          />
        </StripeProvider>
      </StreamProvider>
    </Provider>
  );
};

export default App;

const styles = StyleSheet.create({});

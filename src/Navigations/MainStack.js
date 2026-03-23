import React from 'react';
import {TransitionPresets, createStackNavigator} from '@react-navigation/stack';
import {useSelector} from 'react-redux';
import Loader from '../components/Loader';
import {View} from 'react-native';
import TabRoutes from './TabRoutes';
import VideoPreviewScreen from '../Screens/MainStack/Palace/VideoPreviewScreen';
import LoginScreen from '../Screens/AuthStack/LoginScreen';
import SignupScreen from '../Screens/AuthStack/SignupScreen';
import ForgotScreen from '../Screens/AuthStack/ForgotScreen';
import CreateNewPasswordScreen from '../Screens/AuthStack/CreateNewPasswordScreen';
import CheckEmail from '../Screens/AuthStack/CheckYourEmail';
import LoginFirst from '../components/LoginFirst';
import OtpLoginScreen from '../Screens/AuthStack/OtpLoginScreen';
import SingleRoom from '../Screens/MainStack/LiveStreaming/screens/Room/SingleRoom';
import GoLiveScreen from '../Screens/MainStack/LiveStreaming/GoLiveScreen';
import LiveEnded from '../Screens/MainStack/LiveStreaming/LiveEnded';
import PastRoom from '../Screens/MainStack/LiveStreaming/screens/Room/PastRoom';
import CreatorPastLive from '../Screens/MainStack/LiveStreaming/screens/Room/CreatorPastLive';
import {CameraScanner} from '../Screens/MainStack/CameraScanner/CameraScanner';
import StripePaymentWebview from '../components/StripePaymentWebView';
import Scanner from '../Screens/MainStack/CameraScanner/Scanner';
import InstagramWebView from '../components/InstagramWebView';

const Stack = createStackNavigator();
export const MainStack = () => {
  const userData = useSelector(state => state.auth.userData);
  const userDetails = useSelector(state => state.UserReducer.userdetails);

  if (userDetails === undefined) {
    <Loader />;
  }
  return (
    <>
      <View style={{flex: 1}}>
        <Stack.Navigator screenOptions={{gestureEnabled: false}}>
          <Stack.Screen
            name="tabs"
            component={TabRoutes}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="vidpreview"
            component={VideoPreviewScreen}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="login"
            component={LoginScreen}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="loginfirst"
            component={LoginFirst}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="signup"
            component={SignupScreen}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="forgot"
            component={ForgotScreen}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="createnewpassword"
            component={CreateNewPasswordScreen}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="checkemail"
            component={CheckEmail}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="otp"
            component={OtpLoginScreen}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="SingleRoom"
            component={SingleRoom}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="goLive"
            component={GoLiveScreen}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="liveEnded"
            component={LiveEnded}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="creatorPastLive"
            component={CreatorPastLive}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="pastStream"
            component={PastRoom}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="scan"
            component={Scanner}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="stripeWeb"
            component={StripePaymentWebview}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="instagramWeb"
            component={InstagramWebView}
            options={{headerShown: false}}
          />
        </Stack.Navigator>
      </View>
    </>
  );
};

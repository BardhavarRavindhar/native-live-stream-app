import React, {useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createStackNavigator} from '@react-navigation/stack';
import Loader from '../components/Loader';
import LoginScreen from '../Screens/AuthStack/LoginScreen';
import OnboardingScreen from '../Screens/Onboarding/OnboardingScreen';
import SignupScreen from '../Screens/AuthStack/SignupScreen';
import ForgotScreen from '../Screens/AuthStack/ForgotScreen';
import CreateNewPasswordScreen from '../Screens/AuthStack/CreateNewPasswordScreen';
import CheckEmail from '../Screens/AuthStack/CheckYourEmail';

const Stack = createStackNavigator();
export const AuthStack = () => {
  // const [isFirstLaunch, setIsFirstLaunch] = useState(false);
  // const [isFirstLaunchIsLoading, setIsFirstLaunchIsLoading] = useState(true);

  // useEffect(() => {
  //   (async () => {
  //     const firstLaunch = await checkIfFirstLaunch();
  //     // console.log('firstLaunch', firstLaunch);
  //     setIsFirstLaunch(firstLaunch);
  //     setIsFirstLaunchIsLoading(false);
  //   })();
  // }, []);
  // async function checkIfFirstLaunch() {
  //   try {
  //     const hasFirstLaunched = await AsyncStorage.getItem('alreadyLaunched');
  //     if (hasFirstLaunched === null) {
  //       return true;
  //     }
  //     return false;
  //   } catch (error) {
  //     return false;
  //   }
  // }

  return (
    <>
      {/* {isFirstLaunchIsLoading ? (
        <Loader />
      ) : ( */}
      <Stack.Navigator>
        {/* {isFirstLaunch && (
            <Stack.Screen
              name="onboard"
              component={OnboardingScreen}
              options={{headerShown: false}}
            />
          )} */}
        <Stack.Screen
          name="login"
          component={LoginScreen}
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
      </Stack.Navigator>
      {/* )} */}
    </>
  );
};

/* eslint-disable react-native/no-inline-styles */
/* eslint-disable prettier/prettier */
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import {
  SafeAreaView,
} from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { enableFreeze } from 'react-native-screens';
import { NavigationContainer } from '@react-navigation/native';
import SingleRoom from './src/screens/Room/SingleRoom';
import HomeScreen from './src/screens/Home/HomeScreen';
import { StreamProvider } from './src/context/StreamContext';

enableFreeze(true);

const Stack = createStackNavigator();

function App(): React.JSX.Element {

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StreamProvider>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen name="Home-Screen" component={HomeScreen} />
            <Stack.Screen name="SingleRoom" component={SingleRoom} />
          </Stack.Navigator>
        </NavigationContainer>
      </StreamProvider>
    </SafeAreaView >
  );
}


export default App;

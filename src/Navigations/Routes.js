import React, {useEffect, useRef, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {AuthStack} from './AuthStack';
import {MainStack} from './MainStack';
import SplashScreen from '../Screens/Onboarding/SplashScreen';
import {useSelector} from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import InternetModal from '../components/InternetModal';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import NavigationService from './NavigationService';
import {StreamProvider} from '../Screens/MainStack/LiveStreaming/context/StreamContext';
import InvitedAlert from '../Screens/MainStack/LiveStreaming/Components/Modals/InvitedAlert';
import InvitedAlertLive from '../Screens/MainStack/LiveStreaming/Components/Modals/InvitedAlertLive';
import socketManager from '../Screens/MainStack/LiveStreaming/services/SocketManager';
import {AppState} from 'react-native';
import {Socket} from 'socket.io-client';
export default function Routes() {
  const appState = useRef(AppState.currentState);
  const userData = useSelector(state => state.auth.userData);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [mySocketId, setMySocketId] = useState(null);
  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false);
    }, 2000);
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        if (socketManager.isConnected()) {
          socketManager.reconnectSocket();
        } else {
          // console.log('Init');
          // socketManager.initSocket();
          // console.log('ELSE', socketManager.socket.id);
          // setMySocketId(socketManager.socket.id);
        }
      }

      if (nextAppState === 'background') {
      }
      appState.current = nextAppState;
    });

    return () => {
      socketManager.disconnectSocket();
      subscription.remove();
    };
  }, [appState, mySocketId]);

  useEffect(() => {
    if (userData !== undefined) {
      socketManager.initialConnection(userData?.data?._id);
    }
  }, [userData]);
  return (
    <SafeAreaProvider>
      {/* <StreamProvider> */}
      <NavigationContainer
        ref={ref => NavigationService.setTopLevelNavigator(ref)}>
        {isLoading ? (
          <SplashScreen />
        ) : (
          // <>{userData?.tokens ? <MainStack /> : <AuthStack />}</>
          <>
            <MainStack />
            <InvitedAlert />
            <InvitedAlertLive />
          </>
        )}
        {!isConnected && <InternetModal />}
      </NavigationContainer>
      {/* </StreamProvider> */}
    </SafeAreaProvider>
  );
}

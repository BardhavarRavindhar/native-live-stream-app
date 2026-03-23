import React, {useEffect, useRef, useState} from 'react';
import {Alert, Modal, SafeAreaView, TouchableOpacity, View} from 'react-native';
import {styles} from './CameraScanner.styles';
import {RNHoleView} from 'react-native-hole-view';
import {
  Camera,
  CameraRuntimeError,
  useCameraDevice,
  useCodeScanner,
} from 'react-native-vision-camera';
import {useIsFocused} from '@react-navigation/native';
import {getWindowHeight, getWindowWidth, isIos} from './helpers';
import {ICameraScannerProps} from './types';
import {useAppStateListener} from '../../../components/useAppStateListener';
import Icon from 'react-native-vector-icons/Ionicons';
import FlashIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import colors from '../../../styles/colors';
import {useStream} from '../LiveStreaming/context/StreamContext';
import {moderateScale} from '../../../styles/responsiveSize';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

export const CameraScanner = ({setIsCameraShown, onReadCode}) => {
  const device = useCameraDevice('back');
  const insets = useSafeAreaInsets();
  const camera = useRef(null);
  const isFocused = useIsFocused();
  const [isCameraInitialized, setIsCameraInitialized] = useState(isIos);
  const [isActive, setIsActive] = useState(isIos);
  const [flash, setFlash] = useState(isIos ? 'off' : 'on');
  const {appState} = useAppStateListener();
  const [codeScanned, setCodeScanned] = useState('');

  useEffect(() => {
    if (codeScanned) {
      onReadCode(codeScanned);
      setIsCameraShown(false);
    }
  }, [codeScanned, onReadCode, setIsCameraShown]);

  useEffect(() => {
    let timeout;

    if (isCameraInitialized) {
      timeout = setTimeout(() => {
        setIsActive(true);
        setFlash('off');
      }, 1000);
    }
    setIsActive(false);
    return () => {
      clearTimeout(timeout);
    };
  }, [isCameraInitialized]);

  const onInitialized = () => {
    setIsCameraInitialized(true);
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: codes => {
      if (codes.length > 0) {
        if (codes[0].value) {
          setIsActive(false);
          setTimeout(() => setCodeScanned(codes[0]?.value), 500);
        }
      }
      return;
    },
  });

  const onCrossClick = () => {
    setIsCameraShown(false);
  };

  const onError = error => {
    Alert.alert('Error!', error.message);
  };

  const toggleFlash = () => {
    setFlash(flash === 'off' ? 'on' : 'off');
  };

  if (device == null) {
    Alert.alert('Error!', 'Camera could not be started');
  }

  if (isFocused && device) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Modal presentationStyle="fullScreen" animationType="slide">
          <View
            style={{
              position: 'absolute',
              top: insets.top + moderateScale(14),
              right: moderateScale(14),
              zIndex: 150,
            }}>
            <Icon
              name="close-circle"
              color={colors.themeColor}
              size={34}
              onPress={onCrossClick}
            />
          </View>

          <Camera
            torch={flash}
            onInitialized={onInitialized}
            ref={camera}
            onError={onError}
            photo={false}
            style={styles.fullScreenCamera}
            device={device}
            codeScanner={codeScanner}
            isActive={
              isActive &&
              isFocused &&
              appState === 'active' &&
              isCameraInitialized
            }
          />

          <RNHoleView
            holes={[
              {
                x: getWindowWidth() * 0.1,
                y: getWindowHeight() * 0.28,
                width: getWindowWidth() * 0.8,
                height: getWindowHeight() * 0.4,
                borderRadius: 10,
              },
            ]}
            style={[styles.rnholeView, styles.fullScreenCamera]}
          />

          {/* Flash icon at bottom center */}
          {isActive &&
            isFocused &&
            appState === 'active' &&
            isCameraInitialized && (
              <View
                style={{
                  position: 'absolute',
                  bottom: moderateScale(100),
                  alignSelf: 'center',
                  zIndex: 200,
                }}>
                <TouchableOpacity onPress={toggleFlash}>
                  <FlashIcon
                    name={flash === 'off' ? 'flashlight-off' : 'flashlight'}
                    color={colors.whiteColor}
                    size={34}
                  />
                </TouchableOpacity>
              </View>
            )}
        </Modal>
      </SafeAreaView>
    );
  }
};

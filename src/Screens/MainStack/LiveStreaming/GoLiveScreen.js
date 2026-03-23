import {
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {useStream} from './context/StreamContext';
import {RTCView} from 'react-native-webrtc';
import socketManager from './services/SocketManager';
import {useNavigation} from '@react-navigation/native';
import colors from '../../../styles/colors';
import {moderateScale, textScale} from '../../../styles/responsiveSize';
import fontFamily from '../../../styles/fontFamily';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import moment from 'moment';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import webRTCManagerLive from './services/WebRTCManagerLive';
import RNFS from 'react-native-fs';
import GoLiveWebView from '../../../components/GoLiveWebView';
import {showError, showSucess} from '../../../utils/helperFunctions';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

// const {VideoRecorder} = NativeModules;

const GoLiveScreen = ({route}) => {
  // const {id, eventTime, scheduleDate} = route.params;
  const insets = useSafeAreaInsets();
  const userData = useSelector(state => state.auth.userData);
  const {localStream, myData, setPlatformCode, setLocalStream} = useStream();
  const [timeLeft, setTimeLeft] = useState(false);
  const [isAudio, setIsAudio] = useState(false);
  const [isFlip, setIsFlip] = useState(true);
  const navigation = useNavigation();
  const [backPressCount, setBackPressCount] = useState(0);
  const backPressTimeout = useRef(null);
  const [liveRoom, setLiveRoom] = useState(null);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const eventDateTime = moment(myData?.localDate, 'DD/MM/YYYY').set({
        hour: moment(myData?.localTime, 'h:mm A').hour(),
        minute: moment(myData?.localTime, 'h:mm A').minute(),
        second: 0,
      });

      const now = moment();

      if (now.isSame(eventDateTime, 'day')) {
        if (now.isSame(eventDateTime, 'minute')) {
          setTimeLeft(true);
        } else if (now.isBefore(eventDateTime)) {
          const diff = eventDateTime.diff(now);
          if (diff <= 3600000) {
            // Less than or equal to 1 hour
            // console.log('Event time is within one hour.');
            setTimeLeft(false); // Set logic based on this condition
          } else {
            // console.log('Event time is in the future but not within one hour.');
            setTimeLeft(false);
          }
        } else {
          // console.log('Current time has passed the event time.');
          setTimeLeft(true);
        }
      } else {
        setTimeLeft(false); // If the current day is not the same as the event day
      }
    };

    if (myData?.localDate && myData?.localTime) {
      calculateTimeLeft();
    }

    const interval = setInterval(() => {
      calculateTimeLeft();
    }, 1000);

    return () => clearInterval(interval);
  }, [myData]);

  // useEffect(() => {
  //   console.log('myData?.eventTime', myData?.eventTime, myData?.scheduleDate);

  //   const calculateTimeLeft = () => {
  //     const eventDateTime = moment(myData?.scheduleDate).set({
  //       hour: moment(myData?.eventTime, 'h:mm a').hour(),
  //       minute: moment(myData?.eventTime, 'h:mm a').minute(),
  //       second: 0,
  //     });

  //     const now = moment();

  //     // First, check if the event is on the same day
  //     if (now.isSame(eventDateTime, 'day')) {
  //       // Then check if the current time matches or is within one hour
  //       const diff = eventDateTime.diff(now);
  //       if (diff > 0 && diff <= 3600000) {
  //         const duration = moment.duration(diff);

  //         setTimeLeft({
  //           hours: duration.hours(),
  //           minutes: duration.minutes(),
  //           seconds: duration.seconds(),
  //         });
  //       } else {
  //         // Event is not within one hour, reset timeLeft
  //         setTimeLeft(null);
  //       }
  //     } else {
  //       // Event is not on the same day, reset timeLeft
  //       setTimeLeft(null);
  //     }
  //   };

  //   if (myData?.scheduleDate && myData?.eventTime) {
  //     calculateTimeLeft();
  //   }

  //   const interval = setInterval(() => {
  //     calculateTimeLeft();
  //   }, 1000);

  //   return () => clearInterval(interval);
  // }, [myData]);

  useEffect(() => {
    const backAction = async () => {
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [backPressCount, liveRoom, navigation]);

  // const onSwitchCamera = useCallback(async () => {
  //   if (localStream) {
  //     setIsFlip(prev => !prev);
  //     await webRTCManagerLive.switchCamera(localStream);
  //   }
  // }, [localStream]);

  const onAudioOnOff = useCallback(async () => {
    if (localStream) {
      setIsAudio(prev => !prev);
      await webRTCManagerLive.toggleAudio(!isAudio, localStream);
    }
  }, [isAudio, localStream]);

  // function getFilePath() {
  //   const directory = RNFS.DocumentDirectoryPath; // Use DocumentDirectoryPath or ExternalDirectoryPath for Android
  //   const fileName = `recording_${Date.now()}.mp4`; // Unique file name
  //   return `${directory}/${fileName}`;
  // }

  // const startRecording = useCallback(() => {
  //   const path = getFilePath();
  //   console.log('path', path);
  //   VideoRecorder.startRecording(path);
  // }, []);

  const onPressGoLive = useCallback(() => {
    let mainRoom = myData?.mainRoom;

    if (myData?.id !== undefined && mainRoom !== undefined) {
      axiosInstance
        .put(`content/updateContentStatus?id=${myData?.id}&eventStatus=Start`)
        .then(respo => {
          if (respo && respo.data) {
            localStream.getTracks().forEach(track => {
              track.stop();
            });

            setLocalStream(null);
            setLiveRoom(mainRoom);

            socketManager.ongoLiveRoom(mainRoom, isAudio, isFlip);
            socketManager.onChangedEvent(true);

            setPlatformCode(true);

            const cameraType = isFlip ? 'environment' : 'user';
            // let newData = respo.data.data[0];
            // console.log('STARTED', newData);
            // startRecording();
            //setLocalStream(null);

            navigation.navigate('SingleRoom', {
              tcType: null,
              eventTime: myData?.localTime,
              scheduleDate: myData?.localDate,
              audio: isAudio,
              flip: cameraType,
              contentId: myData?.id,
              host: true,
              mainRoom: mainRoom,
            });
          }
        });
    } else {
      showError('Try Going Live Again !');
    }
  }, [
    myData?.id,
    myData?.mainRoom,
    myData?.localTime,
    myData?.localDate,
    localStream,
    setLocalStream,
    isAudio,
    isFlip,
    setPlatformCode,
    navigation,
  ]);

  return (
    <WrapperContainer>
      <View
        style={{
          position: 'absolute',
          top: insets.top + moderateScale(14),
          right: moderateScale(14),
          zIndex: 10,
          // alignSelf: 'center',
        }}>
        <Icon
          name="close-circle"
          color={colors.themeColor}
          size={34}
          onPress={() => navigation.goBack()}
        />
      </View>
      <View style={styles.container}>
        <View style={styles.videoContainer}>
          {localStream && (
            <RTCView
              mirror={isFlip ? false : true}
              style={StyleSheet.absoluteFillObject}
              objectFit="cover"
              streamURL={localStream.toURL()}
            />
          )}
        </View>
      </View>
      <View
        style={[
          styles.switchCameraContainer,
          {flexDirection: 'row', justifyContent: 'space-around'},
        ]}>
        <TouchableOpacity onPress={onAudioOnOff}>
          <Ionicons
            name={isAudio ? 'mic' : 'mic-off'}
            size={30}
            color="white"
          />
        </TouchableOpacity>
        <TouchableOpacity
          disabled={timeLeft ? false : true}
          style={[
            styles.switchCameraButton,
            {
              backgroundColor: timeLeft ? colors.themeColor : colors.gray1,
            },
          ]}
          onPress={onPressGoLive}>
          <Text style={styles.switchCameraText}>Go Live</Text>
        </TouchableOpacity>
        <TouchableOpacity
        // onPress={onSwitchCamera}
        >
          <Ionicons
            name={'camera-reverse'}
            size={30}
            color={colors.blackColor}
          />
        </TouchableOpacity>
      </View>
    </WrapperContainer>
  );
};

export default GoLiveScreen;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '65%',
    position: 'relative',
    backgroundColor: colors.blackColor,
  },
  videoContainer: {
    flex: 1,
    backgroundColor: colors.blackColor,
  },
  liveText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    alignItems: 'center',
  },
  switchCameraContainer: {
    position: 'absolute',
    bottom: moderateScale(20),
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  switchCameraButton: {
    height: moderateScale(88),
    width: moderateScale(88),
    borderRadius: moderateScale(44),
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchCameraText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: textScale(16),
    fontFamily: fontFamily.bold,
  },
});

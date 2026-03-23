import {
  Alert,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import socketManager from '../services/SocketManager';
import {RTCView} from 'react-native-webrtc';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {moderateScale, textScale} from '../../../../styles/responsiveSize';
import colors from '../../../../styles/colors';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import webRTCManagerLive from '../services/WebRTCManagerLive';
import fontFamily from '../../../../styles/fontFamily';
import moment from 'moment';
import axiosInstance from '../../../../utils/axiosInstance';
import PortalView, {Emoticons} from './Modals/PortalView';
import ParticipantWebView from '../../../../components/ParticipantWebView';
import GoLiveWebView from '../../../../components/GoLiveWebView';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import InCallManager from 'react-native-incall-manager';

const LiveStream = ({
  platformCode,
  // localStream,
  remoteStream,
  mainRoomName,
  eventTime,
  contentId,
  scheduleDate,
  onSwitchCamera,
  audio,
  flip,
}) => {
  const insets = useSafeAreaInsets();
  const [userCount, setUserCount] = useState(0);
  const [mainUserLists, setMainUserLists] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [emojiType, setEmojiType] = useState('');
  const [isAudio, setIsAudio] = React.useState(audio);
  const navigation = useNavigation();

  const setStreamVolume = stream => {
    InCallManager.start({media: 'video', auto: true});

    InCallManager.setForceSpeakerphoneOn(true);
    // const audioTrack = stream.getAudioTracks()[0];
    // audioTrack._setVolume(10);
    return true;
  };

  const updateUserList = useCallback(
    mainUserList => {
      setUserCount(mainUserList.length);
      setMainUserLists(mainUserList);
    },
    [setUserCount],
  );

  useEffect(() => {
    const calculateTimeLeft = () => {
      const eventDateTime = moment(scheduleDate, 'DD/MM/YYYY').set({
        hour: moment(eventTime, 'h:mm A').hour(),
        minute: moment(eventTime, 'h:mm A').minute(),
        second: 0,
      });

      const now = moment();
      const diff = eventDateTime.diff(now);

      if (diff > 0 && diff <= 3600000) {
        const duration = moment.duration(diff);

        setTimeLeft({
          hours: duration.hours(),
          minutes: duration.minutes(),
          seconds: duration.seconds(),
        });
      } else {
        //  console.log('else');
        // const mainRoom = 'main-room';
        // socketManager.createMainRoom(mainRoom);
        setTimeLeft(null);
      }
    };

    // const mainRoom = 'main-room';
    // socketManager.createMainRoom(mainRoom);

    calculateTimeLeft();

    const interval = setInterval(() => {
      calculateTimeLeft();
    }, 1000);

    return () => clearInterval(interval);
  }, [eventTime, scheduleDate]);

  const handleArtistDisconnected = useCallback(
    async message => {
      console.log('handleArtistDisconnected', message);
      // socketManager.socket.disconnect();
      socketManager.onChangedEvent(true);
      socketManager.disconnectSocket();
      navigation.pop(2);
      navigation.navigate('liveEnded');
    },
    [navigation],
  );

  const handleAllArtistDisconnect = useCallback(async () => {
    console.log('handleAllArtistDisconnect');

    // webRTCManagerLive.cleanUp(localStream);
    // socketManager.socket.disconnect();
    // navigation.pop(2);

    // axiosInstance
    //   .put(`content/updateContentStatus?id=${contentId}&eventStatus=End`)
    //   .then(respo => {
    //     if (respo && respo.data) {
    //       console.log('resp', respo.data);
    //       // stopRecording();
    //       webRTCManagerLive.cleanUp(localStream);
    //       socketManager.socket.disconnect();
    //       navigation.pop(2);
    //     }
    //   });
  }, []);

  // const stopRecording = () => {
  //   VideoRecorder.stopRecording();
  // };

  // const onPressCloseButton = useCallback(async () => {
  //   const mainUserData = mainRoomUsers.find(
  //     user => user.userSocketId === socketManager.socket.id,
  //   );
  //   console.log('mainUserData', mainUserData);

  //   if (remoteStreams) {
  //     await webRTCManagerLive.userDisconnectOnPressBack(
  //       mainUserData.mainRoomCreatorId,
  //     );
  //   }

  //   const backUser =
  //     subRoomUsers &&
  //     subRoomUsers.length > 0 &&
  //     subRoomUsers.find(user => user.userSocketId === socketManager.socket.id);

  //   if (backUser) {
  //     if (backUser.isCreator) {
  //       socketManager.onLeaveHostSubRoom(
  //         backUser.roomName,
  //         backUser.userSocketId,
  //       );
  //     } else {
  //       socketManager.onLeaveSubRoom(backUser.roomName, backUser.userSocketId);
  //     }
  //   }

  //   socketManager.onBackPressDisconnectUser(
  //     mainUserData.mainRoom,
  //     mainUserData.userSocketId,
  //   );
  //   socketManager.onChangedEvent(true);
  //   navigation.goBack();
  // }, []);
  const onAudioOnOff = useCallback(async () => {
    // if (localStream) {
    //   setIsAudio(prev => !prev);
    //   await webRTCManagerLive.toggleAudio(!isAudio, localStream);
    // }
  }, []);

  const handleEmoji = useCallback(async ({emjType, roomName}) => {
    setEmojiType('');
    setEmojiType(emjType);
  }, []);

  useEffect(() => {
    socketManager.onUpdatedUserList(updateUserList);
    socketManager.onArtistDisconnected(handleArtistDisconnected);
    socketManager.onArtistAllDisconnect(handleAllArtistDisconnect);
    socketManager.onSendedEmoji(handleEmoji);

    return () => {
      socketManager.socket.off('update-user-list', updateUserList);
      socketManager.socket.off('artist-disconnected', handleArtistDisconnected);
      socketManager.socket.off('sended-emoji', handleEmoji);
      socketManager.socket.off(
        'disconnect-all-artist',
        handleAllArtistDisconnect,
      );
    };
  }, [
    updateUserList,
    handleArtistDisconnected,
    handleAllArtistDisconnect,
    handleEmoji,
  ]);

  // const onPressEndLive = useCallback(async () => {
  //   console.log('click', mainRoomName);
  //   // webRTCManagerLive.cleanUp();
  //   socketManager.onArtistDisconnect(mainRoomName);
  // }, [mainRoomName]);

  return (
    <View style={[styles.container, {height: platformCode ? '100%' : '50%'}]}>
      <View
        style={{
          position: 'absolute',
          top: insets.top + moderateScale(14),
          left: moderateScale(14),
          zIndex: 10,
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            borderRadius: moderateScale(8),
            paddingHorizontal: 12,
            paddingVertical: 2,
          }}>
          <Ionicons name="eye-sharp" color={colors.whiteColor} size={20} />
          <Text style={styles.watchingTxt}> {userCount}</Text>
        </View>
      </View>
      {/* 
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
          onPress={onPressCloseButton}
        />
      </View> */}

      {/* {platformCode && (
        <View
          style={{
            position: 'absolute',
            top: moderateScale(14),
            right: moderateScale(14),
            zIndex: 10,
            // alignSelf: 'center',
          }}>
          <Icon
            name="close-circle"
            color={colors.themeColor}
            size={34}
            onPress={onPressEndLive}
          />
        </View>
      )} */}

      <View style={styles.videoContainer}>
        {platformCode ? (
          <GoLiveWebView
            contentId={contentId}
            mainRoomName={mainRoomName}
            isAudio={audio}
            isFlip={flip}
          />
        ) : (
          // <RTCView
          //   style={StyleSheet.absoluteFillObject}
          //   objectFit="cover"
          //   streamURL={localStream.toURL()}
          // />
          // <View style={StyleSheet.absoluteFillObject}>
          //   <ParticipantWebView />
          // </View>
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {timeLeft !== null ? (
              <View
                style={{
                  borderWidth: 2,
                  borderColor: colors.themeColor,
                  padding: moderateScale(24),
                  borderRadius: moderateScale(26),
                }}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: moderateScale(32),
                  }}>
                  <View style={{alignItems: 'center'}}>
                    <Text style={styles.clockSt}>{timeLeft?.hours}</Text>
                    <Text style={styles.clockSt}>Hours</Text>
                  </View>

                  <View style={{alignItems: 'center'}}>
                    <Text style={styles.clockSt}>{timeLeft?.minutes}</Text>
                    <Text style={styles.clockSt}>Minutes</Text>
                  </View>
                  <View style={{alignItems: 'center'}}>
                    <Text style={styles.clockSt}>{timeLeft?.seconds}</Text>
                    <Text style={styles.clockSt}>Seconds</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text style={[styles.textStyle, {color: colors.whiteColor}]}>
                  Artist Joining Soon...
                </Text>
              </View>
            )}
          </View>
        )}
        {remoteStream && (
          <RTCView
            mirror={true}
            style={StyleSheet.absoluteFillObject}
            objectFit="cover"
            streamURL={setStreamVolume(remoteStream) && remoteStream.toURL()}
            zOrder={0}
          />
        )}
      </View>

      <View style={styles.overlay}>
        {/* <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            borderRadius: moderateScale(8),
            paddingHorizontal: 12,
            paddingVertical: 2,
          }}>
          <Ionicons name="eye-sharp" color={colors.whiteColor} size={20} />
          <Text style={styles.watchingTxt}> {userCount}</Text>
        </View> */}

        {remoteStream && <PortalView userList={mainUserLists} />}
      </View>

      {platformCode && (
        <View
          style={[
            styles.switchCameraContainer,
            {flexDirection: 'row', gap: 14},
          ]}>
          {/* <TouchableOpacity onPress={onAudioOnOff}>
            <Ionicons
              name={isAudio ? 'mic' : 'mic-off'}
              size={30}
              color="white"
            />
          </TouchableOpacity> */}

          {/* <TouchableOpacity onPress={onSwitchCamera}>
            <Ionicons name={'camera-reverse'} size={30} color="white" />
          </TouchableOpacity> */}
          {Emoticons.map((e, i) => {
            if (emojiType === e?.type) {
              const translateY = new Animated.Value(0);
              const opacity = new Animated.Value(1);

              // Start the animation
              Animated.parallel([
                Animated.timing(translateY, {
                  toValue: -100, // Adjust this value to control how high the emoji moves
                  duration: 1000,
                  useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                  toValue: 0,
                  duration: 1000,
                  useNativeDriver: true,
                }),
              ]).start();

              return (
                <Animated.View
                  key={i}
                  style={{
                    position: 'absolute',
                    bottom: moderateScale(120),
                    right: 0,
                    transform: [{translateY}], // Animate the vertical position
                    opacity, // Fade out the emoji
                  }}>
                  <Text style={styles.textStyle}>{e?.icon}</Text>
                </Animated.View>
              );
            }
            return null;
          })}
        </View>
      )}
    </View>
  );
};

export default LiveStream;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    backgroundColor: 'black',
  },
  videoContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  watchingTxt: {
    color: colors.whiteColor,
    fontSize: textScale(14),
  },
  textStyle: {
    fontSize: textScale(24),
    color: colors.blackColor,
  },
  liveText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  overlay: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    alignItems: 'center',
  },
  switchCameraContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    alignItems: 'center',
  },
  text: {
    color: '#000',
  },
  clockSt: {
    color: colors.whiteColor,
    fontSize: textScale(20),
    fontFamily: fontFamily.semiBold,
  },
});

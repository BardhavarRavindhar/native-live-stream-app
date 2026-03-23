import {StyleSheet, TouchableOpacity, View} from 'react-native';
import React, {useCallback} from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LocalStreamView from './LocalStreamView';
import RemoteStreamView from './RemoteStreamView';
import socketManager from '../../services/SocketManager';
import {useNavigation} from '@react-navigation/native';

const PastOccupiedSeats = ({
  userAtSeat,
  currentUser,
  currentUserId,
  remoteStreams,
  localStream,
}) => {
  const navigation = useNavigation();
  const isCurrentUser = userAtSeat.userSocketId === currentUserId;
  const isVideo = currentUser?.isVideo;
  const isAudio = currentUser?.isAudio;
  const isStreamStarted = currentUser?.isStreamStarted;
  const currentUserIsHost = currentUser?.isCreator;
  const showRemoveButton = currentUserIsHost && !isCurrentUser;
  const showLeaveButton =
    isCurrentUser || (currentUserIsHost && !isCurrentUser);

  const onStreamStart = useCallback(() => {
    console.log('onStreamStart');

    if (isCurrentUser) {
      console.log('isCurrentUser', isCurrentUser);
      socketManager.onStartStreamPast(
        currentUser.roomName,
        currentUser.userSocketId,
        !isAudio,
        !isVideo,
        !isStreamStarted,
        currentUser.seatNumber,
      );
    }
  }, [isAudio, isVideo, isStreamStarted, isCurrentUser, currentUser]);

  const handleToggleAudio = useCallback(() => {
    if (isCurrentUser) {
      socketManager.onToggleAudioPast(
        currentUser.roomName,
        currentUser.userSocketId,
        !isAudio,
        currentUser.seatNumber,
      );
    }
  }, [currentUser, isAudio, isCurrentUser]);

  const handleToggleVideo = useCallback(() => {
    if (isCurrentUser) {
      socketManager.onToggleVideoPast(
        currentUser.roomName,
        currentUser.userSocketId,
        !isVideo,
        currentUser.seatNumber,
      );
    }
  }, [currentUser, isVideo, isCurrentUser]);

  const onSwitchCamera = useCallback(() => {
    if (isCurrentUser && isVideo) {
      socketManager.onSwitchCameraPast(
        currentUser.roomName,
        currentUser.userSocketId,
        currentUser.seatNumber,
      );
    }
  }, [isCurrentUser, isVideo, currentUser]);

  const handlePress = useCallback(() => {
    if (isCurrentUser) {
      socketManager.onLeaveSubRoomPast(
        currentUser.roomName,
        currentUser.userSocketId,
      );
      navigation.goBack();
    } else if (showRemoveButton) {
      socketManager.onRemoveFromPastSubRoom(
        userAtSeat.roomName,
        userAtSeat.userSocketId,
      );
    }
  }, [
    isCurrentUser,
    showRemoveButton,
    currentUser.roomName,
    currentUser.userSocketId,
    navigation,
    userAtSeat.roomName,
    userAtSeat.userSocketId,
  ]);

  return (
    <>
      <View style={styles.container}>
        {isCurrentUser ? (
          <LocalStreamView
            isVideo={isVideo}
            userName={userAtSeat?.userName[0]}
            localStream={localStream}
          />
        ) : (
          <RemoteStreamView
            isVideo={userAtSeat?.isVideo}
            seatNumber={userAtSeat?.seatNumber}
            userId={userAtSeat?.userSocketId}
            userName={userAtSeat?.userName[0]}
            remoteStreams={remoteStreams}
          />
        )}
      </View>
      {showLeaveButton && (
        <TouchableOpacity style={styles.close} onPress={handlePress}>
          <Ionicons name={'close-circle'} size={35} color="red" />
        </TouchableOpacity>
      )}
      {isStreamStarted ? (
        <View style={styles.controls}>
          <View style={styles.leftControls}>
            {isCurrentUser && (
              <TouchableOpacity onPress={handleToggleAudio}>
                <Ionicons
                  name={isAudio ? 'mic' : 'mic-off'}
                  size={35}
                  color="white"
                />
              </TouchableOpacity>
            )}
            {/* {isCurrentUser && (
              <TouchableOpacity
                style={styles.videoBtn}
                onPress={handleToggleVideo}>
                <Ionicons
                  name={isVideo ? 'videocam' : 'videocam-off'}
                  size={20}
                  color="white"
                />
              </TouchableOpacity>
            )} */}
          </View>
          {/* <View style={styles.rightControls}>
            {isCurrentUser && isVideo && (
              <TouchableOpacity
                style={styles.videoBtn}
                onPress={onSwitchCamera}>
                <Ionicons name={'camera-reverse'} size={22} color="white" />
              </TouchableOpacity>
            )}
          </View> */}
        </View>
      ) : (
        <View style={styles.playControl}>
          {isCurrentUser && (
            <TouchableOpacity onPress={onStreamStart}>
              <Ionicons name="videocam-off" size={30} color="white" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </>
  );
};

export default PastOccupiedSeats;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaButtonCon: {
    flexDirection: 'row',
  },
  videoBtn: {
    marginHorizontal: 5,
  },
  controls: {
    position: 'absolute',
    left: 5,
    bottom: 0,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  playControl: {
    position: 'absolute',
    left: 5,
    bottom: 0,
  },
  close: {
    position: 'absolute',
    right: 2,
    top: 2,
  },
});

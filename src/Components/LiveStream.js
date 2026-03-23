import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import socketManager from '../services/SocketManager';
import {RTCView} from 'react-native-webrtc';
import Ionicons from 'react-native-vector-icons/Ionicons';

const LiveStream = ({localStream, remoteStream, onSwitchCamera}) => {
  const [userCount, setUserCount] = useState(0);

  const updateUserList = useCallback(
    mainUserList => {
      setUserCount(mainUserList.length);
    },
    [setUserCount],
  );

  useEffect(() => {
    socketManager.onUpdatedUserList(updateUserList);

    return () => {
      socketManager.socket.off('update-user-list', updateUserList);
    };
  }, [updateUserList]);

  return (
    <View style={[styles.container, {height: localStream ? '100%' : '50%'}]}>
      <View style={styles.videoContainer}>
        {localStream && (
          <RTCView
            style={StyleSheet.absoluteFillObject}
            objectFit="cover"
            streamURL={localStream.toURL()}
          />
        )}
        {remoteStream && (
          <RTCView
            style={StyleSheet.absoluteFillObject}
            objectFit="cover"
            streamURL={remoteStream.toURL()}
          />
        )}
      </View>
      <View style={styles.overlay}>
        <Text style={styles.liveText}>LiveStream</Text>
        <Text style={styles.liveText}>Users in Main Room: {userCount}</Text>
      </View>
      {localStream && (
        <View style={styles.switchCameraContainer}>
          <TouchableOpacity onPress={onSwitchCamera}>
            <Ionicons name={'camera-reverse'} size={30} color="white" />
          </TouchableOpacity>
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
    bottom: 20,
    right: 20,
    alignItems: 'center',
  },
});

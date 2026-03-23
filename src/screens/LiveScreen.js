import {StyleSheet, Text, View} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {useSocket} from '../context/SocketProvider';
import {mediaDevices, RTCView} from 'react-native-webrtc';
import {useRoute} from '@react-navigation/native';

const LiveScreen = () => {
  const socket = useSocket();
  const route = useRoute();
  const {isHost} = route.params;
  const [remoteSocketId, setRemoteSocketId] = useState(null);
  const [liveStream, setLiveStream] = useState();
  const [noOfGuest, setNoOfGuest] = useState(0);

  const handleUserJoined = useCallback(({email, id}) => {
    console.log(`Email ${email} joined room`);
    const count = noOfGuest + 1;
    setNoOfGuest(count);
    setRemoteSocketId(id);
  }, []);

  const onGoLive = useCallback(async () => {
    const stream = await mediaDevices.getUserMedia({
      audio: true,
      video: true,
    });

    setLiveStream(stream);
  }, []);

  useEffect(() => {
    if (isHost === true) {
      onGoLive();
    }
  }, [isHost]);

  useEffect(() => {
    socket.on('user:joined', handleUserJoined);

    return () => {
      socket.off('user:joined', handleUserJoined);
    };
  }, [socket, handleUserJoined]);

  return (
    <View>
      {liveStream && isHost && (
        <>
          <RTCView
            streamURL={liveStream.toURL()}
            style={styles.stream}
            objectFit="cover"
          />
          <View style={styles.textContainer}>
            <Text style={styles.text}>Live</Text>
            <Text style={styles.text}>{noOfGuest}</Text>
          </View>
        </>
      )}
     <View style={styles.guestContainer}>
      <Text style={{color: 'red'}}>Guest</Text>
     {!isHost && <Text style={{color: 'red'}}>JOiner</Text>}
     </View>
    </View>
  );
};

export default LiveScreen;

const styles = StyleSheet.create({
  stream: {
    width: '100%',
    height: '50%',
  },
  textContainer: {
    position: 'absolute',
    top: 5,
    right: 10,
    backgroundColor: 'red',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 5,
    flexDirection: 'row',
  },
  text: {
    color: '#fff',
    fontSize: 14,
  },
  guestContainer: {
    width: '100%',
    height: '50%',
  },
});

// App.js
import React, {useState, useRef, useEffect} from 'react';
import {View, TextInput, Button, StyleSheet} from 'react-native';
import {
  mediaDevices,
  RTCPeerConnection,
  RTCSessionDescription,
  RTCView,
} from 'react-native-webrtc';
import io from 'socket.io-client';

const configuration = {
  iceServers: [{urls: 'stun:stun.l.google.com:19302'}],
};

const StreamScreen = () => {
  const [hostId, setHostId] = useState('');
  const [joinerId, setJoinerId] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [stream, setStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const socket = useRef(null);
  const pc = useRef(null);

  const startHost = async () => {
    setIsHost(true);
    await setupWebRTC();
    socket.current = io.connect('http://192.168.96.181:3000');
    socket.current.emit('host', hostId);
    // socket.current.on('offer', handleOffer);
  };

  const joinStream = async () => {
    await setupWebRTC();
    socket.current = io.connect('http://192.168.96.181:3000');
    socket.current.emit('join', {hostId, joinerId});
    // socket.current.on('answer', handleAnswer);
    // socket.current.on('candidate', handleCandidate);
  };

  const setupWebRTC = async () => {
    pc.current = new RTCPeerConnection(configuration);
    if (isHost) {
      const localStream = await mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setStream(localStream);
      localStream
        .getTracks()
        .forEach(track => pc.current.addTrack(track, localStream));
    }
    pc.current.ontrack = event => {
      console.log('Received remote track');
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
      }
    };
    pc.current.onicecandidate = event => {
      if (event.candidate) {
        socket.current.emit('candidate', {
          candidate: event.candidate,
          hostId,
          joinerId,
        });
      }
    };

    if (isHost) {
      const offer = await pc.current.createOffer();
      await pc.current.setLocalDescription(offer);
      socket.current.emit('offer', {offer, hostId});
    }
  };

  const handleOffer = async offer => {
    console.log('Received offer:', offer);
    await pc.current.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.current.createAnswer();
    await pc.current.setLocalDescription(answer);
    socket.current.emit('answer', {answer, hostId});
  };

  const handleAnswer = async answer => {
    console.log('Received answer:', answer);
    await pc.current.setRemoteDescription(new RTCSessionDescription(answer));
  };

  const handleCandidate = async candidate => {
    console.log('Received candidate:', candidate);
    if (candidate) {
      await pc.current.addIceCandidate(new RTCSessionDescription(candidate));
    }
  };

  useEffect(() => {
    if (socket.current) {
      socket.current.on('offer', handleOffer);
      socket.current.on('answer', handleAnswer);
      socket.current.on('candidate', handleCandidate);
    }
  }, []);

  return (
    <View style={styles.container}>
      {!isHost && (
        <>
          <TextInput
            style={styles.input}
            placeholder="Host ID"
            value={hostId}
            onChangeText={setHostId}
          />
          <TextInput
            style={styles.input}
            placeholder="Joiner ID"
            value={joinerId}
            onChangeText={setJoinerId}
          />
          <Button title="Join Stream" onPress={joinStream} />
          <Button title="Start Host" onPress={startHost} />
        </>
      )}
      {isHost && (
        <>
        
          {stream && (
            <RTCView streamURL={stream.toURL()} style={styles.video} />
          )}
        </>
      )}
      {remoteStream && !isHost && (
        <RTCView streamURL={remoteStream.toURL()} style={styles.video} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    width: '80%',
    paddingHorizontal: 10,
    color: '#000',
  },
  video: {
    width: '100%',
    height: '50%',
  },
});

export default StreamScreen;
